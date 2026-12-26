import {
  CANVAS_H,
  CANVAS_W,
  GRAPH_BANDS,
  GRAPH_EDGES,
  GRAPH_NODES,
  LEVEL_COLORS,
  MEMBERSHIP_TIERS,
  TIER_BY_ID,
  buildRoundedOrthogonalPath,
  type EdgeKind,
  type GraphEdge,
  type GraphNode,
  type NodeId,
} from '../data/graph';
import { NODE_ICONS, NODE_ICON_SCALE, WARRIOR_BG_URL } from '../data/icons';

export type ThemeMode = 'dark' | 'light';
export type EdgeFilter = 'all' | EdgeKind;

export interface ExportPalette {
  canvas: string;
  bandFill: string;
  bandBorder: string;
  ink: string;
  inkMuted: string;
  inkSubtle: string;
  accent: string;
  edgeExternal: string;
  edgeInter: string;
  gridDot: string;
  shadowColor: string;
}

export function getExportPalette(theme: ThemeMode): ExportPalette {
  if (theme === 'light') {
    return {
      canvas: '#F4F2ED',
      bandFill: 'rgba(234, 231, 224, 0.86)',
      bandBorder: 'rgba(23, 22, 20, 0.14)',
      ink: '#171614',
      inkMuted: '#4A453E',
      inkSubtle: '#736D63',
      accent: '#806B3D',
      edgeExternal: '#686D75',
      edgeInter: '#806B3D',
      gridDot: 'rgba(23, 22, 20, 0.08)',
      shadowColor: 'rgba(23, 22, 20, 0.10)',
    };
  }

  return {
    canvas: '#000000',
    bandFill: 'rgba(14, 15, 19, 0.84)',
    bandBorder: 'rgba(242, 240, 236, 0.11)',
    ink: '#F2F0EC',
    inkMuted: '#B8B5AE',
    inkSubtle: '#82807A',
    accent: '#D2B87E',
    edgeExternal: '#9297A0',
    edgeInter: '#D2B87E',
    gridDot: 'rgba(242, 240, 236, 0.055)',
    shadowColor: 'rgba(0, 0, 0, 0.72)',
  };
}

export const MEDALLION_RING_STOPS: Record<number, [string, string, string, string]> = {
  0: ['#FFF4CE', '#C8AF74', '#6E5828', '#F2DF9F'],
  1: ['#E0EEFF', '#81A5D2', '#2E4D75', '#BBD6F8'],
  2: ['#F2E8FF', '#AD92D1', '#4E3570', '#DFCEF9'],
  3: ['#D9FCF7', '#71B4AD', '#245853', '#B6ECE6'],
};

const dataUrlCache = new Map<string, string>();

async function toDataUrl(url: string): Promise<string> {
  if (dataUrlCache.has(url)) return dataUrlCache.get(url)!;
  try {
    const res = await fetch(url);
    if (!res.ok) return url;
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    dataUrlCache.set(url, dataUrl);
    return dataUrl;
  } catch {
    return url;
  }
}

async function resolveEmbeddedAssets(): Promise<{
  warrior: string;
  icons: Partial<Record<NodeId, string>>;
}> {
  const entries = Object.entries(NODE_ICONS) as [NodeId, string][];
  const [warrior, ...resolvedIcons] = await Promise.all([
    toDataUrl(WARRIOR_BG_URL),
    ...entries.map(([, src]) => toDataUrl(src)),
  ]);
  const icons: Partial<Record<NodeId, string>> = {};
  entries.forEach(([id], idx) => {
    icons[id] = resolvedIcons[idx];
  });
  return { warrior, icons };
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function renderEdgeHaloString(edge: GraphEdge, p: ExportPalette): string {
  const d = buildRoundedOrthogonalPath(edge.points, edge.cornerRadius ?? 10);
  const strokeWidth = 1.65;
  return `<path d="${d}" fill="none" stroke="${p.canvas}" stroke-width="${strokeWidth + 6}" stroke-linejoin="round" stroke-linecap="round" opacity="0.92" />`;
}

function renderEdgeStrokeString(edge: GraphEdge, p: ExportPalette): string {
  const d = buildRoundedOrthogonalPath(edge.points, edge.cornerRadius ?? 10);
  const strokeColor = edge.kind === 'inter' ? p.edgeInter : p.edgeExternal;
  const strokeWidth = edge.kind === 'inter' ? 1.75 : 1.5;
  const dashAttr =
    edge.kind === 'inter' ? 'stroke-dasharray="7 5"' : 'stroke-dasharray="4 5"';
  const markerId = edge.kind === 'inter' ? 'arrow-inter' : 'arrow-external';
  return `<path d="${d}" fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}" ${dashAttr} stroke-linejoin="round" stroke-linecap="round" marker-end="url(#${markerId})" />`;
}

function renderEdgeLabelString(edge: GraphEdge, p: ExportPalette): string {
  if (!edge.labelLines || !edge.labelPos) return '';
  const lineH = 19;
  const totalH = edge.labelLines.length * lineH;
  const maxChars = Math.max(...edge.labelLines.map((l) => l.length));
  const maskW = Math.max(96, maxChars * 8.2 + 22);
  const maskH = totalH + 10;
  const lx = edge.labelPos.x;
  const ly = edge.labelPos.y;
  const firstY = ly - ((edge.labelLines.length - 1) * lineH) / 2 + 5;

  const tspans = edge.labelLines
    .map(
      (line, idx) =>
        `<tspan x="${lx}" y="${(firstY + idx * lineH).toFixed(1)}">${escapeXml(line)}</tspan>`
    )
    .join('');

  return `
    <g>
      <rect x="${(lx - maskW / 2).toFixed(1)}" y="${(ly - maskH / 2).toFixed(1)}" width="${maskW.toFixed(1)}" height="${maskH.toFixed(1)}" fill="${p.canvas}" rx="2" />
      <text text-anchor="middle" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="14" font-weight="600" letter-spacing="0.015em" fill="${edge.kind === 'inter' ? p.accent : p.inkMuted}">${tspans}</text>
    </g>
  `;
}

function renderMedallionString(
  node: GraphNode,
  cx: number,
  cy: number,
  r: number,
  iconHref: string | undefined
): string {
  if (!iconHref) return '';
  const imgSize = r * (NODE_ICON_SCALE[node.id] ?? 1.66);
  const clipId = `med-clip-${node.id}`;
  return `
    <g filter="url(#medallion-shadow)">
      <clipPath id="${clipId}">
        <circle cx="${cx}" cy="${cy}" r="${r - 3}" />
      </clipPath>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#000000" stroke="url(#med-ring-${node.level})" stroke-width="2.6" />
      <circle cx="${cx}" cy="${cy}" r="${r - 3.6}" fill="#000000" stroke="rgba(255,255,255,0.22)" stroke-width="0.7" />
      <image href="${escapeXml(iconHref)}" x="${(cx - imgSize / 2).toFixed(1)}" y="${(cy - imgSize / 2).toFixed(1)}" width="${imgSize.toFixed(1)}" height="${imgSize.toFixed(1)}" preserveAspectRatio="xMidYMid meet" clip-path="url(#${clipId})" />
    </g>
  `;
}

function renderTierRibbonsString(node: GraphNode): string {
  if (!node.allowedTiers || node.allowedTiers.length === 0) return '';
  const isCore = node.emphasis === 'core';
  const gap = 5;
  const ribbonH = 20;
  const ry = node.y + (isCore ? 12 : 11);
  let cursorX = node.x + 12;

  const items = node.allowedTiers
    .map((tierId) => {
      const tier = TIER_BY_ID[tierId];
      const rx = cursorX;
      cursorX += tier.ribbonWidth + gap;
      return `
        <rect x="${rx}" y="${ry}" width="${tier.ribbonWidth}" height="${ribbonH}" rx="2" fill="url(#tier-grad-${tier.id})" stroke="${tier.border}" stroke-width="0.95" />
        <text x="${(rx + tier.ribbonWidth / 2).toFixed(1)}" y="${(ry + 13.5).toFixed(1)}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9.5" font-weight="600" letter-spacing="0.08em" fill="${tier.text}">${escapeXml(tier.label)}</text>
      `;
    })
    .join('');

  return `<g>${items}</g>`;
}

function renderNodeSvgString(
  node: GraphNode,
  theme: ThemeMode,
  icons: Partial<Record<NodeId, string>>
): string {
  const lv = LEVEL_COLORS[theme][node.level];
  const isCore = node.emphasis === 'core';
  const isEco = node.emphasis === 'ecosystem';
  const cx = node.x + node.w / 2;

  if (isCore) {
    return `
      <g filter="url(#node-shadow)">
        <rect x="${node.x}" y="${node.y}" width="${node.w}" height="${node.h}" rx="3" fill="${lv.fill}" stroke="${lv.border}" stroke-width="1.4" />
        <line x1="${node.x + 32}" y1="${node.y + 1}" x2="${node.x + node.w - 32}" y2="${node.y + 1}" stroke="${lv.kicker}" stroke-width="1.4" opacity="0.72" />
        <text x="${cx}" y="${node.y + 78}" text-anchor="middle" font-family="'Helvetica World', 'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="29" font-weight="700" letter-spacing="0.08em" fill="${lv.text}">${escapeXml(node.title)}</text>
        <text x="${cx}" y="${node.y + 111}" text-anchor="middle" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="18.5" font-weight="600" letter-spacing="0.02em" fill="${lv.subText}">${escapeXml(node.subtitleLines[0])}</text>
        ${renderTierRibbonsString(node)}
        ${renderMedallionString(node, cx, node.y, 44, icons[node.id])}
      </g>
    `;
  }

  if (isEco && node.departments && node.departments.length > 0) {
    const padX = 20;
    const gap = 14;
    const count = node.departments.length;
    const boxW = (node.w - padX * 2 - gap * (count - 1)) / count;
    const boxH = 66;
    const boxY = node.y + 18;

    const deptSvgs = node.departments
      .map((dept, i) => {
        const bx = node.x + padX + i * (boxW + gap);
        const bcx = bx + boxW / 2;
        return `
          <rect x="${bx.toFixed(1)}" y="${boxY}" width="${boxW.toFixed(1)}" height="${boxH}" rx="2" fill="${lv.subFill}" stroke="${lv.subBorder}" stroke-width="1.1" />
          <text x="${bcx.toFixed(1)}" y="${boxY + 39.5}" text-anchor="middle" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="19" font-weight="700" letter-spacing="0.015em" fill="${lv.text}">${escapeXml(dept.lines[0])}</text>
        `;
      })
      .join('');

    return `
      <g>
        <rect x="${node.x}" y="${node.y}" width="${node.w}" height="${node.h}" rx="3" fill="${lv.fill}" stroke="${lv.border}" stroke-width="1.25" />
        ${deptSvgs}
      </g>
    `;
  }

  if (node.departments && node.departments.length > 0) {
    const isTall = node.h >= 190;
    const padX = isTall ? 18 : 20;
    const gap = isTall ? 12 : 14;
    const count = node.departments.length;
    const boxW = (node.w - padX * 2 - gap * (count - 1)) / count;
    const titleY = node.y + 68;
    const boxY = node.y + 88;
    const boxH = isTall ? 104 : 58;
    const titleFont = isTall ? 21.5 : 23;
    const deptFontSize = isTall ? (count === 3 ? 16.4 : 18) : 18;

    const deptSvgs = node.departments
      .map((dept, i) => {
        const bx = node.x + padX + i * (boxW + gap);
        const bcx = bx + boxW / 2;
        const lineH = dept.lines.length >= 4 ? 19.5 : 22;
        const firstY = boxY + boxH / 2 - ((dept.lines.length - 1) * lineH) / 2 + (dept.lines.length >= 4 ? 5.2 : 5.8);
        const tspans = dept.lines
          .map(
            (line, li) =>
              `<tspan x="${bcx.toFixed(1)}" y="${(firstY + li * lineH).toFixed(1)}">${escapeXml(line)}</tspan>`
          )
          .join('');
        return `
          <rect x="${bx.toFixed(1)}" y="${boxY}" width="${boxW.toFixed(1)}" height="${boxH}" rx="2" fill="${lv.subFill}" stroke="${lv.subBorder}" stroke-width="1.05" />
          <text text-anchor="middle" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="${deptFontSize}" font-weight="700" letter-spacing="0.005em" fill="${lv.subText}">${tspans}</text>
        `;
      })
      .join('');

    return `
      <g filter="url(#node-shadow)">
        <rect x="${node.x}" y="${node.y}" width="${node.w}" height="${node.h}" rx="3" fill="${lv.fill}" stroke="${lv.border}" stroke-width="1.25" />
        <text x="${cx}" y="${titleY}" text-anchor="middle" font-family="'Helvetica World', 'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="${titleFont}" font-weight="700" letter-spacing="0.06em" fill="${lv.text}">${escapeXml(node.title)}</text>
        ${deptSvgs}
        ${renderTierRibbonsString(node)}
        ${renderMedallionString(node, cx, node.y, 38, icons[node.id])}
      </g>
    `;
  }

  return `
    <g filter="url(#node-shadow)">
      <rect x="${node.x}" y="${node.y}" width="${node.w}" height="${node.h}" rx="3" fill="${lv.fill}" stroke="${lv.border}" stroke-width="1.25" />
      <text x="${cx}" y="${node.y + 68}" text-anchor="middle" font-family="'Helvetica World', 'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="0.06em" fill="${lv.text}">${escapeXml(node.title)}</text>
      ${renderTierRibbonsString(node)}
      ${renderMedallionString(node, cx, node.y, 38, icons[node.id])}
    </g>
  `;
}

/**
 * Generates a pristine standalone SVG string ready for vector export or 4K/8K rasterization.
 */
export function buildStandaloneSvg(
  theme: ThemeMode,
  includeGrid: boolean,
  filter: EdgeFilter,
  outputWidth = CANVAS_W,
  outputHeight = CANVAS_H,
  embeddedAssets?: { warrior: string; icons: Partial<Record<NodeId, string>> }
): string {
  const p = getExportPalette(theme);
  const warriorHref = embeddedAssets?.warrior ?? WARRIOR_BG_URL;
  const iconsMap = embeddedAssets?.icons ?? NODE_ICONS;
  const edges = filter === 'all' ? GRAPH_EDGES : GRAPH_EDGES.filter((e) => e.kind === filter);
  const orderedEdges = [
    ...edges.filter((e) => e.kind === 'external'),
    ...edges.filter((e) => e.kind === 'inter'),
  ];

  const gridDef = includeGrid
    ? `
      <pattern id="dot-grid" width="36" height="36" patternUnits="userSpaceOnUse">
        <circle cx="18" cy="18" r="1" fill="${p.gridDot}" />
      </pattern>
    `
    : '';

  const gridRect = includeGrid
    ? `<rect width="${CANVAS_W}" height="${CANVAS_H}" fill="url(#dot-grid)" />`
    : '';

  const ringGradientsSvg = ([0, 1, 2, 3] as const)
    .map((lvl) => {
      const [s0, s1, s2, s3] = MEDALLION_RING_STOPS[lvl];
      return `
        <linearGradient id="med-ring-${lvl}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${s0}" />
          <stop offset="32%" stop-color="${s1}" />
          <stop offset="68%" stop-color="${s2}" />
          <stop offset="100%" stop-color="${s3}" />
        </linearGradient>
      `;
    })
    .join('');

  const tierGradientsSvg = MEMBERSHIP_TIERS.map(
    (tier) => `
      <linearGradient id="tier-grad-${tier.id}" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${tier.fillStart}" />
        <stop offset="50%" stop-color="${tier.fillMid}" />
        <stop offset="100%" stop-color="${tier.fillEnd}" />
      </linearGradient>
    `
  ).join('');

  const tierRowsSvg = MEMBERSHIP_TIERS.map((tier, idx) => {
    const ty = 1600 + idx * 49;
    return `
      <rect x="64" y="${ty}" width="308" height="42" rx="2.5" fill="url(#tier-grad-${tier.id})" stroke="${tier.border}" stroke-width="1.2" />
      <text x="218" y="${ty + 27.5}" text-anchor="middle" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="19" font-weight="700" letter-spacing="0.15em" fill="${tier.text}">${escapeXml(tier.label)}</text>
    `;
  }).join('');

  const membershipPanelSvg = `
    <g>
      <rect x="46" y="1552" width="344" height="250" rx="4" fill="${theme === 'dark' ? 'rgba(12, 13, 16, 0.92)' : 'rgba(234, 231, 224, 0.95)'}" stroke="${p.bandBorder}" stroke-width="1.25" />
      <text x="218" y="1586" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="16.5" font-weight="600" letter-spacing="0.14em" fill="${p.inkMuted}">NÍVEL DE MEMBRO</text>
      ${tierRowsSvg}
    </g>
  `;

  const bandFramesSvg = GRAPH_BANDS.map(
    (b) => `
      <rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="4" fill="${p.bandFill}" stroke="${p.bandBorder}" stroke-width="1" />
    `
  ).join('');

  const bandTitlesSvg = GRAPH_BANDS.map((b) => {
    const lv = LEVEL_COLORS[theme][b.level];
    return `
      <text x="${b.x + 24}" y="${b.y + 34}" font-family="IBM Plex Mono, monospace" font-size="16" font-weight="600" letter-spacing="0.12em" paint-order="stroke" stroke="${theme === 'dark' ? '#0D0E12' : '#EAE7E0'}" stroke-width="10" stroke-linejoin="round"><tspan fill="${lv.accent}">${escapeXml(b.code)}</tspan><tspan fill="${p.inkSubtle}">  —  </tspan><tspan fill="${p.inkMuted}">${escapeXml(b.title)}</tspan></text>
    `;
  }).join('');

  const halosSvg = orderedEdges.map((e) => renderEdgeHaloString(e, p)).join('');
  const strokesSvg = orderedEdges.map((e) => renderEdgeStrokeString(e, p)).join('');
  const labelsSvg = orderedEdges.map((e) => renderEdgeLabelString(e, p)).join('');
  const edgesSvg = `${halosSvg}\n${strokesSvg}\n${labelsSvg}`;
  const nodesSvg = GRAPH_NODES.map((n) => renderNodeSvgString(n, theme, iconsMap)).join('');

  const warriorStyle =
    theme === 'light'
      ? 'style="mix-blend-mode: multiply; filter: invert(1);"'
      : 'style="mix-blend-mode: screen;"';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${outputWidth}" height="${outputHeight}" viewBox="0 0 ${CANVAS_W} ${CANVAS_H}">
  <defs>
    <style type="text/css">
      @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&amp;family=Plus+Jakarta+Sans:wght@300;400;500;600;700&amp;display=swap');
    </style>
    ${gridDef}
    <clipPath id="canvas-clip">
      <rect width="${CANVAS_W}" height="${CANVAS_H}" />
    </clipPath>
    ${ringGradientsSvg}
    ${tierGradientsSvg}
    <filter id="node-shadow" x="-8%" y="-18%" width="116%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="${p.shadowColor}" />
    </filter>
    <filter id="medallion-shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="rgba(0,0,0,0.8)" />
    </filter>
    <marker id="arrow-external" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="${p.edgeExternal}" />
    </marker>
    <marker id="arrow-inter" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="${p.edgeInter}" />
    </marker>
  </defs>

  <rect width="${CANVAS_W}" height="${CANVAS_H}" fill="${p.canvas}" />
  ${gridRect}

  <!-- Towering ASCII Warrior Backdrop -->
  <g clip-path="url(#canvas-clip)">
    <image href="${escapeXml(warriorHref)}" x="1537" y="176" width="3190" height="1794" preserveAspectRatio="xMidYMax meet" opacity="${theme === 'dark' ? '0.58' : '0.15'}" ${warriorStyle} />
  </g>

  <!-- Subtle architectural plate corners -->
  <g stroke="${p.bandBorder}" stroke-width="1" fill="none">
    <path d="M 40 58 L 40 40 L 58 40" />
    <path d="M ${CANVAS_W - 58} 40 L ${CANVAS_W - 40} 40 L ${CANVAS_W - 40} 58" />
    <path d="M 40 ${CANVAS_H - 58} L 40 ${CANVAS_H - 40} L 58 ${CANVAS_H - 40}" />
    <path d="M ${CANVAS_W - 58} ${CANVAS_H - 40} L ${CANVAS_W - 40} ${CANVAS_H - 40} L ${CANVAS_W - 40} ${CANVAS_H - 58}" />
  </g>

  <!-- Minimal top architectural plate title -->
  <text x="72" y="56" font-family="'Helvetica World', 'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="0.1em" fill="${p.ink}">ARMINIUS</text>
  <text x="${CANVAS_W - 72}" y="55" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="13.5" font-weight="500" letter-spacing="0.16em" fill="${p.inkMuted}">ARQUITETURA INSTITUCIONAL  ·  NÍVEIS 0–4</text>

  <!-- Enlarged membership tiers key (bottom-left aligned with Level 4) -->
  ${membershipPanelSvg}

  <!-- Main diagram shifted to clear bottom-left membership panel -->
  <g transform="translate(260, 72)">
  <!-- Level framing bands -->
  ${bandFramesSvg}

  <!-- Routed connector edges -->
  ${edgesSvg}

  <!-- Prominent level headings (rendered above edges with clean knockout) -->
  ${bandTitlesSvg}

  <!-- Institutional node plates with shiny circular ASCII medallions -->
  ${nodesSvg}

  <!-- Minimal bottom plate legend -->
  <g transform="translate(230, 1744)">
    <line x1="0" y1="0" x2="36" y2="0" stroke="${p.edgeInter}" stroke-width="2" stroke-dasharray="6 4" />
    <text x="48" y="4.5" font-family="IBM Plex Mono, monospace" font-size="13.5" font-weight="500" letter-spacing="0.1em" fill="${p.inkMuted}">COOPERAÇÃO ENTRE UNIDADES</text>

    <line x1="364" y1="0" x2="400" y2="0" stroke="${p.edgeExternal}" stroke-width="1.8" stroke-dasharray="4 5" />
    <text x="412" y="4.5" font-family="IBM Plex Mono, monospace" font-size="13.5" font-weight="500" letter-spacing="0.1em" fill="${p.inkMuted}">INTERFACE EXTERNA</text>

    <text x="2200" y="4.5" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="500" letter-spacing="0.12em" fill="${p.inkSubtle}">MATRIZ 16:9</text>
  </g>
  </g>
</svg>`;
}

export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportVectorSvg(
  theme: ThemeMode,
  includeGrid: boolean,
  filter: EdgeFilter
): Promise<void> {
  const embedded = await resolveEmbeddedAssets();
  const svg = buildStandaloneSvg(theme, includeGrid, filter, CANVAS_W, CANVAS_H, embedded);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  triggerDownload(blob, `arminius-arquitetura-${theme}.svg`);
}

export async function exportRasterPng(
  width: 3840 | 7680,
  theme: ThemeMode,
  includeGrid: boolean,
  filter: EdgeFilter
): Promise<void> {
  const height = Math.round((width * CANVAS_H) / CANVAS_W);
  const embedded = await resolveEmbeddedAssets();
  const svgString = buildStandaloneSvg(theme, includeGrid, filter, width, height, embedded);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed gracefully with fallback fonts if browser blocks font readiness
    }
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Could not initialize canvas context'));
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);
        URL.revokeObjectURL(url);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Failed to encode PNG'));
              return;
            }
            const tag = width === 7680 ? '8k' : '4k';
            triggerDownload(blob, `arminius-arquitetura-${tag}-${theme}.png`);
            resolve();
          },
          'image/png',
          1.0
        );
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to render vector graphic to image'));
    };
    img.src = url;
  });
}

export function getConnectedNodeIds(nodeId: NodeId | null, filter: EdgeFilter): Set<NodeId> {
  const connected = new Set<NodeId>();
  if (!nodeId) return connected;
  connected.add(nodeId);
  for (const edge of GRAPH_EDGES) {
    if (filter !== 'all' && edge.kind !== filter) continue;
    if (edge.from === nodeId) connected.add(edge.to);
    if (edge.to === nodeId) connected.add(edge.from);
  }
  return connected;
}

export function getConnectedEdgeIds(nodeId: NodeId | null, filter: EdgeFilter): Set<string> {
  const connected = new Set<string>();
  if (!nodeId) return connected;
  for (const edge of GRAPH_EDGES) {
    if (filter !== 'all' && edge.kind !== filter) continue;
    if (edge.from === nodeId || edge.to === nodeId) connected.add(edge.id);
  }
  return connected;
}
