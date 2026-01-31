import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";

type DatasetId = 1 | 2 | 3 | 4 | 5 | 6;

type PdfItem = {
  name: string;
  url: string;
};

type Range = {
  start: number;
  end: number;
};

const LINK_REGEX = /DataSet%20(\d)\/EFTA(\d{8})\.pdf/gi;
const PAGE_SIZE = 50;
const SOURCE_ROOT = "https://www.justice.gov/epstein/files";
const SOURCE_PAGE = "https://www.justice.gov/epstein/doj-disclosures";

export const revalidate = 3600;

function normalizeDataset(value: string | null): DatasetId | null {
  if (!value) return 1;
  if (
    value === "1" ||
    value === "2" ||
    value === "3" ||
    value === "4" ||
    value === "5" ||
    value === "6"
  ) {
    return Number(value) as DatasetId;
  }
  return null;
}

function buildPdfUrl(dataset: DatasetId, name: string) {
  return `${SOURCE_ROOT}/DataSet%20${dataset}/${name}`;
}

async function loadLinksContent() {
  const candidates = [
    path.join(process.cwd(), "docs", "links.md"),
    path.join(process.cwd(), "links.md"),
  ];

  for (const filePath of candidates) {
    try {
      return await readFile(filePath, "utf8");
    } catch {
      continue;
    }
  }

  throw new Error("links.md not found.");
}

function parseRanges(content: string) {
  const ranges = new Map<number, Range>();
  for (const match of content.matchAll(LINK_REGEX)) {
    const dataset = Number(match[1]);
    const value = Number(match[2]);
    if (!dataset || Number.isNaN(value)) continue;
    const existing = ranges.get(dataset);
    if (!existing) {
      ranges.set(dataset, { start: value, end: value });
    } else {
      existing.start = Math.min(existing.start, value);
      existing.end = Math.max(existing.end, value);
    }
  }

  return ranges;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const dataset = normalizeDataset(searchParams.get("dataset"));
  const page = Number(searchParams.get("page") ?? "0");

  if (!dataset || Number.isNaN(page) || page < 0) {
    return NextResponse.json(
      { error: "Invalid dataset or page." },
      { status: 400 }
    );
  }

  let ranges: Map<number, Range>;
  try {
    const content = await loadLinksContent();
    ranges = parseRanges(content);
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message || "links.md okunamadi." },
      { status: 500 }
    );
  }

  const range = ranges.get(dataset);
  if (!range) {
    return NextResponse.json(
      { error: "Dataset not found in links.md." },
      { status: 404 }
    );
  }

  const totalCount = Math.max(0, range.end - range.start + 1);
  const pageCount = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const maxPage = pageCount - 1;

  if (page > maxPage) {
    return NextResponse.json(
      { error: "Invalid page.", maxPage },
      { status: 400 }
    );
  }

  const startIndex = page * PAGE_SIZE;
  const endIndex = Math.min(totalCount, startIndex + PAGE_SIZE);
  const items: PdfItem[] = [];

  for (let offset = startIndex; offset < endIndex; offset += 1) {
    const value = range.start + offset;
    const name = `EFTA${String(value).padStart(8, "0")}.pdf`;
    items.push({
      name,
      url: buildPdfUrl(dataset, name),
    });
  }

  return NextResponse.json({
    dataset,
    page,
    pageSize: PAGE_SIZE,
    totalCount,
    maxPage,
    sourceUrl: `${SOURCE_ROOT}/DataSet%20${dataset}/`,
    sourcePage: SOURCE_PAGE,
    range,
    count: items.length,
    items,
  });
}
