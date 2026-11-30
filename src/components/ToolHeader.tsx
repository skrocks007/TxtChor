import React from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { ToolDef } from '../config/tools';

interface ToolHeaderProps {
  tool: ToolDef;
  onBack: () => void;
  onReset?: () => void;
  hasFiles?: boolean;
}

export const ToolHeader: React.FC<ToolHeaderProps> = ({
  tool,
  onBack,
  onReset,
  hasFiles,
}) => {
  const Icon = tool.icon;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10 mb-8">
      <div className="flex items-start gap-4">
        <button
          onClick={onBack}
          className="p-2 rounded-xl bg-obsidian-900 border border-white/10 text-slate-400 hover:text-white hover:border-white/20 transition-all mt-1"
          title="Back to Catalog"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-2.5">
            <div className={`p-1.5 rounded-lg bg-white/5 border border-white/10 ${tool.accentColor}`}>
              <Icon className="w-4 h-4" />
            </div>
            <span className="text-xs uppercase font-mono tracking-wider text-slate-400">
              {tool.categoryLabel}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1">{tool.title}</h1>
          <p className="text-sm text-slate-400 mt-0.5">{tool.description}</p>
        </div>
      </div>

      {hasFiles && onReset && (
        <button
          onClick={onReset}
          className="self-start sm:self-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:text-rose-400 hover:border-rose-500/30 text-xs font-medium transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Tool</span>
        </button>
      )}
    </div>
  );
};
