import { useEffect, useState } from 'react';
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
}: {
  box: BoxModelData;
  activeProvenanceId: string | null;
  onHoverProvenance: (id: string | null) => void;
  onTogglePinProvenance: (id: string | null) => void;
}) {
  const [liveSizing, setLiveSizing] = useState<'content-box' | 'border-box'>(box.boxSizing);

  useEffect(() => {
    setLiveSizing(box.boxSizing);
  }, [box.boxSizing, box.elementLabel, box.totalRenderedWidth]);

  const horizExtra = box.padding.left + box.padding.right + box.border.left + box.border.right;
  const renderedWidth =
    liveSizing === box.boxSizing
      ? box.totalRenderedWidth
      : liveSizing === 'border-box'
        ? box.content.width
        : box.content.width + horizExtra;
  const displayContentWidth =
    liveSizing === box.boxSizing
      ? box.content.width
      : liveSizing === 'border-box'
        ? Math.max(box.content.width - horizExtra, 40)
        : box.content.width + horizExtra;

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
        <span className="box-layer-label">margin · {box.margin.top}px</span>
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
            <span className="box-layer-label">padding · {box.padding.top}px</span>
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
            onClick={() => setLiveSizing(mode)}
          >
            {mode}
          </button>
        ))}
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
          Main axis: {isRow ? 'horizontal →' : 'vertical ↓'}
        </span>
        <span className="axis-tag axis-cross">
          Cross axis: {isRow ? 'vertical ↓' : 'horizontal →'}
        </span>
      </div>

      <div
        data-interactive="true"
        className={`flex-track-box ${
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
          return (
            <div
              key={item.id}
              data-interactive="true"
              className={`flex-viz-item ${item.highlight ? 'is-hl' : ''} ${
                matches ? 'is-prov-match' : ''
              } ${dimmed ? 'is-prov-dim' : ''}`}
              style={{
                flexGrow: item.grow ?? 0,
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
}: {
  gradient: GradientEngineData;
  activeProvenanceId: string | null;
  onHoverProvenance: (id: string | null) => void;
  onTogglePinProvenance: (id: string | null) => void;
}) {
  const [angle, setAngle] = useState(gradient.angle);
  const [stopPos, setStopPos] = useState(gradient.stops[0]?.position ?? 0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setAngle(gradient.angle);
    setStopPos(gradient.stops[0]?.position ?? 0);
  }, [gradient]);

  const stopList = gradient.stops
    .map((s, idx) => `${s.color} ${idx === 0 ? stopPos : s.position}%`)
    .join(', ');

  const cssValue =
    gradient.kind === 'linear'
      ? `linear-gradient(${angle}deg, ${stopList})`
      : gradient.kind === 'radial'
        ? `radial-gradient(circle, ${stopList})`
        : `conic-gradient(from ${angle}deg, ${stopList})`;

  const matches = activeProvenanceId !== null && gradient.provenanceId === activeProvenanceId;

  const copyCss = async () => {
    try {
      await navigator.clipboard?.writeText(`background: ${cssValue};`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(true);
    }
  };

  return (
    <div className="interactive-viz" data-interactive="true">
      <div
        className={`gradient-swatch-box ${matches ? 'is-prov-match' : ''}`}
        style={{ background: cssValue }}
        onMouseEnter={() =>
          gradient.provenanceId ? onHoverProvenance(gradient.provenanceId) : undefined
        }
        onMouseLeave={() => onHoverProvenance(null)}
        onClick={() =>
          gradient.provenanceId ? onTogglePinProvenance(gradient.provenanceId) : undefined
        }
      >
        <span className="swatch-label">{gradient.label}</span>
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
              onChange={(e) => setAngle(Number(e.target.value))}
              aria-label="Gradient angle"
            />
          </label>
        )}
        <label className="viz-slider-row">
          <span>Start stop ({stopPos}%)</span>
          <input
            id="grad-stop"
            name="gradStop"
            type="range"
            min={0}
            max={80}
            value={stopPos}
            onChange={(e) => setStopPos(Number(e.target.value))}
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
