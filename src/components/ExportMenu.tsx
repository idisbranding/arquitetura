import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, FileCode2, Image as ImageIcon } from 'lucide-react';
import { MERMAID_SOURCE } from '../data/graph';
import {
  exportRasterPng,
  exportVectorSvg,
  type EdgeFilter,
  type ThemeMode,
} from '../utils/exportGraph';

interface ExportMenuProps {
  theme: ThemeMode;
  includeGrid: boolean;
  filter: EdgeFilter;
  onNotify: (msg: string) => void;
}

export const ExportMenu: React.FC<ExportMenuProps> = ({
  theme,
  includeGrid,
  filter,
  onNotify,
}) => {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<'4k' | '8k' | null>(null);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const handlePng = async (width: 3840 | 7680) => {
    const mode = width === 7680 ? '8k' : '4k';
    setBusy(mode);
    try {
      await exportRasterPng(width, theme, includeGrid, filter);
      onNotify(
        width === 7680
          ? 'PNG 8K exportado (7680 × 4320)'
          : 'PNG 4K exportado (3840 × 2160)'
      );
      setOpen(false);
    } catch {
      onNotify('Falha na exportação — tente SVG Vetorial');
    } finally {
      setBusy(null);
    }
  };

  const handleSvg = async () => {
    try {
      await exportVectorSvg(theme, includeGrid, filter);
      onNotify('SVG Vetorial exportado');
      setOpen(false);
    } catch {
      onNotify('Falha ao exportar SVG');
    }
  };

  const handleCopyMermaid = async () => {
    try {
      await navigator.clipboard.writeText(MERMAID_SOURCE);
      setCopied(true);
      onNotify('Código Mermaid copiado');
      setTimeout(() => {
        setCopied(false);
        setOpen(false);
      }, 900);
    } catch {
      onNotify('Não foi possível acessar a área de transferência');
    }
  };

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 px-4 py-2 text-[12.5px] font-medium tracking-[0.02em] bg-[var(--ink)] text-[var(--canvas)] hover:opacity-88 transition-opacity whitespace-nowrap shrink-0 cursor-pointer rounded-[2px]"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Exportar 4K</span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2.5 w-[284px] bg-[var(--surface)] border border-[var(--node-border)] rounded-[3px] shadow-2xl z-50 overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-[var(--band-border)]">
            <p className="text-[11px] font-mono tracking-[0.14em] text-[var(--ink-subtle)] uppercase">
              Baixar Matriz
            </p>
          </div>

          <div className="py-1.5">
            <button
              type="button"
              role="menuitem"
              disabled={busy !== null}
              onClick={() => handlePng(3840)}
              className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[var(--accent-soft)] transition-colors cursor-pointer disabled:opacity-50"
            >
              <span className="flex items-center gap-2.5 text-[13px] font-medium text-[var(--ink)]">
                <ImageIcon className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>{busy === '4k' ? 'Renderizando 4K...' : 'PNG · 4K UHD'}</span>
              </span>
              <span className="text-[11px] font-mono tabular-nums text-[var(--ink-subtle)]">
                3840×2160
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              disabled={busy !== null}
              onClick={() => handlePng(7680)}
              className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[var(--accent-soft)] transition-colors cursor-pointer disabled:opacity-50"
            >
              <span className="flex items-center gap-2.5 text-[13px] font-medium text-[var(--ink)]">
                <ImageIcon className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>{busy === '8k' ? 'Renderizando 8K...' : 'PNG · 8K Impressão'}</span>
              </span>
              <span className="text-[11px] font-mono tabular-nums text-[var(--ink-subtle)]">
                7680×4320
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={handleSvg}
              className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[var(--accent-soft)] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5 text-[13px] font-medium text-[var(--ink)]">
                <FileCode2 className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                <span>SVG Vetorial</span>
              </span>
              <span className="text-[11px] font-mono text-[var(--ink-subtle)]">
                Infinito
              </span>
            </button>

            <div className="my-1.5 border-t border-[var(--band-border)]" />

            <button
              type="button"
              role="menuitem"
              onClick={handleCopyMermaid}
              className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[var(--accent-soft)] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5 text-[13px] font-medium text-[var(--ink)]">
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                )}
                <span>{copied ? 'Copiado' : 'Copiar código Mermaid'}</span>
              </span>
              <span className="text-[11px] font-mono text-[var(--ink-subtle)]">
                .mmd
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
