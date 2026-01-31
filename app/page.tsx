"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import PdfViewer from "./components/PdfViewer";
import AnalysisPanel from "./components/AnalysisPanel";
import { PdfItem, SearchResult } from "./types";

declare global {
  interface Window {
    pdfjsLib?: any;
    dispatchEvent(event: Event): boolean;
    addEventListener(type: string, listener: EventListenerOrEventListenerObject): void;
    removeEventListener(type: string, listener: EventListenerOrEventListenerObject): void;
  }
}

type PdfJsLib = any;

const PDFJS_SRC = "https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.530/build/pdf.min.mjs";
const WORKER_SRC = "https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.530/build/pdf.worker.min.mjs";

export default function Home() {
  const [dataset, setDataset] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [listPage, setListPage] = useState(0);
  const [maxPage, setMaxPage] = useState<number | null>(null);
  const [items, setItems] = useState<PdfItem[]>([]);
  const [sourceUrl, setSourceUrl] = useState("");
  const [selected, setSelected] = useState<PdfItem | null>(null);
  const [listStatus, setListStatus] = useState<"idle" | "loading" | "error">("idle");
  const [listError, setListError] = useState<string | null>(null);

  const [doc, setDoc] = useState<any | null>(null);
  const [docStatus, setDocStatus] = useState<"idle" | "loading" | "error">("idle");
  const [docError, setDocError] = useState<string | null>(null);
  const [pageNum, setPageNum] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [pageStatus, setPageStatus] = useState<"idle" | "loading" | "error">("idle");

  const [pageText, setPageText] = useState("");
  const pageTextCacheRef = useRef<Record<number, string>>({});

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);

  const [translation, setTranslation] = useState("");
  const [summary, setSummary] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [autoTranslate, setAutoTranslate] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Autoplay State
  const [autoPlay, setAutoPlay] = useState(false);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);

  const [pdfjsReady, setPdfjsReady] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pdfjsRef = useRef<PdfJsLib | null>(null);
  const lastTranslatedRef = useRef<string | null>(null);

  const pdfProxyUrl = useMemo(() => {
    if (!selected?.url) return "";
    return `/api/pdf?url=${encodeURIComponent(selected.url)}`;
  }, [selected?.url]);

  // Find index of currently selected file
  const currentIndex = useMemo(() => {
    if (!selected || items.length === 0) return -1;
    return items.findIndex(item => item.url === selected.url);
  }, [selected, items]);

  const hasPrevFile = currentIndex > 0;
  const hasNextFile = currentIndex !== -1 && currentIndex < items.length - 1;

  const handlePrevFile = useCallback(() => {
    if (hasPrevFile) setSelected(items[currentIndex - 1]);
  }, [hasPrevFile, items, currentIndex]);

  const handleNextFile = useCallback(() => {
    if (hasNextFile) {
      setSelected(items[currentIndex + 1]);
    } else {
      setAutoPlay(false);
    }
  }, [hasNextFile, items, currentIndex]);

  // Autoplay Effect
  useEffect(() => {
    if (autoPlay && hasNextFile) {
      autoPlayRef.current = setTimeout(() => {
        handleNextFile();
      }, 1000);
    }
    return () => {
      if (autoPlayRef.current) clearTimeout(autoPlayRef.current);
    };
  }, [autoPlay, hasNextFile, handleNextFile, selected]);

  useEffect(() => {
    let active = true;
    let scriptTag: HTMLScriptElement | null = null;

    const loadPdfJs = async () => {
      try {
        if ((window as any).pdfjsLib) {
          pdfjsRef.current = (window as any).pdfjsLib;
          setPdfjsReady(true);
          return;
        }

        scriptTag = document.createElement("script");
        scriptTag.type = "module";
        scriptTag.textContent = `
          import * as pdfjsLib from "${PDFJS_SRC}";
          pdfjsLib.GlobalWorkerOptions.workerSrc = "${WORKER_SRC}";
          window.pdfjsLib = pdfjsLib;
          window.dispatchEvent(new CustomEvent('pdfjs-ready'));
        `;

        scriptTag.onerror = () => {
          if (active) setDocError("PDF engine failed to load CDN.");
        };

        const onReady = () => {
          if (!active) return;
          pdfjsRef.current = (window as any).pdfjsLib;
          setPdfjsReady(true);
        };

        window.addEventListener('pdfjs-ready', onReady);
        (scriptTag as any)._cleanup = () => window.removeEventListener('pdfjs-ready', onReady);
        document.head.appendChild(scriptTag);
      } catch (error) {
        // Silently fail or log
      }
    };
    loadPdfJs();

    return () => {
      active = false;
      if (scriptTag && (scriptTag as any)._cleanup) (scriptTag as any)._cleanup();
      if (scriptTag && scriptTag.parentNode) scriptTag.parentNode.removeChild(scriptTag);
    };
  }, []);

  useEffect(() => {
    setListPage(0);
  }, [dataset]);

  useEffect(() => {
    let active = true;
    setListStatus("loading");
    setListError(null);

    fetch(`/api/disclosures?dataset=${dataset}&page=${listPage}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Load failed");
        return response.json();
      })
      .then((data) => {
        if (!active) return;
        const nextItems = Array.isArray(data.items) ? data.items : [];
        setItems(nextItems);
        setSourceUrl(data.sourcePage || data.sourceUrl || "");
        setMaxPage(typeof data.maxPage === "number" ? data.maxPage : null);

        setSelected((prev) => {
          const stillSelected = nextItems.some((item: PdfItem) => item.url === prev?.url);
          return stillSelected ? prev : (nextItems[0] || null);
        });
        setListStatus("idle");
      })
      .catch((error) => {
        if (!active) return;
        setListStatus("error");
        setListError(error.message);
      });

    return () => { active = false; };
  }, [dataset, listPage]);

  // PDF Loading Logic
  useEffect(() => {
    if (!selected) {
      setDoc(null); setPageCount(0); setPageNum(1);
      return;
    }
    if (!pdfjsReady || !pdfjsRef.current) {
      setDocStatus("loading");
      return;
    }

    let cancelled = false;
    setDocStatus("loading");
    setDocError(null);
    setPageNum(1);
    setPageText("");
    setTranslation("");
    setSummary("");
    setSearchResults([]);
    pageTextCacheRef.current = {};

    const loadPdf = async (url: string) => {
      try {
        const task = pdfjsRef.current!.getDocument(url);
        const pdf = await task.promise;
        if (cancelled) return;
        setDoc(pdf);
        setPageCount(pdf.numPages);
        setDocStatus("idle");
      } catch (error: any) {
        if (cancelled) return;
        setDocStatus("error");
        setDocError("Failed to load PDF document.");
      }
    };

    loadPdf(pdfProxyUrl);
    return () => { cancelled = true; };
  }, [pdfProxyUrl, pdfjsReady, selected]);

  // Page Rendering Logic
  useEffect(() => {
    if (!doc) return;
    let cancelled = false;

    const renderPage = async () => {
      setPageStatus("loading");
      try {
        const page = await doc.getPage(pageNum);
        const viewport = page.getViewport({ scale: 2.0 });
        const canvas = canvasRef.current;
        if (!canvas) return;
        const context = canvas.getContext("2d");
        if (!context) return;

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({ canvasContext: context, viewport }).promise;

        const textContent = await page.getTextContent();
        const text = textContent.items.map((item: any) => item.str).join(" ").replace(/\s+/g, " ").trim();

        if (!cancelled) {
          pageTextCacheRef.current[pageNum] = text;
          setPageText(text);
          setPageStatus("idle");
        }
      } catch (error) {
        if (!cancelled) {
          setPageStatus("error");
          setDocError("Failed to render page.");
        }
      }
    };
    renderPage();
    return () => { cancelled = true; };
  }, [doc, pageNum]);

  // Helpers
  const getPageText = async (page: number) => {
    if (pageTextCacheRef.current[page]) return pageTextCacheRef.current[page];
    if (!doc) return "";
    const pdfPage = await doc.getPage(page);
    const textContent = await pdfPage.getTextContent();
    const text = textContent.items.map((item: any) => item.str).join(" ").replace(/\s+/g, " ").trim();
    pageTextCacheRef.current[page] = text;
    return text;
  };

  const runSearch = async () => {
    if (!doc || !searchQuery.trim()) return;
    setSearching(true);
    setSearchResults([]);
    const query = searchQuery.trim().toLowerCase();

    const results: SearchResult[] = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const text = (await getPageText(i)).toLowerCase();
      const index = text.indexOf(query);
      if (index !== -1) {
        const start = Math.max(0, index - 30);
        const end = Math.min(text.length, index + 60);
        results.push({ page: i, snippet: "..." + text.slice(start, end) + "..." });
      }
      if (results.length > 20) break;
    }
    setSearchResults(results);
    setSearching(false);
  };

  const translatePage = useCallback(async () => {
    if (!pageText.trim()) return;
    setIsTranslating(true);
    setActionError(null);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: pageText, page: pageNum, sourceName: selected?.name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setTranslation(data.text);
      lastTranslatedRef.current = `${selected?.url}::${pageNum}`;
    } catch (e: any) {
      setActionError(e.message);
    } finally {
      setIsTranslating(false);
    }
  }, [pageNum, pageText, selected?.name, selected?.url]);

  const summarizeTranslation = async () => {
    const baseText = translation.trim() || pageText.trim();
    if (!baseText) return;
    setIsSummarizing(true);
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: baseText, sourceName: selected?.name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSummary(data.text);
    } catch (e: any) {
      setActionError(e.message);
    } finally {
      setIsSummarizing(false);
    }
  };

  useEffect(() => {
    if (autoTranslate && pageText && lastTranslatedRef.current !== `${selected?.url}::${pageNum}`) {
      translatePage();
    }
  }, [autoTranslate, pageText, pageNum, selected?.url, translatePage]);

  return (
    <div className="flex h-screen w-full flex-col bg-slate-950 font-sans text-slate-200">
      <Header />

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar
          dataset={dataset}
          setDataset={setDataset}
          items={items}
          selected={selected}
          onSelect={setSelected}
          isLoading={listStatus === "loading"}
          listPage={listPage}
          setListPage={setListPage}
          maxPage={maxPage}
        />

        {/* Main Content (PDF) */}
        <PdfViewer
          canvasRef={canvasRef}
          pageNum={pageNum}
          pageCount={pageCount}
          setPageNum={setPageNum}
          status={docStatus}
          error={docError}
          onNextFile={handleNextFile}
          onPrevFile={handlePrevFile}
          hasNextFile={hasNextFile}
          hasPrevFile={hasPrevFile}
          autoPlay={autoPlay}
          onToggleAutoPlay={() => setAutoPlay(prev => !prev)}
          currentFileUrl={selected?.url}
        />

        {/* Right Panel (Analysis) */}
        <AnalysisPanel
          pageText={pageText}
          translation={translation}
          isTranslating={isTranslating}
          onTranslate={translatePage}
          autoTranslate={autoTranslate}
          setAutoTranslate={setAutoTranslate}
          summary={summary}
          isSummarizing={isSummarizing}
          onSummarize={summarizeTranslation}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          searchResults={searchResults}
          onRunSearch={runSearch}
          isSearching={searching}
          onJumpToPage={setPageNum}
          error={actionError}
        />
      </div>
    </div>
  );
}
