/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Grid3X3,
  Maximize2,
  Minus,
  Moon,
  Plus,
  Sun,
} from 'lucide-react';
import { DetailModal } from './components/DetailModal';
import { ExportMenu } from './components/ExportMenu';
import { GraphSvg } from './components/GraphSvg';
import {
  CANVAS_H,
  CANVAS_W,
  type ModalSelection,
  type NodeId,
} from './data/graph';
import type { ThemeMode } from './utils/exportGraph';

interface ViewTransform {
  x: number;
  y: number;
  scale: number;
}

const MIN_SCALE = 0.22;
const MAX_SCALE = 3.2;

export default function App() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const pointerCapturedRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);
  const dragStartRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const dragMovedRef = useRef(false);

  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [showGrid, setShowGrid] = useState(true);
  const [selection, setSelection] = useState<ModalSelection | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<NodeId | null>(null);
  const [hoveredEdgeId, setHoveredEdgeId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [transform, setTransform] = useState<ViewTransform>({
    x: 0,
    y: 0,
    scale: 0.52,
  });

  const selectedNodeId: NodeId | null = selection
    ? selection.kind === 'node'
      ? selection.id
      : selection.nodeId
    : null;
  const selectedDeptId: string | null =
    selection && selection.kind === 'dept' ? selection.deptId : null;

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const showNotice = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const fitToViewport = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const usableW = Math.max(320, rect.width);
    const usableH = Math.max(240, rect.height - 84);
    const padX = Math.max(20, usableW * 0.03);
    const padY = Math.max(20, usableH * 0.035);
    const scaleX = (usableW - padX * 2) / CANVAS_W;
    const scaleY = (usableH - padY * 2) / CANVAS_H;
    const nextScale = Math.min(Math.max(Math.min(scaleX, scaleY), MIN_SCALE), 1.6);
    const nextX = (usableW - CANVAS_W * nextScale) / 2;
    const nextY = (rect.height - CANVAS_H * nextScale) / 2 - 14;

    setTransform({
      x: nextX,
      y: Math.max(10, nextY),
      scale: nextScale,
    });
  }, []);

  // Auto-fit on mount and window resize (preserving pan/zoom on modal open/close)
  useEffect(() => {
    fitToViewport();
    const onResize = () => fitToViewport();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [fitToViewport]);

  const zoomAt = useCallback((factor: number, clientX?: number, clientY?: number) => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const anchorX = clientX !== undefined ? clientX - rect.left : rect.width / 2;
    const anchorY = clientY !== undefined ? clientY - rect.top : rect.height / 2;

    setTransform((prev) => {
      const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, prev.scale * factor));
      const ratio = nextScale / prev.scale;
      return {
        scale: nextScale,
        x: anchorX - (anchorX - prev.x) * ratio,
        y: anchorY - (anchorY - prev.y) * ratio,
      };
    });
  }, []);

  // Wheel zoom centered on cursor (ignored while modal is open so internal modal scroll works)
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (selection) return;
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.11 : 0.9;
      zoomAt(factor, e.clientX, e.clientY);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt, selection]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape') {
        setSelection(null);
      } else if (!selection && (e.key === '+' || e.key === '=')) {
        zoomAt(1.2);
      } else if (!selection && e.key === '-') {
        zoomAt(1 / 1.2);
      } else if (!selection && (e.key === '0' || e.key.toLowerCase() === 'f')) {
        fitToViewport();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fitToViewport, selection, zoomAt]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || selection) return;
    isDraggingRef.current = true;
    pointerCapturedRef.current = false;
    activePointerIdRef.current = e.pointerId;
    dragMovedRef.current = false;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      tx: transform.x,
      ty: transform.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (!dragMovedRef.current) {
      if (Math.hypot(dx, dy) <= 6) return;
      dragMovedRef.current = true;
      setIsDragging(true);
      if (activePointerIdRef.current !== null && !pointerCapturedRef.current) {
        try {
          e.currentTarget.setPointerCapture(activePointerIdRef.current);
          pointerCapturedRef.current = true;
        } catch {
          // Ignore capture errors
        }
      }
    }
    setTransform((prev) => ({
      ...prev,
      x: dragStartRef.current.tx + dx,
      y: dragStartRef.current.ty + dy,
    }));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);
    if (pointerCapturedRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
      pointerCapturedRef.current = false;
    }
    activePointerIdRef.current = null;
  };

  const handleCanvasClick = () => {
    if (dragMovedRef.current) {
      dragMovedRef.current = false;
      return;
    }
    setSelection(null);
  };

  const handleSelectNode = useCallback((id: NodeId) => {
    setHoveredNodeId(null);
    setHoveredEdgeId(null);
    setSelection({ kind: 'node', id });
  }, []);

  const handleSelectDept = useCallback((nodeId: NodeId, deptId: string) => {
    setHoveredNodeId(null);
    setHoveredEdgeId(null);
    setSelection({ kind: 'dept', nodeId, deptId });
  }, []);

  const zoomPercent = Math.round(transform.scale * 100);
  const modalOpen = selection !== null;

  return (
    <div className="h-full w-full relative bg-[var(--canvas)] text-[var(--ink)] overflow-hidden transition-colors duration-200">
      {/* Main interactive canvas shell — gently blurred behind modal when open */}
      <div
        className={`h-full w-full flex flex-col transition-[filter] duration-200 ${
          modalOpen ? 'blur-[6px] select-none pointer-events-none' : ''
        }`}
        aria-hidden={modalOpen || undefined}
      >
        {/* Clean single-mode Top Bar */}
        <header className="h-16 shrink-0 px-6 lg:px-8 flex items-center justify-between gap-6 border-b border-[var(--band-border)] bg-[var(--canvas)]/92 backdrop-blur-md z-40">
          {/* Brand Logo Image */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setSelection(null);
              fitToViewport();
            }}
            aria-label="Arminius — Arquitetura Institucional"
            className="flex items-center shrink-0 hover:opacity-85 transition-opacity"
          >
            <img
              src="/assets/aistudio/Arminius_8c0ca242.png"
              alt="Arminius"
              className={`h-[26px] sm:h-[30px] w-auto object-contain select-none ${
                theme === 'dark' ? 'mix-blend-screen' : 'invert mix-blend-multiply'
              }`}
            />
          </a>

          {/* Primary Export Action */}
          <ExportMenu
            theme={theme}
            includeGrid={showGrid}
            filter="all"
            onNotify={showNotice}
          />
        </header>

        {/* Interactive 4K Node Graph Viewport */}
        <main
          ref={viewportRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onClick={handleCanvasClick}
          onDoubleClick={(e) => {
            if ((e.target as Element).closest?.('[role="button"]')) return;
            fitToViewport();
          }}
          className={`relative flex-1 overflow-hidden touch-none ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <div
            style={{
              transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
              transformOrigin: '0 0',
              width: CANVAS_W,
              height: CANVAS_H,
              willChange: 'transform',
              transition: isDragging
                ? 'none'
                : 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <GraphSvg
              theme={theme}
              filter="all"
              showGrid={showGrid}
              selectedNodeId={selectedNodeId}
              selectedDeptId={selectedDeptId}
              hoveredNodeId={hoveredNodeId}
              hoveredEdgeId={hoveredEdgeId}
              onSelectNode={handleSelectNode}
              onSelectDept={handleSelectDept}
              onHoverNode={setHoveredNodeId}
              onHoverEdge={setHoveredEdgeId}
            />
          </div>

          {/* Minimal floating viewport toolbar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center bg-[var(--surface)]/90 backdrop-blur-md border border-[var(--node-border)] rounded-[3px] divide-x divide-[var(--band-border)] shadow-lg"
          >
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => zoomAt(1 / 1.2)}
                aria-label="Reduzir zoom"
                className="p-2.5 text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => fitToViewport()}
                title="Repor visualização ajustada à tela"
                className="min-w-[54px] px-1.5 py-2 text-[11.5px] font-mono tabular-nums text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
              >
                {zoomPercent}%
              </button>
              <button
                type="button"
                onClick={() => zoomAt(1.2)}
                aria-label="Aumentar zoom"
                className="p-2.5 text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => fitToViewport()}
              aria-label="Ajustar diagrama à tela"
              title="Ajustar à tela (F)"
              className="flex items-center gap-1.5 px-3.5 py-2.5 text-[12px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Ajustar</span>
            </button>

            <button
              type="button"
              onClick={() => setShowGrid((prev) => !prev)}
              aria-label="Alternar grade"
              aria-pressed={showGrid}
              title="Alternar grade de pontos"
              className={`p-2.5 transition-colors cursor-pointer ${
                showGrid
                  ? 'text-[var(--accent)]'
                  : 'text-[var(--ink-subtle)] hover:text-[var(--ink)]'
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
              title={theme === 'dark' ? 'Tema Claro de Arquivo' : 'Tema Escuro Institucional'}
              className="p-2.5 text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Transient export confirmation toast */}
          {toast && (
            <div
              role="status"
              aria-live="polite"
              className="fixed bottom-18 left-1/2 -translate-x-1/2 z-40 px-4 py-2 text-[12.5px] font-medium tracking-[0.01em] bg-[var(--ink)] text-[var(--canvas)] rounded-[2px] shadow-xl whitespace-nowrap"
            >
              {toast}
            </div>
          )}
        </main>
      </div>

      {/* Centered blurred-backdrop modal for units and subdivisions */}
      <DetailModal
        selection={selection}
        theme={theme}
        onClose={() => setSelection(null)}
        onSelectNode={handleSelectNode}
        onSelectDept={handleSelectDept}
      />
    </div>
  );
}
