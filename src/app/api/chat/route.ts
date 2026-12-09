import { ASSISTANT_SYSTEM_PROMPT } from "@/lib/knowledge";
import { clientIp, rateLimited } from "@/lib/rateLimit";

// "Ask my AI": answers visitor questions about Smit with Google Gemini, streamed back as plain text.
// Needs GEMINI_API_KEY in the environment (Vercel project settings / .env.local).
// GEMINI_MODEL optionally overrides the model.

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions";
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const MAX_TURNS = 10;
const MAX_CHARS = 800;

type ChatTurn = { role: "user" | "assistant"; content: string };

function parseHistory(body: unknown): ChatTurn[] | null {
  if (!body || typeof body !== "object" || !Array.isArray((body as { messages?: unknown }).messages)) return null;
  const turns = (body as { messages: unknown[] }).messages
    .filter(
      (m): m is ChatTurn =>
        !!m &&
        typeof m === "object" &&
        ((m as ChatTurn).role === "user" || (m as ChatTurn).role === "assistant") &&
        typeof (m as ChatTurn).content === "string" &&
        (m as ChatTurn).content.trim().length > 0
    )
    .slice(-MAX_TURNS)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));
  while (turns.length && turns[0].role !== "user") turns.shift();
  if (!turns.length || turns[turns.length - 1].role !== "user") return null;
  return turns;
}

// The conversation so far as one input: earlier turns as a short transcript, then the new question
function toInput(turns: ChatTurn[]) {
  const question = turns[turns.length - 1].content;
  const earlier = turns.slice(0, -1);
  if (!earlier.length) return question;
  const transcript = earlier.map((t) => `${t.role === "user" ? "Visitor" : "You"}: ${t.content}`).join("\n\n");
  return `Conversation so far:\n${transcript}\n\nVisitor's new question: ${question}`;
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "The AI assistant isn't configured yet." }, { status: 503 });
  }
  if (rateLimited(`chat:${clientIp(request)}`, 15, 10 * 60_000)) {
    return Response.json({ error: "You've asked a lot of questions — please try again in a few minutes." }, { status: 429 });
  }

  let turns: ChatTurn[] | null = null;
  try {
    turns = parseHistory(await request.json());
  } catch {}
  if (!turns) return Response.json({ error: "Please send a question." }, { status: 400 });

  const upstream = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey, "Api-Revision": "2026-05-20" },
    body: JSON.stringify({
      model: MODEL,
      system_instruction: ASSISTANT_SYSTEM_PROMPT,
      input: toInput(turns),
      // short factual Q&A: near-off thinking, a few sentences of output
      generation_config: { thinking_level: "minimal", max_output_tokens: 800 },
      stream: true,
    }),
    signal: request.signal,
  }).catch((error: unknown) => {
    console.error("chat request failed", error);
    return null;
  });

  if (!upstream?.ok || !upstream.body) {
    if (upstream) console.error("chat upstream error", upstream.status, await upstream.text().catch(() => ""));
    return Response.json({ error: "Sorry, I couldn't answer right now. Please try again in a moment." }, { status: 502 });
  }

  // Re-stream only the answer text from Gemini's server-sent events
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const reader = upstream.body.getReader();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let buffer = "";
      let wrote = false;
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.startsWith("data:")) continue;
            const data = line.slice(5).trim();
            if (!data || data === "[DONE]") continue;
            try {
              const event = JSON.parse(data);
              if (event.event_type === "step.delta" && event.delta?.type === "text" && typeof event.delta.text === "string") {
                wrote = true;
                controller.enqueue(encoder.encode(event.delta.text));
              }
            } catch {}
          }
        }
        if (!wrote) controller.enqueue(encoder.encode("Sorry, I couldn't answer that one. Try asking about Smit's projects, skills or experience."));
      } catch (error) {
        console.error("chat stream failed", error);
        controller.enqueue(encoder.encode(wrote ? "\n\n[The answer was cut off — please try again.]" : "Sorry, I couldn't answer right now."));
      } finally {
        controller.close();
      }
    },
    cancel() {
      reader.cancel().catch(() => {});
    },
  });

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
