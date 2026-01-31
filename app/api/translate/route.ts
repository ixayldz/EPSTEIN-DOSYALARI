import { NextRequest, NextResponse } from "next/server";
import { generateGeminiText, getGeminiConfig } from "@/app/lib/gemini";

export async function POST(request: NextRequest) {
  let payload: { text?: string; page?: number; sourceName?: string } = {};

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const text = payload.text?.trim();
  if (!text || text.length < 5) {
    return NextResponse.json(
      { error: "Text is required for translation." },
      { status: 400 }
    );
  }

  let model = "";
  try {
    model = getGeminiConfig().translateModel;
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }

  const sourceLabel = payload.sourceName
    ? `Kaynak dosya: ${payload.sourceName}. `
    : "";
  const pageLabel = payload.page ? `Sayfa: ${payload.page}. ` : "";

  const system =
    "You are a meticulous translator. Preserve headings, lists, numbering, and dates. Keep the tone neutral and legalistic when needed.";
  const prompt = `${sourceLabel}${pageLabel}Metni Türkçe'ye çevir. Gereksiz yorum ekleme.\n\n${text}`;

  try {
    const result = await generateGeminiText({
      model,
      prompt,
      system,
      temperature: 0.2,
      maxOutputTokens: 2048,
    });

    return NextResponse.json({ text: result.text, model });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 502 }
    );
  }
}

