import { NextRequest, NextResponse } from "next/server";

const ALLOWED_HOSTS = new Set(["www.justice.gov", "justice.gov"]);
const FETCH_TIMEOUT = 30000; // 30 seconds

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const target = searchParams.get("url");
  const manualCookie = searchParams.get("cookie");

  if (!target) {
    return NextResponse.json({ error: "Missing url parameter." }, { status: 400 });
  }

  let pdfUrl: URL;
  try {
    pdfUrl = new URL(target);
  } catch {
    return NextResponse.json(
      { error: "Invalid URL format." },
      { status: 400 }
    );
  }

  // Validate URL protocol and host
  if (pdfUrl.protocol !== "https:" || !ALLOWED_HOSTS.has(pdfUrl.hostname)) {
    return NextResponse.json(
      {
        error: "URL not allowed. Only justice.gov and www.justice.gov are permitted.",
        hostname: pdfUrl.hostname,
        protocol: pdfUrl.protocol,
      },
      { status: 403 }
    );
  }

  // Validate file extension
  if (!pdfUrl.pathname.toLowerCase().endsWith(".pdf")) {
    return NextResponse.json(
      { error: "Only PDF files are allowed." },
      { status: 400 }
    );
  }

  console.log(`[PDF Proxy] Fetching PDF: ${pdfUrl.href}`);

  // Create abort controller for timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT);

  try {
    // Prepare cookies for age verification
    let cookieHeader = "";

    if (manualCookie) {
      console.log(`[PDF Proxy] Using manually provided cookie`);
      cookieHeader = decodeURIComponent(manualCookie);
    } else {
      // Set the justice.gov age verification cookie directly
      // Based on analysis, this is the key cookie needed
      console.log(`[PDF Proxy] Setting age verification cookie for justice.gov`);
      cookieHeader = "justiceGovAgeVerified=true";
    }

    // Build headers for PDF request
    const pdfHeaders: Record<string, string> = {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      "Accept": "application/pdf,*/*",
      "Accept-Encoding": "identity",
      "Accept-Language": "en-US,en;q=0.9",
      "Cache-Control": "no-cache",
      "Pragma": "no-cache",
      "Referer": `https://${pdfUrl.hostname}/epstein`,
      "Origin": `https://${pdfUrl.hostname}`,
      "Cookie": cookieHeader,
    };

    console.log(`[PDF Proxy] Fetching PDF with cookie: justiceGovAgeVerified=true`);

    const response = await fetch(pdfUrl.toString(), {
      headers: pdfHeaders,
      signal: controller.signal,
      // @ts-ignore
      redirect: "follow",
    });

    clearTimeout(timeoutId);

    console.log(`[PDF Proxy] Response status: ${response.status} ${response.statusText}`);
    console.log(`[PDF Proxy] Content-Type: ${response.headers.get("content-type")}`);

    if (!response.ok) {
      console.error(`[PDF Proxy] Failed to fetch PDF: ${response.status} ${response.statusText}`);
      return NextResponse.json(
        {
          error: "PDF fetch failed from source.",
          status: response.status,
          statusText: response.statusText,
          url: pdfUrl.href,
        },
        { status: 502 }
      );
    }

    if (!response.body) {
      return NextResponse.json(
        { error: "No response body received from source." },
        { status: 502 }
      );
    }

    // Read the response body and validate it's actually a PDF
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let totalLength = 0;
    const maxPeekBytes = 100;

    while (totalLength < maxPeekBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      totalLength += value.length;
    }

    // Combine chunks and check PDF signature
    const headerBytes = new Uint8Array(totalLength);
    let offset = 0;
    for (const chunk of chunks) {
      headerBytes.set(chunk, offset);
      offset += chunk.length;
    }

    const headerText = new TextDecoder().decode(headerBytes);
    console.log(`[PDF Proxy] Response header preview:`, headerText.substring(0, 30));

    // Check for PDF signature (%PDF-)
    if (!headerText.startsWith("%PDF-")) {
      console.error(`[PDF Proxy] Invalid PDF signature! Got:`, headerText.substring(0, 100));

      // If we got HTML instead of PDF
      if (headerText.includes("<!DOCTYPE") || headerText.includes("<html")) {
        console.error(`[PDF Proxy] Received HTML instead of PDF - age verification may have failed`);
        return NextResponse.json(
          {
            error: "Age verification required. The site returned an HTML page instead of PDF.",
            url: pdfUrl.href,
          },
          { status: 502 }
        );
      }

      return NextResponse.json(
        {
          error: "Source returned invalid PDF content.",
          url: pdfUrl.href,
          contentType: response.headers.get("content-type"),
          headerPreview: headerText.substring(0, 100),
        },
        { status: 502 }
      );
    }

    // Create a new ReadableStream from the data we've already read plus the rest
    const stream = new ReadableStream({
      async start(controller) {
        controller.enqueue(headerBytes);

        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            controller.close();
            break;
          }
          controller.enqueue(value);
        }
      },
    });

    // Build response headers
    const headers = new Headers();
    headers.set("content-type", "application/pdf");
    headers.set("Access-Control-Allow-Origin", "*");
    headers.set("Cache-Control", "public, max-age=3600, immutable");
    headers.set("Content-Disposition", `inline; filename="${pdfUrl.pathname.split('/').pop() || 'document.pdf'}"`);

    console.log(`[PDF Proxy] Successfully proxying PDF: ${pdfUrl.href}`);

    return new Response(stream, {
      status: 200,
      headers,
    });

  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof Error) {
      if (error.name === "AbortError") {
        console.error(`[PDF Proxy] Request timeout after ${FETCH_TIMEOUT}ms: ${pdfUrl.href}`);
        return NextResponse.json(
          {
            error: "PDF fetch timeout. The server took too long to respond.",
            timeout: FETCH_TIMEOUT,
            url: pdfUrl.href,
          },
          { status: 504 }
        );
      }

      console.error(`[PDF Proxy] Fetch error:`, error);
      return NextResponse.json(
        {
          error: "Failed to fetch PDF from source.",
          message: error.message,
          url: pdfUrl.href,
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { error: "Unknown error occurred while fetching PDF." },
      { status: 500 }
    );
  }
}
