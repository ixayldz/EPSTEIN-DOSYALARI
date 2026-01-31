import { PdfItem } from "../types";

interface SidebarProps {
    dataset: 1 | 2 | 3 | 4 | 5 | 6;
    setDataset: (d: 1 | 2 | 3 | 4 | 5 | 6) => void;
    items: PdfItem[];
    selected: PdfItem | null;
    onSelect: (item: PdfItem) => void;
    isLoading: boolean;
    listPage: number;
    setListPage: (update: (prev: number) => number) => void;
    maxPage: number | null;
}

export default function Sidebar({
    dataset,
    setDataset,
    items,
    selected,
    onSelect,
    isLoading,
    listPage,
    setListPage,
    maxPage
}: SidebarProps) {
    return (
        <div className="flex w-80 flex-col border-r border-white/5 bg-slate-900/50 backdrop-blur-xl h-[calc(100vh-64px)]">

            {/* Dataset Selector */}
            <div className="p-4 border-b border-white/5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3 block">
                    Data Sets
                </label>
                <div className="grid grid-cols-6 gap-1">
                    {[1, 2, 3, 4, 5, 6].map((num) => (
                        <button
                            key={num}
                            onClick={() => setDataset(num as any)}
                            className={`flex items-center justify-center rounded-lg py-2 text-xs font-medium transition-all ${dataset === num
                                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20"
                                    : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                                }`}
                        >
                            {num}
                        </button>
                    ))}
                </div>
            </div>

            {/* Pagination & Stats */}
            <div className="px-4 py-3 flex items-center justify-between border-b border-white/5 bg-slate-950/30">
                <span className="text-xs text-slate-400">
                    Page {listPage + 1} <span className="text-slate-600">/ {maxPage !== null ? maxPage + 1 : "?"}</span>
                </span>
                <div className="flex gap-1">
                    <button
                        onClick={() => setListPage(p => Math.max(0, p - 1))}
                        disabled={listPage === 0}
                        className="p-1 rounded bg-white/5 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    </button>
                    <button
                        onClick={() => setListPage(p => (maxPage !== null ? Math.min(maxPage, p + 1) : p + 1))}
                        disabled={maxPage !== null && listPage >= maxPage}
                        className="p-1 rounded bg-white/5 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                    </button>
                </div>
            </div>

            {/* File List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {isLoading ? (
                    <div className="p-4 space-y-3">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="h-10 w-full animate-pulse rounded-lg bg-white/5"></div>
                        ))}
                    </div>
                ) : (
                    items.map((item) => (
                        <button
                            key={item.url}
                            onClick={() => onSelect(item)}
                            className={`w-full text-left group flex items-start gap-3 rounded-lg p-3 transition-all ${selected?.url === item.url
                                    ? "bg-indigo-500/10 border border-indigo-500/20"
                                    : "hover:bg-white/5 border border-transparent"
                                }`}
                        >
                            <div className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded ${selected?.url === item.url ? "text-indigo-400" : "text-slate-600 group-hover:text-slate-400"}`}>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className={`truncate font-mono text-xs font-medium ${selected?.url === item.url ? "text-indigo-200" : "text-slate-300"}`}>
                                    {item.name}
                                </p>
                                <p className="truncate text-[10px] text-slate-500 mt-1">
                                    {item.url.split("/").pop()}
                                </p>
                            </div>
                        </button>
                    ))
                )}
            </div>
        </div>
    );
}
