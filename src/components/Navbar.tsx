import React from 'react';
import { Search, Server, ShieldCheck, Zap } from 'lucide-react';

interface NavbarProps {
  activeTool: string | null;
  onSelectTool: (toolId: string | null) => void;
  onOpenCommandPalette: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTool,
  onSelectTool,
  onOpenCommandPalette,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.07] bg-obsidian-950/80 backdrop-blur-xl transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand */}
        <div
          onClick={() => onSelectTool(null)}
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div className="relative w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-brand-500 to-violet-500 p-[1px] transition-transform group-hover:scale-105">
            <div className="w-full h-full bg-obsidian-900 rounded-[11px] flex items-center justify-center">
              <span className="font-mono font-bold text-sm bg-gradient-to-r from-cyan-400 to-brand-400 bg-clip-text text-transparent">
                TC
              </span>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight text-white group-hover:text-cyan-400 transition-colors">
                TxtChor
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-brand-500/10 text-brand-400 border border-brand-500/20">
                v1.0
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">Privacy-First PDF & Text Suite</p>
          </div>
        </div>

        {/* Center: Quick Links */}
        <nav className="hidden md:flex items-center gap-1 text-sm">
          <button
            onClick={() => onSelectTool('extract-text')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              activeTool === 'extract-text'
                ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            Text Extractor
          </button>
          <button
            onClick={() => onSelectTool('merge')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              activeTool === 'merge'
                ? 'bg-brand-500/15 text-brand-400 border border-brand-500/30'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            Merge PDFs
          </button>
          <button
            onClick={() => onSelectTool('split')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              activeTool === 'split'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            Split & Organize
          </button>
          <button
            onClick={() => onSelectTool('compare-diff')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              activeTool === 'compare-diff'
                ? 'bg-violet-500/15 text-violet-400 border border-violet-500/30'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            Diff Tool
          </button>
        </nav>

        {/* Right: Search & Server Status */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenCommandPalette}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-obsidian-900 border border-white/10 text-slate-400 hover:text-slate-200 hover:border-white/20 text-xs transition-all"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Search tools...</span>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-white/5 text-[10px] text-slate-400 border border-white/10 font-mono">
              Ctrl+K
            </kbd>
          </button>

          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Local Engine Active</span>
          </div>
        </div>
      </div>
    </header>
  );
};
