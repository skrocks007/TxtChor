import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { BentoGrid } from './components/BentoGrid';
import { CommandPalette } from './components/CommandPalette';
import { ExtractTextTool } from './tools/ExtractTextTool';
import { MergeTool } from './tools/MergeTool';
import { SplitTool } from './tools/SplitTool';
import { WatermarkTool } from './tools/WatermarkTool';
import { PageNumbersTool } from './tools/PageNumbersTool';
import { ImagesToPdfTool } from './tools/ImagesToPdfTool';
import { PdfToImagesTool } from './tools/PdfToImagesTool';
import { DiffTool } from './tools/DiffTool';
import { RotateTool } from './tools/RotateTool';
import { RemovePagesTool } from './tools/RemovePagesTool';
import { SecurityTool } from './tools/SecurityTool';
import { MetadataTool } from './tools/MetadataTool';
import { ScalePagesTool } from './tools/ScalePagesTool';
import { NUpTool } from './tools/NUpTool';
import { CropTool } from './tools/CropTool';
import { TextToPdfTool } from './tools/TextToPdfTool';
import { FlattenTool } from './tools/FlattenTool';
import { CompressTool } from './tools/CompressTool';
import { AddImageTool } from './tools/AddImageTool';
import { ShieldCheck } from 'lucide-react';

export const App: React.FC = () => {
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  return (
    <div className="min-h-screen bg-obsidian-950 flex flex-col justify-between selection:bg-brand-500/20">
      {/* Top Navbar */}
      <Navbar
        activeTool={activeTool}
        onSelectTool={setActiveTool}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full">
        {activeTool === null && (
          <BentoGrid onSelectTool={(toolId) => setActiveTool(toolId)} />
        )}

        {/* Text & Analytics */}
        {activeTool === 'extract-text' && (
          <ExtractTextTool onBack={() => setActiveTool(null)} />
        )}
        {activeTool === 'text-to-pdf' && (
          <TextToPdfTool onBack={() => setActiveTool(null)} />
        )}
        {activeTool === 'compare-diff' && (
          <DiffTool onBack={() => setActiveTool(null)} />
        )}

        {/* Assemble & Organize */}
        {activeTool === 'merge' && (
          <MergeTool onBack={() => setActiveTool(null)} />
        )}
        {activeTool === 'split' && (
          <SplitTool onBack={() => setActiveTool(null)} />
        )}
        {activeTool === 'rotate' && (
          <RotateTool onBack={() => setActiveTool(null)} />
        )}
        {activeTool === 'remove-pages' && (
          <RemovePagesTool onBack={() => setActiveTool(null)} />
        )}
        {activeTool === 'nup-layout' && (
          <NUpTool onBack={() => setActiveTool(null)} />
        )}
        {activeTool === 'scale-pages' && (
          <ScalePagesTool onBack={() => setActiveTool(null)} />
        )}
        {activeTool === 'crop-pdf' && (
          <CropTool onBack={() => setActiveTool(null)} />
        )}

        {/* Security & Protect */}
        {activeTool === 'protect-pdf' && (
          <SecurityTool mode="protect" onBack={() => setActiveTool(null)} />
        )}
        {activeTool === 'unlock-pdf' && (
          <SecurityTool mode="unlock" onBack={() => setActiveTool(null)} />
        )}
        {activeTool === 'flatten' && (
          <FlattenTool onBack={() => setActiveTool(null)} />
        )}

        {/* Mark & Number */}
        {activeTool === 'watermark' && (
          <WatermarkTool onBack={() => setActiveTool(null)} />
        )}
        {activeTool === 'page-numbers' && (
          <PageNumbersTool onBack={() => setActiveTool(null)} />
        )}
        {activeTool === 'add-image' && (
          <AddImageTool onBack={() => setActiveTool(null)} />
        )}

        {/* Convert & Utilities */}
        {activeTool === 'images-to-pdf' && (
          <ImagesToPdfTool onBack={() => setActiveTool(null)} />
        )}
        {activeTool === 'pdf-to-images' && (
          <PdfToImagesTool onBack={() => setActiveTool(null)} />
        )}
        {activeTool === 'metadata' && (
          <MetadataTool onBack={() => setActiveTool(null)} />
        )}
        {activeTool === 'compress' && (
          <CompressTool onBack={() => setActiveTool(null)} />
        )}
      </main>

      {/* Floating Spotlight Command Palette */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onSelectTool={(toolId) => setActiveTool(toolId)}
      />

      {/* Footer */}
      <footer className="border-t border-white/5 bg-obsidian-950/80 py-8 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-brand-400" />
            <span>TxtChor • 100% Client-Side Privacy Guarantee</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span>20 Complete PDF & Text Tools</span>
            <span>•</span>
            <span>Zero Native Bloat</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
