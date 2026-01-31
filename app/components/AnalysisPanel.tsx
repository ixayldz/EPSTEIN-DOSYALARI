import { useState } from "react";
import { SearchResult } from "../types";

export type Tab = "translate" | "summary" | "search";

interface AnalysisPanelProps {
    // Common
    pageText: string;
    sourceName?: string;

    // Translation
    translation: string;
    isTranslating: boolean;
    onTranslate: () => void;
    autoTranslate: boolean;
    setAutoTranslate: (v: boolean) => void;

    // Summary
    summary: string;
    isSummarizing: boolean;
    onSummarize: () => void;

    // Search
    searchQuery: string;
    setSearchQuery: (v: string) => void;
    searchResults: SearchResult[];
    onRunSearch: () => void;
    isSearching: boolean;
    onJumpToPage: (page: number) => void;

    error: string | null;
}

export default function AnalysisPanel({
    pageText,
    translation,
    isTranslating,
    onTranslate,
    autoTranslate,
    setAutoTranslate,
    summary,
    isSummarizing,
    onSummarize,
    searchQuery,
    setSearchQuery,
    searchResults,
    onRunSearch,
    isSearching,
    onJumpToPage,
    error
}: AnalysisPanelProps) {
    const [activeTab, setActiveTab] = useState<Tab>("translate");

    return (
        <div className="flex w-96 flex-col border-l border-white/5 bg-slate-900/50 backdrop-blur-xl h-[calc(100vh-64px)]">

            {/* Tabs */}
            <div className="flex items-center border-b border-white/5 bg-slate-950/30">
                {[
                    { id: "translate", label: "Translate", icon: "M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" },
                    { id: "summary", label: "Summary", icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" },
                    { id: "search", label: "Search", icon: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as Tab)}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-medium transition cursor-pointer ${activeTab === tab.id
                                ? "text-indigo-400 border-b-2 border-indigo-500 bg-white/5"
                                : "text-slate-400 hover:text-white hover:bg-white/5 border-b-2 border-transparent"
                            }`}
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} /></svg>
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">

                {error && (
                    <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-300">
                        {error}
                    </div>
                )}

                {activeTab === "translate" && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Turkish Translation</span>
                            <div className="flex items-center gap-2">
                                <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer hover:text-white">
                                    <input type="checkbox" checked={autoTranslate} onChange={e => setAutoTranslate(e.target.checked)} className="rounded border-slate-700 bg-slate-800 text-indigo-500 focus:ring-indigo-500/50" />
                                    Auto
                                </label>
                                <button
                                    onClick={onTranslate}
                                    disabled={isTranslating}
                                    className="px-3 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-xs text-white font-medium disabled:opacity-50 transition"
                                >
                                    {isTranslating ? "Translating..." : "Translate"}
                                </button>
                            </div>
                        </div>

                        <div className="min-h-[200px] p-4 rounded-xl border border-white/5 bg-slate-950/50 text-sm leading-relaxed text-slate-300 font-sans shadow-inner">
                            {translation || <span className="text-slate-600 italic">No translation yet. Click translate to process the page.</span>}
                        </div>

                        <div className="text-xs text-slate-500 border-t border-white/5 pt-3">
                            Source: {pageText.length} chars
                        </div>
                    </div>
                )}

                {activeTab === "summary" && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Key Insights</span>
                            <button
                                onClick={onSummarize}
                                disabled={isSummarizing || !translation}
                                className="px-3 py-1.5 rounded-md bg-purple-600 hover:bg-purple-500 text-xs text-white font-medium disabled:opacity-50 transition"
                            >
                                {isSummarizing ? "Summarizing..." : "Summarize"}
                            </button>
                        </div>

                        <div className="min-h-[200px] p-4 rounded-xl border border-white/5 bg-slate-950/50 text-sm leading-relaxed text-slate-300 font-sans shadow-inner">
                            {summary || <span className="text-slate-600 italic">Generate a translation first, then request a summary.</span>}
                        </div>
                    </div>
                )}

                {activeTab === "search" && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="flex items-center gap-2">
                            <input
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && onRunSearch()}
                                placeholder="Search in document..."
                                className="flex-1 bg-slate-950/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                            />
                            <button
                                onClick={onRunSearch}
                                disabled={isSearching}
                                className="p-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-white disabled:opacity-50 transition"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                            </button>
                        </div>

                        <div className="space-y-2">
                            {searchResults.length === 0 ? (
                                <div className="text-center py-10 text-slate-600 text-xs">
                                    {isSearching ? "Searching..." : "No results found"}
                                </div>
                            ) : (
                                searchResults.map((res, i) => (
                                    <button key={i} onClick={() => onJumpToPage(res.page)} className="w-full text-left p-3 rounded-lg border border-white/5 bg-white/5 hover:bg-white/10 transition group">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-xs font-bold text-indigo-400 uppercase">Page {res.page}</span>
                                            <svg className="w-3 h-3 text-slate-600 group-hover:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                                        </div>
                                        <p className="text-xs text-slate-400 line-clamp-2 font-mono" dangerouslySetInnerHTML={{ __html: res.snippet.replace(new RegExp(searchQuery, 'gi'), match => `<span class="text-white bg-indigo-500/20 px-0.5 rounded">${match}</span>`) }}></p>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}
