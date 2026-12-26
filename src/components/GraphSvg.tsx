import React, { useMemo } from 'react';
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
  type GraphEdge,
  type GraphNode,
  type NodeId,
} from '../data/graph';
import { NODE_ICONS, NODE_ICON_SCALE, WARRIOR_BG_URL } from '../data/icons';
import {
  MEDALLION_RING_STOPS,
  getConnectedEdgeIds,
  getConnectedNodeIds,
  getExportPalette,
  type EdgeFilter,
  type ThemeMode,
} from '../utils/exportGraph';

interface GraphSvgProps {
  theme: ThemeMode;
  filter: EdgeFilter;
  showGrid: boolean;
  selectedNodeId: NodeId | null;
  selectedDeptId: string | null;
  hoveredNodeId: NodeId | null;
  hoveredEdgeId: string | null;
  onSelectNode: (id: NodeId) => void;
  onSelectDept: (nodeId: NodeId, deptId: string) => void;
  onHoverNode: (id: NodeId | null) => void;
  onHoverEdge: (id: string | null) => void;
}

export const GraphSvg: React.FC<GraphSvgProps> = ({
  theme,
  filter,
  showGrid,
  selectedNodeId,
  selectedDeptId,
  hoveredNodeId,
  hoveredEdgeId,
  onSelectNode,
  onSelectDept,
  onHoverNode,
  onHoverEdge,
}) => {
  const p = useMemo(() => getExportPalette(theme), [theme]);
  const activeNodeId = hoveredNodeId ?? selectedNodeId;

  const connectedNodes = useMemo(
    () => getConnectedNodeIds(activeNodeId, filter),
    [activeNodeId, filter]
  );
  const connectedEdges = useMemo(
    () => getConnectedEdgeIds(activeNodeId, filter),
    [activeNodeId, filter]
  );

  const visibleEdges = useMemo(() => {
    const filtered =
      filter === 'all' ? GRAPH_EDGES : GRAPH_EDGES.filter((e) => e.kind === filter);
    return [
      ...filtered.filter((e) => e.kind === 'external'),
      ...filtered.filter((e) => e.kind === 'inter'),
    ];
  }, [filter]);

  const isFilteringHighlight = Boolean(activeNodeId || hoveredEdgeId);

  const getEdgeOpacity = (edge: GraphEdge): number => {
    if (hoveredEdgeId) {
      return edge.id === hoveredEdgeId ? 1 : 0.14;
    }
    if (!activeNodeId) return 1;
    return connectedEdges.has(edge.id) ? 1 : 0.16;
  };

  const getNodeOpacity = (node: GraphNode): number => {
    if (hoveredEdgeId) {
      const edge = GRAPH_EDGES.find((e) => e.id === hoveredEdgeId);
      if (!edge) return 1;
      return edge.from === node.id || edge.to === node.id ? 1 : 0.28;
    }
    if (!activeNodeId) return 1;
    return connectedNodes.has(node.id) ? 1 : 0.30;
  };

  const isEdgeHighlighted = (edge: GraphEdge): boolean => {
    if (hoveredEdgeId === edge.id) return true;
    return Boolean(activeNodeId && connectedEdges.has(edge.id));
  };

  const renderMedallion = (node: GraphNode, cx: number, cy: number, r: number) => {
    const iconSrc = NODE_ICONS[node.id];
    if (!iconSrc) return null;
    const imgSize = r * (NODE_ICON_SCALE[node.id] ?? 1.66);
    const clipId = `live-med-clip-${node.id}`;
    return (
      <g filter="url(#live-medallion-shadow)" className="pointer-events-none">
        <clipPath id={clipId}>
          <circle cx={cx} cy={cy} r={r - 3} />
        </clipPath>
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="#000000"
          stroke={`url(#live-med-ring-${node.level})`}
          strokeWidth="2.6"
        />
        <circle
          cx={cx}
          cy={cy}
          r={r - 3.6}
          fill="#000000"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="0.7"
        />
        <image
          href={iconSrc}
          x={cx - imgSize / 2}
          y={cy - imgSize / 2}
          width={imgSize}
          height={imgSize}
          preserveAspectRatio="xMidYMid meet"
          clipPath={`url(#${clipId})`}
        />
      </g>
    );
  };

  const renderTierRibbons = (node: GraphNode) => {
    if (!node.allowedTiers || node.allowedTiers.length === 0) return null;
    const isCore = node.emphasis === 'core';
    const gap = 5;
    const ribbonH = 20;
    const ry = node.y + (isCore ? 12 : 11);
    let cursorX = node.x + 12;

    return (
      <g className="pointer-events-none">
        {node.allowedTiers.map((tierId) => {
          const tier = TIER_BY_ID[tierId];
          const rx = cursorX;
          cursorX += tier.ribbonWidth + gap;
          return (
            <g key={tier.id}>
              <rect
                x={rx}
                y={ry}
                width={tier.ribbonWidth}
                height={ribbonH}
                rx="2"
                fill={`url(#live-tier-grad-${tier.id})`}
                stroke={tier.border}
                strokeWidth="0.95"
              />
              <text
                x={rx + tier.ribbonWidth / 2}
                y={ry + 13.5}
                textAnchor="middle"
                fontFamily="var(--font-mono)"
                fontSize="9.5"
                fontWeight="600"
                letterSpacing="0.08em"
                fill={tier.text}
              >
                {tier.label}
              </text>
            </g>
          );
        })}
      </g>
    );
  };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
      width={CANVAS_W}
      height={CANVAS_H}
      className="block select-none"
      role="img"
      aria-label="Diagrama interativo da arquitetura institucional Arminius dos Níveis 0 a 4"
      style={{
        shapeRendering: 'geometricPrecision',
        textRendering: 'geometricPrecision',
      }}
    >
      <defs>
        {showGrid && (
          <pattern
            id="live-dot-grid"
            width="36"
            height="36"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="18" cy="18" r="1" fill={p.gridDot} />
          </pattern>
        )}

        <clipPath id="live-canvas-clip">
          <rect width={CANVAS_W} height={CANVAS_H} />
        </clipPath>

        {([0, 1, 2, 3] as const).map((lvl) => {
          const [s0, s1, s2, s3] = MEDALLION_RING_STOPS[lvl];
          return (
            <linearGradient
              key={lvl}
              id={`live-med-ring-${lvl}`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor={s0} />
              <stop offset="32%" stopColor={s1} />
              <stop offset="68%" stopColor={s2} />
              <stop offset="100%" stopColor={s3} />
            </linearGradient>
          );
        })}

        {MEMBERSHIP_TIERS.map((tier) => (
          <linearGradient
            key={tier.id}
            id={`live-tier-grad-${tier.id}`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor={tier.fillStart} />
            <stop offset="50%" stopColor={tier.fillMid} />
            <stop offset="100%" stopColor={tier.fillEnd} />
          </linearGradient>
        ))}

        <filter id="live-node-shadow" x="-10%" y="-20%" width="120%" height="145%">
          <feDropShadow
            dx="0"
            dy="10"
            stdDeviation="14"
            floodColor={p.shadowColor}
          />
        </filter>

        <filter id="live-medallion-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow
            dx="0"
            dy="6"
            stdDeviation="10"
            floodColor="rgba(0,0,0,0.8)"
          />
        </filter>

        <marker
          id="live-arrow-external"
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto-start-reverse"
        >
          <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill={p.edgeExternal} />
        </marker>
        <marker
          id="live-arrow-inter"
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill={p.edgeInter} />
        </marker>
        <marker
          id="live-arrow-highlight"
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="7.2"
          markerHeight="7.2"
          orient="auto-start-reverse"
        >
          <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill={p.accent} />
        </marker>
      </defs>

      {/* Pure black canvas base (dark mode) / archival paper (light mode) */}
      <rect width={CANVAS_W} height={CANVAS_H} fill={p.canvas} />
      {showGrid && (
        <rect width={CANVAS_W} height={CANVAS_H} fill="url(#live-dot-grid)" />
      )}

      {/* Towering ASCII Warrior Backdrop on the right flank */}
      <g clipPath="url(#live-canvas-clip)" className="pointer-events-none">
        <image
          href={WARRIOR_BG_URL}
          x={1537}
          y={176}
          width={3190}
          height={1794}
          preserveAspectRatio="xMidYMax meet"
          opacity={theme === 'dark' ? 0.58 : 0.15}
          style={
            theme === 'light'
              ? { mixBlendMode: 'multiply', filter: 'invert(1)' }
              : { mixBlendMode: 'screen' }
          }
        />
      </g>

      {/* Subtle architectural drafting corners */}
      <g
        stroke={p.bandBorder}
        strokeWidth="1"
        fill="none"
        className="pointer-events-none"
      >
        <path d="M 40 58 L 40 40 L 58 40" />
        <path d={`M ${CANVAS_W - 58} 40 L ${CANVAS_W - 40} 40 L ${CANVAS_W - 40} 58`} />
        <path d={`M 40 ${CANVAS_H - 58} L 40 ${CANVAS_H - 40} L 58 ${CANVAS_H - 40}`} />
        <path
          d={`M ${CANVAS_W - 58} ${CANVAS_H - 40} L ${CANVAS_W - 40} ${CANVAS_H - 40} L ${CANVAS_W - 40} ${CANVAS_H - 58}`}
        />
      </g>

      {/* Enlarged Membership tiers key positioned bottom-left aligned with Level 4 */}
      <g
        className="pointer-events-none"
        style={{
          opacity: isFilteringHighlight ? 0.35 : 0.98,
          transition: 'opacity 180ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <rect
          x="46"
          y="1552"
          width="344"
          height="250"
          rx="4"
          fill={theme === 'dark' ? 'rgba(12, 13, 16, 0.92)' : 'rgba(234, 231, 224, 0.95)'}
          stroke={p.bandBorder}
          strokeWidth="1.25"
        />
        <text
          x="218"
          y="1586"
          textAnchor="middle"
          fontFamily="var(--font-mono)"
          fontSize="16.5"
          fontWeight="600"
          letterSpacing="0.14em"
          fill={p.inkMuted}
        >
          NÍVEL DE MEMBRO
        </text>
        {MEMBERSHIP_TIERS.map((tier, idx) => {
          const ty = 1600 + idx * 49;
          return (
            <g key={tier.id}>
              <rect
                x="64"
                y={ty}
                width="308"
                height="42"
                rx="2.5"
                fill={`url(#live-tier-grad-${tier.id})`}
                stroke={tier.border}
                strokeWidth="1.2"
              />
              <text
                x="218"
                y={ty + 27.5}
                textAnchor="middle"
                fontFamily="var(--font-sans)"
                fontSize="19"
                fontWeight="700"
                letterSpacing="0.15em"
                fill={tier.text}
              >
                {tier.label}
              </text>
            </g>
          );
        })}
      </g>

      {/* Main architecture diagram shifted cleanly to make room for bottom-left membership panel */}
      <g transform="translate(260, 72)">
      {/* Architectural framing bands (Levels 1–4) */}
      <g className="pointer-events-none">
        {GRAPH_BANDS.map((b) => (
          <rect
            key={b.id}
            x={b.x}
            y={b.y}
            width={b.w}
            height={b.h}
            rx="4"
            fill={p.bandFill}
            stroke={p.bandBorder}
            strokeWidth="1"
          />
        ))}
      </g>

      {/* Routed orthogonal edges — 3-pass render (halos, strokes, labels) for flush T-junctions */}
      <g className="pointer-events-none">
        {visibleEdges.map((edge) => {
          const d = buildRoundedOrthogonalPath(edge.points, edge.cornerRadius ?? 10);
          const highlighted = isEdgeHighlighted(edge);
          const strokeWidth = highlighted ? 2.2 : 1.65;
          return (
            <path
              key={`${edge.id}-halo`}
              d={d}
              fill="none"
              stroke={p.canvas}
              strokeWidth={strokeWidth + 6}
              strokeLinejoin="round"
              strokeLinecap="round"
              opacity={0.92}
            />
          );
        })}
      </g>

      <g>
        {visibleEdges.map((edge) => {
          const d = buildRoundedOrthogonalPath(edge.points, edge.cornerRadius ?? 10);
          const highlighted = isEdgeHighlighted(edge);
          const opacity = getEdgeOpacity(edge);
          const baseStroke = edge.kind === 'inter' ? p.edgeInter : p.edgeExternal;
          const stroke = highlighted ? p.accent : baseStroke;
          const strokeWidth = highlighted
            ? 2.2
            : edge.kind === 'inter'
              ? 1.75
              : 1.5;
          const dashArray = edge.kind === 'inter' ? '7 5' : '4 5';
          const markerId = highlighted
            ? 'live-arrow-highlight'
            : edge.kind === 'inter'
              ? 'live-arrow-inter'
              : 'live-arrow-external';

          return (
            <g
              key={edge.id}
              style={{
                opacity,
                transition: 'opacity 180ms cubic-bezier(0.16, 1, 0.3, 1)',
                cursor: 'pointer',
              }}
              onMouseEnter={() => onHoverEdge(edge.id)}
              onMouseLeave={() => onHoverEdge(null)}
              onClick={(e) => {
                e.stopPropagation();
                onSelectNode(edge.to === 'EXT' ? edge.from : edge.to);
              }}
            >
              <path
                d={d}
                fill="none"
                stroke="transparent"
                strokeWidth="18"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path
                d={d}
                fill="none"
                stroke={stroke}
                strokeWidth={strokeWidth}
                strokeDasharray={dashArray}
                strokeLinejoin="round"
                strokeLinecap="round"
                markerEnd={`url(#${markerId})`}
                className={highlighted ? 'edge-flow-active' : undefined}
              />
            </g>
          );
        })}
      </g>

      <g>
        {visibleEdges.map((edge) => {
          if (!edge.labelLines || !edge.labelPos) return null;
          const highlighted = isEdgeHighlighted(edge);
          const opacity = getEdgeOpacity(edge);
          const lineH = 19;
          const totalH = edge.labelLines.length * lineH;
          const maxChars = Math.max(...edge.labelLines.map((l) => l.length));
          const maskW = Math.max(96, maxChars * 8.2 + 22);
          const maskH = totalH + 10;
          const lx = edge.labelPos.x;
          const ly = edge.labelPos.y;
          const firstY = ly - ((edge.labelLines.length - 1) * lineH) / 2 + 5;

          return (
            <g
              key={`${edge.id}-label`}
              style={{
                opacity,
                transition: 'opacity 180ms cubic-bezier(0.16, 1, 0.3, 1)',
                cursor: 'pointer',
              }}
              onMouseEnter={() => onHoverEdge(edge.id)}
              onMouseLeave={() => onHoverEdge(null)}
              onClick={(e) => {
                e.stopPropagation();
                onSelectNode(edge.to === 'EXT' ? edge.from : edge.to);
              }}
            >
              <rect
                x={lx - maskW / 2}
                y={ly - maskH / 2}
                width={maskW}
                height={maskH}
                rx="2"
                fill={p.canvas}
              />
              <text
                textAnchor="middle"
                fontFamily="var(--font-sans)"
                fontSize="14"
                fontWeight="600"
                letterSpacing="0.015em"
                fill={highlighted || edge.kind === 'inter' ? p.accent : p.inkMuted}
              >
                {edge.labelLines.map((line, idx) => (
                  <tspan key={idx} x={lx} y={firstY + idx * lineH}>
                    {line}
                  </tspan>
                ))}
              </text>
            </g>
          );
        })}
      </g>

      {/* Level headings (above dashed edges with clean knockout against panel surface) */}
      <g className="pointer-events-none">
        {GRAPH_BANDS.map((b) => {
          const lv = LEVEL_COLORS[theme][b.level];
          return (
            <text
              key={`${b.id}-title`}
              x={b.x + 24}
              y={b.y + 34}
              fontFamily="var(--font-mono)"
              fontSize="16"
              fontWeight="600"
              letterSpacing="0.12em"
              style={{ paintOrder: 'stroke' }}
              stroke={theme === 'dark' ? '#0D0E12' : '#EAE7E0'}
              strokeWidth="10"
              strokeLinejoin="round"
            >
              <tspan fill={lv.accent}>{b.code}</tspan>
              <tspan fill={p.inkSubtle}>{'  —  '}</tspan>
              <tspan fill={p.inkMuted}>{b.title}</tspan>
            </text>
          );
        })}
      </g>

      {/* Institutional node plates with distinct per-level color identity and shiny circular medallions */}
      <g>
        {GRAPH_NODES.map((node) => {
          const lv = LEVEL_COLORS[theme][node.level];
          const isSelected = selectedNodeId === node.id;
          const isHovered = hoveredNodeId === node.id;
          const isCore = node.emphasis === 'core';
          const isEco = node.emphasis === 'ecosystem';
          const isActive = isSelected || isHovered;
          const opacity = getNodeOpacity(node);
          const cx = node.x + node.w / 2;

          return (
            <g
              key={node.id}
              className="svg-interactive-group"
              role="button"
              tabIndex={0}
              aria-label={`${node.title} (${node.levelCode})`}
              onClick={(e) => {
                e.stopPropagation();
                onSelectNode(node.id);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectNode(node.id);
                }
              }}
              onMouseEnter={() => onHoverNode(node.id)}
              onMouseLeave={() => onHoverNode(null)}
              style={{
                opacity,
                cursor: 'pointer',
                outline: 'none',
                transition: 'opacity 180ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              filter={isEco ? undefined : 'url(#live-node-shadow)'}
            >
              <rect
                className="svg-interactive-rect"
                x={node.x}
                y={node.y}
                width={node.w}
                height={node.h}
                rx="3"
                fill={lv.fill}
                stroke={isActive ? lv.kicker : lv.border}
                strokeWidth={isActive ? 1.8 : isCore ? 1.4 : 1.25}
              />

              {/* Subtle top hairline accent for sovereign core */}
              {isCore && (
                <line
                  x1={node.x + 32}
                  y1={node.y + 1}
                  x2={node.x + node.w - 32}
                  y2={node.y + 1}
                  stroke={lv.kicker}
                  strokeWidth="1.4"
                  opacity={isActive ? 0.96 : 0.72}
                  className="pointer-events-none"
                />
              )}

              {isCore && (
                <g className="pointer-events-none">
                  <text
                    x={cx}
                    y={node.y + 78}
                    textAnchor="middle"
                    fontFamily="var(--font-display)"
                    fontSize="29"
                    fontWeight="700"
                    letterSpacing="0.08em"
                    fill={lv.text}
                  >
                    {node.title}
                  </text>
                  <text
                    x={cx}
                    y={node.y + 111}
                    textAnchor="middle"
                    fontFamily="var(--font-sans)"
                    fontSize="18.5"
                    fontWeight="600"
                    letterSpacing="0.02em"
                    fill={lv.subText}
                  >
                    {node.subtitleLines[0]}
                  </text>
                </g>
              )}

              {/* Level 4 External Ecosystem clickable elements */}
              {isEco && node.departments && node.departments.length > 0 && (() => {
                const padX = 20;
                const gap = 14;
                const count = node.departments.length;
                const boxW = (node.w - padX * 2 - gap * (count - 1)) / count;
                const boxH = 66;
                const boxY = node.y + 18;
                return (
                  <g>
                    {node.departments.map((dept, i) => {
                      const bx = node.x + padX + i * (boxW + gap);
                      const bcx = bx + boxW / 2;
                      const isDeptSelected = selectedDeptId === dept.id;
                      return (
                        <g
                          key={dept.id}
                          className="svg-sub-group"
                          role="button"
                          tabIndex={0}
                          aria-label={`${dept.name} — ${node.shortTitle}`}
                          style={{ cursor: 'pointer', outline: 'none' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectDept(node.id, dept.id);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              e.stopPropagation();
                              onSelectDept(node.id, dept.id);
                            }
                          }}
                        >
                          <rect
                            className="svg-sub-rect"
                            x={bx}
                            y={boxY}
                            width={boxW}
                            height={boxH}
                            rx="2"
                            fill={lv.subFill}
                            stroke={isDeptSelected ? lv.kicker : lv.subBorder}
                            strokeWidth={isDeptSelected ? 1.6 : 1.1}
                          />
                          <text
                            x={bcx}
                            y={boxY + 39.5}
                            textAnchor="middle"
                            fontFamily="var(--font-sans)"
                            fontSize="19"
                            fontWeight="700"
                            letterSpacing="0.015em"
                            fill={lv.text}
                            className="pointer-events-none"
                          >
                            {dept.lines[0]}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                );
              })()}

              {/* Internal units (Levels 1–3) with individually clickable subdivisions */}
              {!isCore && !isEco && node.departments && node.departments.length > 0 && (() => {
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
                return (
                  <>
                    <text
                      x={cx}
                      y={titleY}
                      textAnchor="middle"
                      fontFamily="var(--font-display)"
                      fontSize={titleFont}
                      fontWeight="700"
                      letterSpacing="0.06em"
                      fill={lv.text}
                      className="pointer-events-none"
                    >
                      {node.title}
                    </text>
                    {node.departments.map((dept, i) => {
                      const bx = node.x + padX + i * (boxW + gap);
                      const bcx = bx + boxW / 2;
                      const lineH = dept.lines.length >= 4 ? 19.5 : 22;
                      const firstY =
                        boxY + boxH / 2 - ((dept.lines.length - 1) * lineH) / 2 + (dept.lines.length >= 4 ? 5.2 : 5.8);
                      const isDeptSelected = selectedDeptId === dept.id;
                      return (
                        <g
                          key={dept.id}
                          className="svg-sub-group"
                          role="button"
                          tabIndex={0}
                          aria-label={`${dept.name} — ${node.shortTitle}`}
                          style={{ cursor: 'pointer', outline: 'none' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectDept(node.id, dept.id);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              e.stopPropagation();
                              onSelectDept(node.id, dept.id);
                            }
                          }}
                        >
                          <rect
                            className="svg-sub-rect"
                            x={bx}
                            y={boxY}
                            width={boxW}
                            height={boxH}
                            rx="2"
                            fill={lv.subFill}
                            stroke={isDeptSelected ? lv.kicker : lv.subBorder}
                            strokeWidth={isDeptSelected ? 1.6 : 1.05}
                          />
                          <text
                            textAnchor="middle"
                            fontFamily="var(--font-sans)"
                            fontSize={deptFontSize}
                            fontWeight="700"
                            letterSpacing="0.005em"
                            fill={lv.subText}
                            className="pointer-events-none"
                          >
                            {dept.lines.map((line, li) => (
                              <tspan key={line} x={bcx} y={firstY + li * lineH}>
                                {line}
                              </tspan>
                            ))}
                          </text>
                        </g>
                      );
                    })}
                  </>
                );
              })()}

              {/* Small top-left membership tier ribbons */}
              {!isEco && renderTierRibbons(node)}

              {/* Shiny metallic circular ASCII emblem crowning each unit */}
              {!isEco && renderMedallion(node, cx, node.y, isCore ? 44 : 38)}

              {/* Subtle selected corner indicator ticks */}
              {isSelected && !selectedDeptId && (
                <g stroke={lv.kicker} strokeWidth="1.4" fill="none" className="pointer-events-none">
                  <path d={`M ${node.x - 5} ${node.y + 10} L ${node.x - 5} ${node.y - 5} L ${node.x + 10} ${node.y - 5}`} />
                  <path d={`M ${node.x + node.w - 10} ${node.y - 5} L ${node.x + node.w + 5} ${node.y - 5} L ${node.x + node.w + 5} ${node.y + 10}`} />
                  <path d={`M ${node.x - 5} ${node.y + node.h - 10} L ${node.x - 5} ${node.y + node.h + 5} L ${node.x + 10} ${node.y + node.h + 5}`} />
                  <path d={`M ${node.x + node.w - 10} ${node.y + node.h + 5} L ${node.x + node.w + 5} ${node.y + node.h + 5} L ${node.x + node.w + 5} ${node.y + node.h - 10}`} />
                </g>
              )}
            </g>
          );
        })}
      </g>

      {/* Quiet bottom plate key */}
      <g
        transform="translate(230, 1744)"
        className="pointer-events-none"
        style={{
          opacity: isFilteringHighlight ? 0.35 : 0.92,
          transition: 'opacity 180ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <line
          x1="0"
          y1="0"
          x2="36"
          y2="0"
          stroke={p.edgeInter}
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        <text
          x="48"
          y="4.5"
          fontFamily="var(--font-mono)"
          fontSize="13.5"
          fontWeight="500"
          letterSpacing="0.1em"
          fill={p.inkMuted}
        >
          COOPERAÇÃO ENTRE UNIDADES
        </text>

        <line
          x1="364"
          y1="0"
          x2="400"
          y2="0"
          stroke={p.edgeExternal}
          strokeWidth="1.8"
          strokeDasharray="4 5"
        />
        <text
          x="412"
          y="4.5"
          fontFamily="var(--font-mono)"
          fontSize="13.5"
          fontWeight="500"
          letterSpacing="0.1em"
          fill={p.inkMuted}
        >
          INTERFACE EXTERNA
        </text>
      </g>
      </g>
    </svg>
  );
};
