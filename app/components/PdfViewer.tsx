import { RefObject } from "react";

interface PdfViewerProps {
    canvasRef: RefObject<HTMLCanvasElement | null>;
    pageNum: number;
    pageCount: number;
    setPageNum: (p: number | ((prev: number) => number)) => void;
    status: "idle" | "loading" | "error";
    error: string | null;
    scale?: number;
    // Navigation
    onNextFile?: () => void;
    onPrevFile?: () => void;
    hasNextFile?: boolean;
    hasPrevFile?: boolean;
    autoPlay?: boolean;
    onToggleAutoPlay?: () => void;
    currentFileUrl?: string;
}

export default function PdfViewer({
    canvasRef,
    pageNum,
    pageCount,
    setPageNum,
    status,
    error,
    onNextFile,
    onPrevFile,
    hasNextFile,
    hasPrevFile,
    autoPlay,
    onToggleAutoPlay,
    currentFileUrl
}: PdfViewerProps) {
    return (
        <div className="flex flex-1 flex-col h-full bg-slate-950 relative overflow-hidden group/viewer">

            {/* Toolbar */}
            <div className="flex items-center justify-between px-6 py-3 border-b border-white/5 bg-slate-900/50 backdrop-blur-md z-10 transition-transform duration-300">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-slate-400">
                        <span className="text-xs uppercase tracking-widest font-semibold">Document Viewer</span>
                    </div>

                    {currentFileUrl && (
                        <a
                            href={currentFileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-medium text-indigo-400 hover:bg-indigo-500/20 hover:text-indigo-300 transition"
                        >
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                            Original Source
                        </a>
                    )}

                    {status === "loading" && (
                        <div className="flex items-center gap-2 text-xs text-indigo-400 animate-pulse">
                            <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                            Rendering...
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-4">
                    {/* AutoPlay Toggle */}
                    {onToggleAutoPlay && (
                        <button
                            onClick={onToggleAutoPlay}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition ${autoPlay
                                ? "bg-rose-500/20 border-rose-500/50 text-rose-200 hover:bg-rose-500/30"
                                : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-white"
                                }`}
                        >
                            {autoPlay ? (
                                <>
                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                    Stop
                                </>
                            ) : (
                                <>
                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    Auto Play
                                </>
                            )}
                        </button>
                    )}

                    <div className="flex items-center gap-2 rounded-lg bg-black/20 p-1 border border-white/5">
                        <button
                            onClick={() => setPageNum(p => Math.max(1, p - 1))}
                            disabled={pageNum <= 1}
                            className="p-1.5 rounded-md hover:bg-white/10 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent transition"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                        </button>

                        <span className="text-sm font-mono text-slate-300 min-w-[3rem] text-center">
                            {pageNum} <span className="text-slate-600">/</span> {pageCount || "-"}
                        </span>

                        <button
                            onClick={() => setPageNum(p => Math.min(pageCount, p + 1))}
                            disabled={pageNum >= pageCount}
                            className="p-1.5 rounded-md hover:bg-white/10 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent transition"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                        </button>
                    </div>
                </div>
            </div>

            {/* Canvas Area with Fit Page Logic */}
            <div className="flex-1 w-full relative overflow-hidden flex items-center justify-center p-6 bg-slate-950/80">

                {/* Previous File Arrow */}
                {onPrevFile && hasPrevFile && (
                    <button
                        onClick={onPrevFile}
                        className="absolute left-4 z-20 p-3 rounded-full bg-slate-900/50 text-slate-400 hover:bg-indigo-600 hover:text-white hover:scale-110 border border-white/10 hover:border-indigo-400/50 backdrop-blur-sm transition-all shadow-lg opacity-0 group-hover/viewer:opacity-100 -translate-x-4 group-hover/viewer:translate-x-0 duration-300"
                        title="Previous Document"
                    >
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    </button>
                )}

                <canvas
                    ref={canvasRef}
                    className="block max-w-full max-h-full w-auto h-auto object-contain shadow-2xl shadow-black/50 border border-white/5 bg-white origin-center"
                />

                {/* Next File Arrow */}
                {onNextFile && hasNextFile && (
                    <button
                        onClick={onNextFile}
                        className="absolute right-4 z-20 p-3 rounded-full bg-slate-900/50 text-slate-400 hover:bg-indigo-600 hover:text-white hover:scale-110 border border-white/10 hover:border-indigo-400/50 backdrop-blur-sm transition-all shadow-lg opacity-0 group-hover/viewer:opacity-100 translate-x-4 group-hover/viewer:translate-x-0 duration-300"
                        title="Next Document"
                    >
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                    </button>
                )}

                {status === "error" && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-900/90 text-rose-400 z-10">
                        <div className="flex flex-col items-center gap-2 p-4 text-center">
                            <svg className="w-8 h-8 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                            <p className="text-sm">{error || "Error loading page"}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
