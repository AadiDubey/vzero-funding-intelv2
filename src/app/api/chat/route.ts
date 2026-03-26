import { NextRequest, NextResponse } from "next/server";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const MODELS = ["gemini-2.5-flash-lite", "gemini-2.5-flash", "gemini-2.0-flash-lite"];

export async function POST(req: NextRequest) {
  if (!GEMINI_API_KEY) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY not configured on server" },
      { status: 500 }
    );
  }

  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "No messages provided" }, { status: 400 });
    }

    // Rate limit: simple in-memory check (resets on cold start, fine for demo)
    const now = Date.now();
    if ((globalThis as any).__lastChatRequest && now - (globalThis as any).__lastChatRequest < 2000) {
      return NextResponse.json({ error: "Too fast. Wait a moment." }, { status: 429 });
    }
    (globalThis as any).__lastChatRequest = now;

    // Build Gemini contents format
    const contents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    // Try each model until one works
    for (const model of MODELS) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";
          return NextResponse.json({ text, model });
        }

        if (res.status === 404) continue; // model not available
        if (res.status === 429) continue; // rate limited, try next

        // Other error: don't retry
        return NextResponse.json(
          { error: `Gemini API error (${res.status})` },
          { status: res.status }
        );
      } catch {
        continue;
      }
    }

    return NextResponse.json(
      { error: "All models rate-limited. Try again in a minute." },
      { status: 429 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: `Server error: ${err.message}` },
      { status: 500 }
    );
  }
}

