import React, { useEffect } from 'react';
import { ArrowLeft, ChevronRight, X } from 'lucide-react';
import {
  LEVEL_COLORS,
  NODE_BY_ID,
  TIER_BY_ID,
  type ModalSelection,
  type NodeId,
} from '../data/graph';
import { FULL_BLEED_ICONS, NODE_ICONS } from '../data/icons';
import { MEDALLION_RING_STOPS, type ThemeMode } from '../utils/exportGraph';

interface DetailModalProps {
  selection: ModalSelection | null;
  theme: ThemeMode;
  onClose: () => void;
  onSelectNode: (id: NodeId) => void;
  onSelectDept: (nodeId: NodeId, deptId: string) => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  selection,
  theme,
  onClose,
  onSelectNode,
  onSelectDept,
}) => {
  // Lock body interactions/scroll is already handled by overflow-hidden app shell,
  // focus trap isn't forced aggressively so ESC and outside click remain effortless.
  useEffect(() => {
    if (!selection) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selection, onClose]);

  if (!selection) return null;

  const node =
    selection.kind === 'node'
      ? NODE_BY_ID[selection.id]
      : NODE_BY_ID[selection.nodeId];

  const dept =
    selection.kind === 'dept'
      ? node.departments?.find((d) => d.id === selection.deptId) ?? null
      : null;

  const levelPalette = LEVEL_COLORS[theme][node.level];
  const accentColor = levelPalette.accent;
  const borderColor = levelPalette.border;
  const headerBandColor = theme === 'dark' ? levelPalette.subFill : levelPalette.fill;
  const surfaceBg = theme === 'dark' ? '#090A0D' : '#FFFFFF';
  const subCardBg = theme === 'dark' ? '#121317' : '#F6F4EF';
  const iconSrc = NODE_ICONS[node.id];
  const ringStops = MEDALLION_RING_STOPS[node.level];

  const isSubView = Boolean(dept);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/68 backdrop-blur-md modal-backdrop-enter"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: surfaceBg,
          borderColor,
        }}
        className="w-full max-w-[640px] max-h-[86vh] flex flex-col border rounded-[4px] shadow-[0_32px_80px_rgba(0,0,0,0.65)] overflow-hidden modal-panel-enter"
      >
        {/* Colored level header bar */}
        <div
          style={{
            backgroundColor: headerBandColor,
            borderBottomColor: theme === 'dark' ? levelPalette.subBorder : 'rgba(23,22,20,0.1)',
          }}
          className="px-6 sm:px-7 pt-5 pb-5 border-b shrink-0 relative"
        >
          {/* Thin top hairline accent in exact level hue */}
          <div
            aria-hidden="true"
            style={{ backgroundColor: accentColor }}
            className="absolute top-0 left-0 right-0 h-[2px]"
          />

          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4 min-w-0">
              {iconSrc && ringStops && (
                <div
                  style={{
                    background: `linear-gradient(135deg, ${ringStops[0]} 0%, ${ringStops[1]} 34%, ${ringStops[2]} 68%, ${ringStops[3]} 100%)`,
                  }}
                  className="w-[62px] h-[62px] sm:w-[70px] sm:h-[70px] rounded-full p-[2.5px] shrink-0 shadow-[0_8px_24px_rgba(0,0,0,0.65)] mt-0.5"
                >
                  <div
                    className={`w-full h-full rounded-full bg-black border border-white/20 flex items-center justify-center overflow-hidden ${
                      FULL_BLEED_ICONS.has(node.id) ? 'p-0' : 'p-1.5'
                    }`}
                  >
                    <img
                      src={iconSrc}
                      alt={node.shortTitle}
                      className={`w-full h-full select-none ${
                        FULL_BLEED_ICONS.has(node.id)
                          ? 'object-cover'
                          : 'object-contain'
                      }`}
                    />
                  </div>
                </div>
              )}
              <div className="min-w-0">
                {/* Quiet level identifier */}
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono tracking-[0.14em] uppercase">
                <span style={{ color: theme === 'dark' ? levelPalette.kicker : node.level === 0 ? levelPalette.kicker : levelPalette.accent }}>
                  {node.levelCode}
                </span>
                <span
                  aria-hidden="true"
                  style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.28)' : node.level === 0 ? 'rgba(255,255,255,0.35)' : 'rgba(23,22,20,0.28)' }}
                >
                  —
                </span>
                <span
                  style={{
                    color:
                      theme === 'dark'
                        ? 'rgba(242,240,236,0.72)'
                        : node.level === 0
                          ? 'rgba(250,248,244,0.82)'
                          : 'rgba(23,22,20,0.68)',
                  }}
                >
                  {node.levelLabel}
                </span>
              </div>

              {/* Breadcrumb back link when viewing a subdivision */}
              {isSubView ? (
                <button
                  type="button"
                  onClick={() => onSelectNode(node.id)}
                  style={{
                    color:
                      theme === 'dark'
                        ? levelPalette.kicker
                        : node.level === 0
                          ? levelPalette.kicker
                          : levelPalette.accent,
                  }}
                  className="mt-2.5 inline-flex items-center gap-1.5 text-[12px] font-medium tracking-[0.04em] hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                  <span>{node.title}</span>
                </button>
              ) : (
                <p
                  style={{
                    color:
                      theme === 'dark'
                        ? 'rgba(242,240,236,0.76)'
                        : node.level === 0
                          ? 'rgba(250,248,244,0.88)'
                          : 'rgba(23,22,20,0.72)',
                  }}
                  className="mt-2 text-[12.5px] font-medium tracking-[0.02em]"
                >
                  {node.category}
                </p>
              )}

              {/* Main title in Helvetica World Bold */}
              <h2
                id="detail-modal-title"
                style={{
                  color:
                    theme === 'dark'
                      ? '#FAF8F4'
                      : node.level === 0
                        ? '#FAF8F4'
                        : '#171614',
                }}
                className="mt-1.5 font-[family-name:var(--font-display)] text-[22px] sm:text-[26px] font-bold tracking-[0.04em] leading-tight"
              >
                {dept ? dept.name : node.title}
              </h2>

              {/* Eligible membership tier ribbons */}
              {node.allowedTiers && node.allowedTiers.length > 0 && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {node.allowedTiers.map((tierId) => {
                    const tier = TIER_BY_ID[tierId];
                    return (
                      <span
                        key={tier.id}
                        style={{
                          background: `linear-gradient(90deg, ${tier.fillStart} 0%, ${tier.fillMid} 50%, ${tier.fillEnd} 100%)`,
                          borderColor: tier.border,
                          color: tier.text,
                        }}
                        className="px-2 py-0.5 text-[10px] font-mono font-semibold tracking-[0.09em] border rounded-[2px] leading-none"
                      >
                        {tier.label}
                      </span>
                    );
                  })}
                </div>
              )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              style={{
                color:
                  theme === 'dark'
                    ? 'rgba(242,240,236,0.72)'
                    : node.level === 0
                      ? 'rgba(250,248,244,0.84)'
                      : 'rgba(23,22,20,0.65)',
              }}
              className="p-1.5 -mr-1.5 -mt-1 rounded-[2px] hover:bg-black/15 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="px-6 sm:px-7 py-6 overflow-y-auto space-y-6">
          {/* Description section */}
          <section>
            <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--ink-subtle)] mb-2.5">
              {isSubView ? 'Finalidade Funcional' : 'Descrição Institucional'}
            </h3>
            <p className="text-[14.5px] sm:text-[15px] leading-[1.68] text-[var(--ink)]">
              {dept ? dept.description : node.summary}
            </p>
          </section>

          {/* Main unit view: clickable subdivisions list */}
          {!isSubView && node.departments && node.departments.length > 0 && (
            <section>
              <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--ink-subtle)] mb-3">
                {node.id === 'EXT' ? 'Elementos do Ecossistema' : 'Subdivisões da Unidade'}
              </h3>
              <div className="space-y-2">
                {node.departments.map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => onSelectDept(node.id, sub.id)}
                    style={{
                      backgroundColor: subCardBg,
                      borderColor: theme === 'dark' ? levelPalette.subBorder : 'rgba(23,22,20,0.12)',
                    }}
                    className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left border rounded-[3px] hover:brightness-110 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: accentColor }}
                        className="w-1.5 h-1.5 rounded-full shrink-0 opacity-85"
                      />
                      <span className="text-[14px] font-medium text-[var(--ink)] truncate">
                        {sub.name}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[var(--ink-subtle)] group-hover:text-[var(--ink)] transition-colors shrink-0" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Responsibilities list */}
          <section>
            <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--ink-subtle)] mb-3">
              Responsabilidades Principais
            </h3>
            <ul className="space-y-2.5">
              {(dept ? dept.responsibilities : node.mandates).map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-[14px] leading-[1.58] text-[var(--ink-muted)]"
                >
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: accentColor }}
                    className="mt-[9px] w-1 h-1 shrink-0 rounded-full opacity-90"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Subtle institutional position footer note */}
          <div className="pt-4 border-t border-[var(--band-border)] flex flex-wrap items-center justify-between gap-3 text-[11.5px] font-mono text-[var(--ink-subtle)]">
            <span>
              {isSubView
                ? `Integrante de ${node.shortTitle}`
                : node.id === 'LC'
                  ? 'Topo da hierarquia institucional'
                  : node.id === 'EXT'
                    ? 'Extensão externa — sem subordinação interna'
                    : 'Responde diretamente ao Núcleo de Liderança'}
            </span>
            <span>ESC para fechar</span>
          </div>
        </div>
      </div>
    </div>
  );
};
