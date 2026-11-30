import React, { useState } from 'react';
import { Search, Shield, Zap, Lock, Sparkles, ArrowRight } from 'lucide-react';
import { TOOLS, CATEGORIES, ToolDef, ToolCategory } from '../config/tools';

interface BentoGridProps {
  onSelectTool: (toolId: string) => void;
}

export const BentoGrid: React.FC<BentoGridProps> = ({ onSelectTool }) => {
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTools = TOOLS.filter((tool) => {
    const matchesCategory =
      selectedCategory === 'all' || tool.category === selectedCategory;
    const matchesSearch =
      tool.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.tagline.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Section */}
      <section className="relative text-center pt-8 pb-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-medium mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Self-Hosted Next-Gen PDF & Text Suite</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.1]">
          Manipulate PDFs with{' '}
          <span className="bg-gradient-to-r from-cyan-400 via-brand-400 to-violet-400 bg-clip-text text-transparent">
            Total Privacy & Speed.
          </span>
        </h1>

        <p className="mt-4 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto font-normal">
          Zero file uploads to third parties. All processing happens directly on your machine or private server with lightning-fast WebAssembly performance.
        </p>

        {/* Feature Badges */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-300">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10">
            <Shield className="w-3.5 h-3.5 text-brand-400" />
            <span>100% Client-Side Privacy</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10">
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
            <span>Zero Server Latency</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10">
            <Lock className="w-3.5 h-3.5 text-violet-400" />
            <span>Self-Hosted & Open</span>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="mt-10 max-w-xl mx-auto">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tools, extract text, merge, split, watermark..."
              className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-obsidian-900 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 text-sm shadow-xl transition-all"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              selectedCategory === 'all'
                ? 'bg-white text-obsidian-950 shadow-md font-semibold'
                : 'bg-obsidian-900/80 text-slate-400 border border-white/10 hover:text-white hover:bg-white/5'
            }`}
          >
            All Tools ({TOOLS.length})
          </button>
          {CATEGORIES.map((cat) => {
            const count = TOOLS.filter((t) => t.category === cat.id).length;
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-white text-obsidian-950 shadow-md font-semibold'
                    : 'bg-obsidian-900/80 text-slate-400 border border-white/10 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
                <span className="opacity-60 text-[10px]">({count})</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bento Grid Tools Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTools.map((tool) => {
            const Icon = tool.icon;
            const isFeatured = tool.featured;

            return (
              <div
                key={tool.id}
                onClick={() => onSelectTool(tool.id)}
                className={`group relative p-6 rounded-2xl glass-card cursor-pointer border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between overflow-hidden ${
                  isFeatured ? 'md:col-span-1 bg-gradient-to-br from-obsidian-900/90 to-obsidian-950/90' : 'bg-obsidian-900/70'
                }`}
              >
                {/* Accent glow corner */}
                <div
                  className={`absolute -right-12 -top-12 w-32 h-32 rounded-full bg-gradient-to-br ${tool.gradientFrom} ${tool.gradientTo} blur-2xl opacity-60 group-hover:opacity-100 transition-opacity`}
                />

                <div>
                  {/* Card Header: Icon & Badge */}
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center ${tool.accentColor} group-hover:scale-110 transition-transform`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>

                    <div className="flex items-center gap-2">
                      {tool.badge && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide uppercase bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                          {tool.badge}
                        </span>
                      )}
                      <span className="text-[11px] font-mono text-slate-500 uppercase">
                        {tool.categoryLabel}
                      </span>
                    </div>
                  </div>

                  {/* Title & Tagline */}
                  <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">
                    {tool.title}
                  </h3>
                  <p className="text-xs font-medium text-slate-300 mt-1">{tool.tagline}</p>

                  {/* Description */}
                  <p className="text-xs text-slate-400 mt-2.5 leading-relaxed line-clamp-2">
                    {tool.description}
                  </p>
                </div>

                {/* Footer Action */}
                <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-xs font-medium text-slate-400 group-hover:text-white transition-colors">
                  <span>Open Tool</span>
                  <div className="p-1 rounded-lg bg-white/5 group-hover:bg-cyan-500 group-hover:text-obsidian-950 transition-all">
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
