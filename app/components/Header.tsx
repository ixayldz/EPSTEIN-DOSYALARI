import { Outfit } from "next/font/google";

export default function Header() {
    return (
        <header className="flex h-16 items-center justify-between border-b border-white/5 bg-slate-950/50 px-6 backdrop-blur-xl sticky top-0 z-50">
            <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                </div>
                <div>
                    <h1 className="text-lg font-bold tracking-tight text-white font-display">
                        EFTA <span className="text-slate-500 font-normal">Desk</span>
                    </h1>
                </div>
            </div>

            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-3 py-1">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="text-xs font-medium text-emerald-400">System Online</span>
                </div>

                <div className="h-4 w-[1px] bg-white/10"></div>

                <button className="text-xs font-medium text-slate-400 hover:text-white transition">
                    Docs
                </button>
            </div>
        </header>
    );
}
