import { NextRequest, NextResponse } from "next/server";
import { generateGeminiText, getGeminiConfig } from "@/app/lib/gemini";

export async function POST(request: NextRequest) {
  let payload: { text?: string; sourceName?: string } = {};

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const text = payload.text?.trim();
  if (!text || text.length < 10) {
    return NextResponse.json(
      { error: "Text is required for summary." },
      { status: 400 }
    );
  }

  let model = "";
  try {
    model = getGeminiConfig().summaryModel;
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }

  const sourceLabel = payload.sourceName
    ? `Kaynak dosya: ${payload.sourceName}. `
    : "";

  const system =
    "You are a careful analyst summarizing legal documents in Turkish. Avoid speculation.";
  const prompt = `${sourceLabel}Aşağıdaki Türkçe metni kısa, tarafsız ve anlaşılır biçimde özetle. 6-10 madde kullan. Tarihleri ve isimleri koru.\n\n${text}`;

  try {
    const result = await generateGeminiText({
      model,
      prompt,
      system,
      temperature: 0.3,
      maxOutputTokens: 1024,
    });

    return NextResponse.json({ text: result.text, model });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 502 }
    );
  }
}

