import { useEffect, useRef, useState } from 'react';
import type {
  BoxModelData,
  DomNodeData,
  EngineDiagram,
  FlexEngineData,
  GradientEngineData,
  GridEngineData,
  ShadowEngineData,
} from '../../data/types';

interface EngineVisualizerProps {
  diagram: EngineDiagram;
  activeProvenanceId: string | null;
  onHoverProvenance: (id: string | null) => void;
  onTogglePinProvenance: (id: string | null) => void;
  onLiveStyleChange?: (style: Record<string, string | number> | null) => void;
}

function DomNodeBranch({
  node,
  activeProvenanceId,
  onHoverProvenance,
  onTogglePinProvenance,
}: {
  node: DomNodeData;
  activeProvenanceId: string | null;
  onHoverProvenance: (id: string | null) => void;
  onTogglePinProvenance: (id: string | null) => void;
}) {
  const matches = activeProvenanceId !== null && node.provenanceId === activeProvenanceId;
  const dimmed =
    activeProvenanceId !== null &&
    node.provenanceId !== undefined &&
    node.provenanceId !== activeProvenanceId;

  return (
    <div className="dom-branch">
      <div
        data-interactive="true"
        className={`dom-node state-${node.highlight ?? 'normal'} ${matches ? 'is-prov-match' : ''} ${
          dimmed ? 'is-prov-dim' : ''
        }`}
        onMouseEnter={() => (node.provenanceId ? onHoverProvenance(node.provenanceId) : undefined)}
        onMouseLeave={() => onHoverProvenance(null)}
        onClick={() => (node.provenanceId ? onTogglePinProvenance(node.provenanceId) : undefined)}
      >
        <span className="dom-tag">&lt;{node.tag}&gt;</span>
        {node.detail && <span className="dom-detail">{node.detail}</span>}
      </div>

      {node.children && node.children.length > 0 && (
        <div className="dom-children">
          {node.children.map((child) => (
            <DomNodeBranch
              key={child.id}
              node={child}
              activeProvenanceId={activeProvenanceId}
              onHoverProvenance={onHoverProvenance}
              onTogglePinProvenance={onTogglePinProvenance}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function BoxModelDiagram({
  box,
  activeProvenanceId,
  onHoverProvenance,
  onTogglePinProvenance,
  onLiveStyleChange,
}: {
  box: BoxModelData;
  activeProvenanceId: string | null;
  onHoverProvenance: (id: string | null) => void;
  onTogglePinProvenance: (id: string | null) => void;
  onLiveStyleChange?: (style: Record<string, string | number> | null) => void;
}) {
  const [liveSizing, setLiveSizing] = useState<'content-box' | 'border-box'>(box.boxSizing);
  const [livePadding, setLivePadding] = useState(box.padding.top);
  const [liveMargin, setLiveMargin] = useState(box.margin.top);

  useEffect(() => {
    setLiveSizing(box.boxSizing);
    setLivePadding(box.padding.top);
    setLiveMargin(box.margin.top);
  }, [box.boxSizing, box.elementLabel, box.totalRenderedWidth, box.padding.top, box.margin.top]);

  const startDrag = (
    layer: 'padding' | 'margin',
    initialVal: number,
    startEvent: React.PointerEvent<HTMLButtonElement>
  ) => {
    startEvent.stopPropagation();
    const startX = startEvent.clientX;
    const target = startEvent.currentTarget;
    if (typeof target.setPointerCapture === 'function') {
      target.setPointerCapture(startEvent.pointerId);
    }

    const onMove = (moveEvent: PointerEvent) => {
      const delta = Math.round((moveEvent.clientX - startX) / 3);
      const maxVal = layer === 'padding' ? 44 : 36;
      const next = Math.min(Math.max(initialVal + delta, 0), maxVal);
      if (layer === 'padding') {
        setLivePadding(next);
        onLiveStyleChange?.({ padding: `${next}px`, margin: `${liveMargin}px` });
      } else {
        setLiveMargin(next);
        onLiveStyleChange?.({ padding: `${livePadding}px`, margin: `${next}px` });
      }
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const adjustLayer = (layer: 'padding' | 'margin', nextVal: number) => {
    if (layer === 'padding') {
      setLivePadding(nextVal);
      onLiveStyleChange?.({ padding: `${nextVal}px`, margin: `${liveMargin}px` });
    } else {
      setLiveMargin(nextVal);
      onLiveStyleChange?.({ padding: `${livePadding}px`, margin: `${nextVal}px` });
    }
  };

  const horizExtra = livePadding * 2 + box.border.left + box.border.right;
  const renderedWidth =
    liveSizing === 'content-box' ? box.content.width + horizExtra : box.content.width;
  const displayContentWidth =
    liveSizing === 'content-box'
      ? box.content.width
      : Math.max(box.content.width - horizExtra, 40);

  const isLayerActive = (layer: 'margin' | 'border' | 'padding' | 'content') =>
    box.activeLayer === 'all' || box.activeLayer === layer;

  const hoverProps = (id?: string) => ({
    'data-interactive': 'true',
    onMouseEnter: () => (id ? onHoverProvenance(id) : undefined),
    onMouseLeave: () => onHoverProvenance(null),
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      if (id) onTogglePinProvenance(id);
    },
  });

  const matchClass = (id?: string) => {
    if (!activeProvenanceId || !id) return '';
    return activeProvenanceId === id ? 'is-prov-match' : 'is-prov-dim';
  };

  return (
    <div className="box-viz">
      <div className="box-viz-meta">
        <span className="box-sizing-pill">{liveSizing}</span>
        <span className={`box-total-pill ${box.overflowWarning ? 'is-warn' : ''}`}>
          rendered width: {renderedWidth}px
        </span>
      </div>

      <div
        className={`box-layer box-margin ${isLayerActive('margin') ? 'is-lit' : ''} ${matchClass(
          'margin'
        )}`}
        {...hoverProps('margin')}
      >
        <div className="box-layer-head">
          <span className="box-layer-label">margin · {liveMargin}px</span>
          <button
            type="button"
            className="box-drag-handle"
            data-interactive="true"
            title="Drag horizontally to resize margin"
            aria-label="Drag to resize margin"
            onPointerDown={(e) => startDrag('margin', liveMargin, e)}
          >
            ⋮
          </button>
        </div>
        <div
          className={`box-layer box-border ${isLayerActive('border') ? 'is-lit' : ''} ${matchClass(
            'border'
          )}`}
          {...hoverProps('border')}
        >
          <span className="box-layer-label">border · {box.border.top}px</span>
          <div
            className={`box-layer box-padding ${isLayerActive('padding') ? 'is-lit' : ''} ${matchClass(
              'padding'
            )}`}
            {...hoverProps('padding')}
          >
            <div className="box-layer-head">
              <span className="box-layer-label">padding · {livePadding}px</span>
              <button
                type="button"
                className="box-drag-handle"
                data-interactive="true"
                title="Drag horizontally to resize padding"
                aria-label="Drag to resize padding"
                onPointerDown={(e) => startDrag('padding', livePadding, e)}
              >
                ⋮
              </button>
            </div>
            <div
              className={`box-layer box-content ${isLayerActive('content') ? 'is-lit' : ''} ${matchClass(
                box.provenanceId ?? 'content'
              )}`}
              {...hoverProps(box.provenanceId ?? 'content')}
            >
              <span className="box-content-title">{box.elementLabel}</span>
              <span className="box-content-dims">
                {displayContentWidth} × {box.content.height}px
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="viz-mini-controls" data-interactive="true" onClick={(e) => e.stopPropagation()}>
        <span className="viz-mini-label">Try:</span>
        {(['content-box', 'border-box'] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            className={`viz-mini-btn ${liveSizing === mode ? 'is-active' : ''}`}
            onClick={() => {
              setLiveSizing(mode);
              onLiveStyleChange?.({ boxSizing: mode, padding: `${livePadding}px`, margin: `${liveMargin}px` });
            }}
          >
            {mode}
          </button>
        ))}
        <button
          type="button"
          className="viz-mini-btn"
          aria-label="Increase padding"
          onClick={() => adjustLayer('padding', Math.min(livePadding + 4, 44))}
        >
          pad+4
        </button>
        <button
          type="button"
          className="viz-mini-btn"
          aria-label="Decrease padding"
          onClick={() => adjustLayer('padding', Math.max(livePadding - 4, 0))}
        >
          pad-4
        </button>
      </div>

      <div className="viz-css-copy">
        <code>
          padding: {livePadding}px; margin: {liveMargin}px; box-sizing: {liveSizing};
        </code>
      </div>

      {box.overflowWarning && liveSizing === box.boxSizing && (
        <div className="engine-warning-box">{box.overflowWarning}</div>
      )}
    </div>
  );
}

function FlexDiagram({
  flex,
  activeProvenanceId,
  onHoverProvenance,
  onTogglePinProvenance,
}: {
  flex: FlexEngineData;
  activeProvenanceId: string | null;
  onHoverProvenance: (id: string | null) => void;
  onTogglePinProvenance: (id: string | null) => void;
}) {
  const [liveDir, setLiveDir] = useState<FlexEngineData['direction']>(flex.direction);
  const [liveJustify, setLiveJustify] = useState<FlexEngineData['justifyContent']>(flex.justifyContent);
  const [liveAlign, setLiveAlign] = useState<FlexEngineData['alignItems']>(flex.alignItems);

  useEffect(() => {
    setLiveDir(flex.direction);
    setLiveJustify(flex.justifyContent);
    setLiveAlign(flex.alignItems);
  }, [flex.direction, flex.justifyContent, flex.alignItems, flex.containerLabel]);

  const isRow = liveDir === 'row';
  return (
    <div className="flex-viz">
      <div className="axis-legend">
        <span className="axis-tag axis-main">
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            className={`axis-arrow-svg ${isRow ? '' : 'is-rotated'}`}
            aria-hidden="true"
          >
            <path d="M2 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Main: {isRow ? 'row →' : 'column ↓'}
        </span>
        <span className="axis-tag axis-cross">
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            className={`axis-arrow-svg ${isRow ? 'is-rotated' : ''}`}
            aria-hidden="true"
          >
            <path d="M2 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Cross: {isRow ? 'down ↓' : 'across →'}
        </span>
      </div>

      <div
        data-interactive="true"
        className={`flex-track-box has-hatched-space ${
          activeProvenanceId && flex.provenanceId === activeProvenanceId ? 'is-prov-match' : ''
        }`}
        style={{
          flexDirection: liveDir,
          justifyContent: liveJustify,
          alignItems: liveAlign,
          alignContent: flex.alignContent,
          flexWrap: flex.wrap,
          gap: `${flex.gap}px`,
        }}
        onMouseEnter={() => (flex.provenanceId ? onHoverProvenance(flex.provenanceId) : undefined)}
        onMouseLeave={() => onHoverProvenance(null)}
        onClick={() => (flex.provenanceId ? onTogglePinProvenance(flex.provenanceId) : undefined)}
      >
        {flex.items.map((item) => {
          const matches = activeProvenanceId !== null && item.provenanceId === activeProvenanceId;
          const dimmed =
            activeProvenanceId !== null &&
            item.provenanceId !== undefined &&
            item.provenanceId !== activeProvenanceId;
          const growVal = item.grow ?? 0;
          return (
            <div
              key={item.id}
              data-interactive="true"
              className={`flex-viz-item ${item.highlight ? 'is-hl' : ''} ${
                matches ? 'is-prov-match' : ''
              } ${dimmed ? 'is-prov-dim' : ''}`}
              style={{
                flexGrow: growVal,
                flexBasis: item.basis ?? 'auto',
                order: item.order ?? 0,
                alignSelf: item.alignSelf,
              }}
              onMouseEnter={(e) => {
                e.stopPropagation();
                if (item.provenanceId) onHoverProvenance(item.provenanceId);
              }}
              onMouseLeave={() => onHoverProvenance(null)}
              onClick={(e) => {
                e.stopPropagation();
                if (item.provenanceId) onTogglePinProvenance(item.provenanceId);
              }}
            >
              <span>{item.label}</span>
              <span className="flex-item-bars" aria-hidden="true">
                <span className={`flex-bar-chip ${growVal > 0 ? 'is-grow' : ''}`} title="flex-grow">
                  G:{growVal}
                </span>
                <span className="flex-bar-chip" title="flex-shrink">
                  S:{item.basis && growVal === 0 ? 0 : 1}
                </span>
                {item.basis && (
                  <span className="flex-bar-chip is-basis" title="flex-basis">
                    B:{item.basis}
                  </span>
                )}
              </span>
            </div>
          );
        })}
      </div>

      <div className="viz-mini-controls" data-interactive="true" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="viz-mini-btn"
          onClick={() => setLiveDir((d) => (d === 'row' ? 'column' : 'row'))}
        >
          dir: {liveDir}
        </button>
        <button
          type="button"
          className="viz-mini-btn"
          onClick={() =>
            setLiveJustify((j) =>
              j === 'flex-start'
                ? 'center'
                : j === 'center'
                  ? 'space-between'
                  : 'flex-start'
            )
          }
        >
          justify: {liveJustify}
        </button>
        <button
          type="button"
          className="viz-mini-btn"
          onClick={() =>
            setLiveAlign((a) =>
              a === 'stretch' ? 'center' : a === 'center' ? 'flex-end' : 'stretch'
            )
          }
        >
          align: {liveAlign}
        </button>
      </div>

      {flex.note && <div className="engine-note">{flex.note}</div>}
    </div>
  );
}

function GridDiagram({
  grid,
  activeProvenanceId,
  onHoverProvenance,
  onTogglePinProvenance,
}: {
  grid: GridEngineData;
  activeProvenanceId: string | null;
  onHoverProvenance: (id: string | null) => void;
  onTogglePinProvenance: (id: string | null) => void;
}) {
  const colLines = Array.from({ length: grid.columnsLabel.length + 1 }, (_, i) => i + 1);
  const rowLines = Array.from({ length: grid.rowsLabel.length + 1 }, (_, i) => i + 1);

  return (
    <div className="grid-viz">
      <div className="grid-tracks-bar">
        {grid.columnsLabel.map((col, idx) => (
          <span key={`${col}-${idx}`} className="track-pill">
            col {idx + 1}: {col}
          </span>
        ))}
      </div>

      {grid.showLineNumbers !== false && (
        <div className="grid-lines-ruler" aria-label="Column grid line numbers">
          {colLines.map((lineNo) => (
            <span key={`cl-${lineNo}`} className="grid-line-badge">
              line {lineNo}
            </span>
          ))}
        </div>
      )}

      <div className="grid-numbered-wrap">
        {grid.showLineNumbers !== false && (
          <div className="grid-row-ruler" aria-label="Row grid line numbers">
            {rowLines.map((lineNo) => (
              <span key={`rl-${lineNo}`} className="grid-line-badge">
                r{lineNo}
              </span>
            ))}
          </div>
        )}

        <div
          className="grid-track-box"
          style={{
            gridTemplateColumns: grid.columnsLabel.join(' '),
            gap: `${grid.gap}px`,
          }}
        >
          {grid.cells.map((cell) => {
            const matches = activeProvenanceId !== null && cell.provenanceId === activeProvenanceId;
            const dimmed =
              activeProvenanceId !== null &&
              cell.provenanceId !== undefined &&
              cell.provenanceId !== activeProvenanceId;
            return (
              <div
                key={cell.id}
                data-interactive="true"
                className={`grid-viz-cell ${cell.highlight ? 'is-hl' : ''} ${
                  matches ? 'is-prov-match' : ''
                } ${dimmed ? 'is-prov-dim' : ''}`}
                style={{
                  gridColumn: `${cell.colStart} / span ${cell.colSpan ?? 1}`,
                  gridRow: `${cell.rowStart} / span ${cell.rowSpan ?? 1}`,
                }}
                onMouseEnter={() =>
                  cell.provenanceId ? onHoverProvenance(cell.provenanceId) : undefined
                }
                onMouseLeave={() => onHoverProvenance(null)}
                onClick={() =>
                  cell.provenanceId ? onTogglePinProvenance(cell.provenanceId) : undefined
                }
              >
                <span className="grid-cell-coords">
                  col {cell.colStart} / {cell.colStart + (cell.colSpan ?? 1)} · row {cell.rowStart} /{' '}
                  {cell.rowStart + (cell.rowSpan ?? 1)}
                  {cell.areaName ? ` · "${cell.areaName}"` : ''}
                </span>
                <span className="grid-cell-label">{cell.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {grid.note && <div className="engine-note">{grid.note}</div>}
    </div>
  );
}

function GradientDiagram({
  gradient,
  activeProvenanceId,
  onHoverProvenance,
  onTogglePinProvenance,
  onLiveStyleChange,
}: {
  gradient: GradientEngineData;
  activeProvenanceId: string | null;
  onHoverProvenance: (id: string | null) => void;
  onTogglePinProvenance: (id: string | null) => void;
  onLiveStyleChange?: (style: Record<string, string | number> | null) => void;
}) {
  const [angle, setAngle] = useState(gradient.angle);
  const [stops, setStops] = useState(gradient.stops.map((s) => ({ ...s })));
  const [copied, setCopied] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAngle(gradient.angle);
    setStops(gradient.stops.map((s) => ({ ...s })));
  }, [gradient]);

  const stopList = stops.map((s) => `${s.color} ${s.position}%`).join(', ');
  const horizontalPreview = `linear-gradient(90deg, ${stopList})`;

  const cssValue =
    gradient.kind === 'linear'
      ? `linear-gradient(${angle}deg, ${stopList})`
      : gradient.kind === 'radial'
        ? `radial-gradient(circle, ${stopList})`
        : `conic-gradient(from ${angle}deg, ${stopList})`;

  const emitGradientUpdate = (nextAngle: number, nextStops: typeof stops) => {
    const nextList = nextStops.map((s) => `${s.color} ${s.position}%`).join(', ');
    const nextCss =
      gradient.kind === 'linear'
        ? `linear-gradient(${nextAngle}deg, ${nextList})`
        : gradient.kind === 'radial'
          ? `radial-gradient(circle, ${nextList})`
          : `conic-gradient(from ${nextAngle}deg, ${nextList})`;
    onLiveStyleChange?.({ background: nextCss, color: '#ffffff' });
  };

  const dragStop = (idx: number, e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const rail = railRef.current;
    if (!rail) return;
    const rect = rail.getBoundingClientRect();
    const target = e.currentTarget;
    if (typeof target.setPointerCapture === 'function') {
      target.setPointerCapture(e.pointerId);
    }

    const onMove = (moveEvent: PointerEvent) => {
      const ratio = (moveEvent.clientX - rect.left) / Math.max(rect.width, 1);
      const pct = Math.min(Math.max(Math.round(ratio * 100), 0), 100);
      setStops((prev) => {
        const next = prev.map((st, i) => (i === idx ? { ...st, position: pct } : st));
        emitGradientUpdate(angle, next);
        return next;
      });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const matches = activeProvenanceId !== null && gradient.provenanceId === activeProvenanceId;
  const stopShapes = ['●', '◆', '■', '▲'];

  const copyCss = async () => {
    try {
      await navigator.clipboard?.writeText(`background: ${cssValue};`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(true);
    }
  };

  // Convert CSS angle (0deg = up) to SVG rotation (0 = up)
  const rad = ((angle - 90) * Math.PI) / 180;
  const lineX2 = 44 + Math.cos(rad) * 28;
  const lineY2 = 44 + Math.sin(rad) * 28;

  return (
    <div className="interactive-viz" data-interactive="true">
      {/* Geometry Diagram: Angle vector line + stop positions (not a duplicate preview box) */}
      <div
        className={`grad-geometry-panel ${matches ? 'is-prov-match' : ''}`}
        onMouseEnter={() =>
          gradient.provenanceId ? onHoverProvenance(gradient.provenanceId) : undefined
        }
        onMouseLeave={() => onHoverProvenance(null)}
        onClick={() =>
          gradient.provenanceId ? onTogglePinProvenance(gradient.provenanceId) : undefined
        }
      >
        <div className="grad-compass-wrap">
          <svg width="88" height="88" viewBox="0 0 88 88" className="grad-compass-svg" aria-hidden="true">
            <circle cx="44" cy="44" r="34" fill="none" stroke="var(--line-2)" strokeWidth="1.5" strokeDasharray="3 3" />
            <circle cx="44" cy="44" r="3" fill="var(--accent)" />
            {gradient.kind === 'radial' ? (
              <>
                <circle cx="44" cy="44" r="14" fill="none" stroke="#e8714f" strokeWidth="2" />
                <circle cx="44" cy="44" r="25" fill="none" stroke="#2e9387" strokeWidth="1.5" strokeDasharray="4 3" />
              </>
            ) : (
              <>
                <line x1="44" y1="44" x2={lineX2} y2={lineY2} stroke="#e8714f" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx={lineX2} cy={lineY2} r="4.5" fill="#e8714f" />
              </>
            )}
          </svg>
          <span className="grad-compass-caption">
            {gradient.kind === 'radial' ? 'Center → Edge' : `Angle: ${angle}deg`}
          </span>
        </div>

        <div className="grad-rail-wrap">
          <div className="grad-rail-title">Drag color stops along gradient bar:</div>
          <div
            ref={railRef}
            className="grad-stop-rail"
            style={{ background: horizontalPreview }}
          >
            {stops.map((s, idx) => (
              <button
                key={idx}
                type="button"
                className="grad-stop-thumb"
                style={{ left: `${s.position}%`, backgroundColor: s.color }}
                aria-label={`Drag stop ${idx + 1} (${s.position}%)`}
                title={`Stop ${idx + 1}: ${s.position}% — drag left/right`}
                onPointerDown={(e) => dragStop(idx, e)}
              >
                <span className="grad-stop-shape">{stopShapes[idx % stopShapes.length]}</span>
              </button>
            ))}
          </div>
          <div className="grad-stop-legend">
            {stops.map((s, idx) => (
              <span key={idx} className="grad-stop-tag">
                <span aria-hidden="true">{stopShapes[idx % stopShapes.length]}</span>{' '}
                {idx === 0 ? 'Start' : idx === stops.length - 1 ? 'End' : `Mid`}: {s.position}%
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="viz-sliders">
        {gradient.kind !== 'radial' && (
          <label className="viz-slider-row">
            <span>Angle ({angle}deg)</span>
            <input
              id="grad-angle"
              name="gradAngle"
              type="range"
              min={0}
              max={360}
              value={angle}
              onChange={(e) => {
                const nextAngle = Number(e.target.value);
                setAngle(nextAngle);
                emitGradientUpdate(nextAngle, stops);
              }}
              aria-label="Gradient angle"
            />
          </label>
        )}
        <label className="viz-slider-row">
          <span>Start stop ({stops[0]?.position ?? 0}%)</span>
          <input
            id="grad-stop"
            name="gradStop"
            type="range"
            min={0}
            max={90}
            value={stops[0]?.position ?? 0}
            onChange={(e) => {
              const pos = Number(e.target.value);
              const next = stops.map((s, i) => (i === 0 ? { ...s, position: pos } : s));
              setStops(next);
              emitGradientUpdate(angle, next);
            }}
            aria-label="Gradient start stop"
          />
        </label>
      </div>

      <div className="viz-css-copy">
        <code>{cssValue}</code>
        <button type="button" className="btn-secondary cheat-copy-btn" onClick={copyCss}>
          {copied ? 'Copied ✓' : 'Copy'}
        </button>
      </div>

      {gradient.note && <div className="engine-note">{gradient.note}</div>}
    </div>
  );
}

function ShadowDiagram({
  shadow,
  activeProvenanceId,
  onHoverProvenance,
  onTogglePinProvenance,
}: {
  shadow: ShadowEngineData;
  activeProvenanceId: string | null;
  onHoverProvenance: (id: string | null) => void;
  onTogglePinProvenance: (id: string | null) => void;
}) {
  const [x, setX] = useState(shadow.x);
  const [y, setY] = useState(shadow.y);
  const [blur, setBlur] = useState(shadow.blur);
  const [spread, setSpread] = useState(shadow.spread);
  const [inset, setInset] = useState(Boolean(shadow.inset));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setX(shadow.x);
    setY(shadow.y);
    setBlur(shadow.blur);
    setSpread(shadow.spread);
    setInset(Boolean(shadow.inset));
  }, [shadow]);

  const cssValue = `${inset ? 'inset ' : ''}${x}px ${y}px ${blur}px ${spread}px ${shadow.color}`;
  const matches = activeProvenanceId !== null && shadow.provenanceId === activeProvenanceId;

  const copyCss = async () => {
    try {
      await navigator.clipboard?.writeText(`box-shadow: ${cssValue};`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(true);
    }
  };

  return (
    <div className="interactive-viz" data-interactive="true">
      <div className="shadow-stage-preview">
        <div
          className={`shadow-demo-card ${matches ? 'is-prov-match' : ''}`}
          style={{ boxShadow: cssValue }}
          onMouseEnter={() =>
            shadow.provenanceId ? onHoverProvenance(shadow.provenanceId) : undefined
          }
          onMouseLeave={() => onHoverProvenance(null)}
          onClick={() =>
            shadow.provenanceId ? onTogglePinProvenance(shadow.provenanceId) : undefined
          }
        >
          {shadow.label}
        </div>
      </div>

      <div className="viz-sliders">
        <label className="viz-slider-row">
          <span>X ({x}px)</span>
          <input id="sh-x" name="shadowX" type="range" min={-24} max={24} value={x} onChange={(e) => setX(Number(e.target.value))} aria-label="Shadow X offset" />
        </label>
        <label className="viz-slider-row">
          <span>Y ({y}px)</span>
          <input id="sh-y" name="shadowY" type="range" min={-24} max={24} value={y} onChange={(e) => setY(Number(e.target.value))} aria-label="Shadow Y offset" />
        </label>
        <label className="viz-slider-row">
          <span>Blur ({blur}px)</span>
          <input id="sh-blur" name="shadowBlur" type="range" min={0} max={40} value={blur} onChange={(e) => setBlur(Number(e.target.value))} aria-label="Shadow blur" />
        </label>
        <label className="viz-slider-row">
          <span>Spread ({spread}px)</span>
          <input id="sh-spread" name="shadowSpread" type="range" min={-12} max={20} value={spread} onChange={(e) => setSpread(Number(e.target.value))} aria-label="Shadow spread" />
        </label>
        <label className="viz-check-row">
          <input id="sh-inset" name="shadowInset" type="checkbox" checked={inset} onChange={(e) => setInset(e.target.checked)} />
          <span>inset</span>
        </label>
      </div>

      <div className="viz-css-copy">
        <code>box-shadow: {cssValue};</code>
        <button type="button" className="btn-secondary cheat-copy-btn" onClick={copyCss}>
          {copied ? 'Copied ✓' : 'Copy'}
        </button>
      </div>

      {shadow.note && <div className="engine-note">{shadow.note}</div>}
    </div>
  );
}

export function EngineVisualizer({
  diagram,
  activeProvenanceId,
  onHoverProvenance,
  onTogglePinProvenance,
  onLiveStyleChange,
}: EngineVisualizerProps) {
  return (
    <div className="engine-card">
      {diagram.metricPill && <div className="engine-metric-pill">{diagram.metricPill}</div>}

      {diagram.kind === 'dom' && (
        <div className="dom-tree-wrap">
          <DomNodeBranch
            node={diagram.root}
            activeProvenanceId={activeProvenanceId}
            onHoverProvenance={onHoverProvenance}
            onTogglePinProvenance={onTogglePinProvenance}
          />
          {diagram.warning && <div className="engine-warning-box">{diagram.warning}</div>}
        </div>
      )}

      {diagram.kind === 'box' && (
        <BoxModelDiagram
          box={diagram.box}
          activeProvenanceId={activeProvenanceId}
          onHoverProvenance={onHoverProvenance}
          onTogglePinProvenance={onTogglePinProvenance}
          onLiveStyleChange={onLiveStyleChange}
        />
      )}

      {diagram.kind === 'flex' && (
        <FlexDiagram
          flex={diagram.flex}
          activeProvenanceId={activeProvenanceId}
          onHoverProvenance={onHoverProvenance}
          onTogglePinProvenance={onTogglePinProvenance}
        />
      )}

      {diagram.kind === 'grid' && (
        <GridDiagram
          grid={diagram.grid}
          activeProvenanceId={activeProvenanceId}
          onHoverProvenance={onHoverProvenance}
          onTogglePinProvenance={onTogglePinProvenance}
        />
      )}

      {diagram.kind === 'gradient' && (
        <GradientDiagram
          gradient={diagram.gradient}
          activeProvenanceId={activeProvenanceId}
          onHoverProvenance={onHoverProvenance}
          onTogglePinProvenance={onTogglePinProvenance}
          onLiveStyleChange={onLiveStyleChange}
        />
      )}

      {diagram.kind === 'shadow' && (
        <ShadowDiagram
          shadow={diagram.shadow}
          activeProvenanceId={activeProvenanceId}
          onHoverProvenance={onHoverProvenance}
          onTogglePinProvenance={onTogglePinProvenance}
        />
      )}
    </div>
  );
}
