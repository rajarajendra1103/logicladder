import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { LessonDefinition, StepDefinition } from '../data/types';
import type { PanZoomState } from '../state/useLessonStore';
import { EngineVisualizer } from './diagrams/EngineVisualizer';
import { MockBrowser } from './MockBrowser';

interface CanvasStageProps {
  lesson: LessonDefinition;
  step: StepDefinition;
  replayNonce: number;
  panZoom: PanZoomState;
  setPanZoom: React.Dispatch<React.SetStateAction<PanZoomState>>;
  zoomBy: (delta: number) => void;
  resetView: () => void;
  autoplay: boolean;
  onToggleAutoplay: () => void;
  onReplay: () => void;
  onOpenDrawer: () => void;
  activeProvenanceId: string | null;
  pinnedProvenanceId: string | null;
  onHoverProvenance: (id: string | null) => void;
  onTogglePinProvenance: (id: string | null) => void;
  isHiddenOnMobile: boolean;
}

export function CanvasStage({
  lesson,
  step,
  replayNonce,
  panZoom,
  setPanZoom,
  zoomBy,
  resetView,
  autoplay,
  onToggleAutoplay,
  onReplay,
  onOpenDrawer,
  activeProvenanceId,
  pinnedProvenanceId,
  onHoverProvenance,
  onTogglePinProvenance,
  isHiddenOnMobile,
}: CanvasStageProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const [fitScale, setFitScale] = useState(1);
  const [flowPhase, setFlowPhase] = useState<'source' | 'engine' | 'browser' | 'done'>('done');
  const [liveStyleOverride, setLiveStyleOverride] = useState<Record<string, string | number> | null>(
    null
  );

  const totalSourceNodes = step.sourceCards.reduce((sum, c) => sum + c.nodes.length, 0);

  useEffect(() => {
    setLiveStyleOverride(null);

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setFlowPhase('done');
      return;
    }

    const sourceMs = Math.min(Math.max(totalSourceNodes * 140 + 160, 300), 920);
    setFlowPhase('source');
    const t1 = window.setTimeout(() => setFlowPhase('engine'), sourceMs);
    const t2 = window.setTimeout(() => setFlowPhase('browser'), sourceMs + 320);
    const t3 = window.setTimeout(() => setFlowPhase('done'), sourceMs + 680);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [step.id, replayNonce, totalSourceNodes]);

  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origTx: number; origTy: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origTx: 0,
    origTy: 0,
  });
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const computeFit = () => {
      if (window.innerWidth <= 767) {
        setFitScale(1);
        return;
      }
      const viewportEl = viewportRef.current;
      const worldEl = worldRef.current;
      if (!viewportEl || !worldEl) return;
      const vw = Math.max(viewportEl.clientWidth - 40, 200);
      const vh = Math.max(viewportEl.clientHeight - 108, 200);
      const ww = worldEl.scrollWidth;
      const wh = worldEl.scrollHeight;
      if (ww <= 0 || wh <= 0) return;
      const next = Math.min(1, vw / ww, vh / wh);
      setFitScale(Number(Math.max(0.45, next).toFixed(3)));
    };

    computeFit();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', computeFit);
      return () => window.removeEventListener('resize', computeFit);
    }

    const observer = new ResizeObserver(computeFit);
    if (viewportRef.current) observer.observe(viewportRef.current);
    if (worldRef.current) observer.observe(worldRef.current);
    return () => observer.disconnect();
  }, [step.id, replayNonce]);

  const effectiveScale = Number((fitScale * panZoom.scale).toFixed(3));

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    // Do not pan when clicking interactive nodes or buttons
    const target = e.target as HTMLElement;
    if (target.closest('button, input, [data-interactive="true"]')) return;
    if (window.innerWidth <= 767) return;

    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origTx: panZoom.tx,
      origTy: panZoom.ty,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPanZoom((prev) => ({
      ...prev,
      tx: dragRef.current.origTx + dx,
      ty: dragRef.current.origTy + dy,
    }));
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: globalThis.WheelEvent) => {
      if (window.innerWidth <= 767) return;
      if (e.ctrlKey || Math.abs(e.deltaY) > 0) {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.08 : -0.08;
        zoomBy(delta);
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomBy]);

  return (
    <div className={`canvas drafting-grid ${isHiddenOnMobile ? 'is-mobile-hidden' : ''}`}>
      {/* Top-left floating Course Drawer trigger pill (Desktop & Tablet) */}
      <button
        type="button"
        className="course-pill desktop-only"
        onClick={onOpenDrawer}
        title="Open curriculum drawer ([)"
        aria-label="Open course curriculum drawer"
      >
        <span className="course-pill-icon" aria-hidden="true">
          ☰
        </span>
        <span className="course-pill-text">
          <strong>
            {lesson.chapterNumber} {lesson.chapterTitle}
          </strong>
          <span className="course-pill-sep">›</span>
          <span>{lesson.title}</span>
        </span>
        <kbd className="kbd-cap">[</kbd>
      </button>

      {/* Top-right Legend (color + distinct shape so color alone is never relied on) */}
      <div className="canvas-legend" aria-label="Diagram color and shape legend">
        {step.legend.map((item) => {
          const shapeMap: Record<string, string> = {
            a: '●',
            b: '◆',
            c: '■',
            ok: '✓',
            warn: '▲',
          };
          return (
            <span key={item.label} className="legend-item">
              <span className={`legend-swatch tone-${item.tone}`} aria-hidden="true">
                {shapeMap[item.tone] ?? '●'}
              </span>
              <span>{item.label}</span>
            </span>
          );
        })}
      </div>

      {/* Pinned provenance bar (especially helpful on mobile tap-to-inspect) */}
      {pinnedProvenanceId && (
        <div className="prov-pin-banner">
          <span>
            Inspecting: <code>{pinnedProvenanceId}</code>
          </span>
          <button
            type="button"
            className="prov-clear-btn"
            onClick={() => onTogglePinProvenance(null)}
          >
            Clear
          </button>
        </div>
      )}

      {/* Pan/Zoom Viewport */}
      <div
        ref={viewportRef}
        className={`viewport ${isDragging ? 'is-dragging' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onDoubleClick={resetView}
      >
        <div
          ref={worldRef}
          className="sc-world"
          data-flow={flowPhase}
          style={{
            transform: `translate(${panZoom.tx}px, ${panZoom.ty}px) scale(${effectiveScale})`,
          }}
        >
          {/* Zone 1: HTML & CSS Source */}
          <div
            className={`zone n--zone zone-source ${
              flowPhase === 'source' ? 'is-flow-active' : ''
            }`}
          >
            <div className="zone-label">SOURCE</div>
            <div className="zone-body source-cards-stack">
              {(() => {
                let globalLineIdx = 0;
                return step.sourceCards.map((card) => (
                  <div key={card.id} className={`entity-card tone-card-${card.tone}`}>
                    <div className={`entity-card-head tone-head-${card.tone}`}>
                      <span>{card.title}</span>
                    </div>
                    <div className="entity-card-rows">
                      {card.nodes.map((node) => {
                        const lineOrder = globalLineIdx;
                        globalLineIdx += 1;
                        const matches =
                          activeProvenanceId !== null && node.provenanceId === activeProvenanceId;
                        const dimmed =
                          activeProvenanceId !== null &&
                          node.provenanceId !== undefined &&
                          node.provenanceId !== activeProvenanceId;
                        return (
                          <div
                            key={`${step.id}-${replayNonce}-${node.id}`}
                            data-interactive="true"
                            className={`source-node source-line-typed state-${
                              node.state ?? 'idle'
                            } ${matches ? 'is-prov-match' : ''} ${dimmed ? 'is-prov-dim' : ''}`}
                            style={{
                              paddingLeft: `${10 + (node.indent ?? 0) * 14}px`,
                              animationDelay: `${lineOrder * 140}ms`,
                            }}
                            onMouseEnter={() =>
                              node.provenanceId ? onHoverProvenance(node.provenanceId) : undefined
                            }
                            onMouseLeave={() => onHoverProvenance(null)}
                            onClick={() =>
                              node.provenanceId
                                ? onTogglePinProvenance(node.provenanceId)
                                : undefined
                            }
                          >
                            <span className="source-node-label">{node.label}</span>
                            {node.sublabel && (
                              <span className="source-node-sub">{node.sublabel}</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ));
              })()}
            </div>
          </div>

          <div
            className={`zone-arrow zone-flow-arrow ${
              flowPhase === 'source' || flowPhase === 'engine' ? 'is-flow-active' : ''
            }`}
            aria-hidden="true"
          >
            <svg width="26" height="16" viewBox="0 0 26 16" fill="none">
              <path
                className="flow-arrow-path"
                d="M1 8H23M18 3L24 8L18 13"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Zone 2: Browser Engine (DOM / Box Model / Flexbox / Grid) */}
          <div
            className={`zone n--zone zone-engine ${
              flowPhase === 'engine' ? 'is-flow-active' : ''
            }`}
          >
            <div className="zone-label">BROWSER ENGINE</div>
            <div className="zone-body">
              <EngineVisualizer
                diagram={step.engine}
                activeProvenanceId={activeProvenanceId}
                onHoverProvenance={onHoverProvenance}
                onTogglePinProvenance={onTogglePinProvenance}
                onLiveStyleChange={setLiveStyleOverride}
              />
            </div>
          </div>

          <div
            className={`zone-arrow zone-flow-arrow ${
              flowPhase === 'engine' || flowPhase === 'browser' ? 'is-flow-active' : ''
            }`}
            aria-hidden="true"
          >
            <svg width="26" height="16" viewBox="0 0 26 16" fill="none">
              <path
                className="flow-arrow-path"
                d="M1 8H23M18 3L24 8L18 13"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Zone 3: Live Mock Browser Preview */}
          <div
            className={`zone n--zone zone-browser ${
              flowPhase === 'browser' ? 'is-flow-active' : ''
            }`}
          >
            <div className="zone-label">RENDERED UI</div>
            <div className="zone-body">
              <MockBrowser
                lessonId={lesson.id}
                stepId={step.id}
                preview={step.browser}
                gridOverlayData={step.engine.kind === 'grid' ? step.engine.grid : undefined}
                liveStyleOverride={liveStyleOverride}
                activeProvenanceId={activeProvenanceId}
                onHoverProvenance={onHoverProvenance}
                onTogglePinProvenance={onTogglePinProvenance}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom-left pan/zoom hint */}
      <div className="canvas-hint desktop-only">
        drag to pan · scroll to zoom · double-click to fit
      </div>

      {/* Bottom-right floating HUD */}
      <div className="hud" role="toolbar" aria-label="Canvas playback and zoom controls">
        <button
          type="button"
          className={`hud-btn ${autoplay ? 'is-active' : ''}`}
          onClick={onToggleAutoplay}
          title="Autoplay steps (P)"
          aria-label={autoplay ? 'Pause autoplay' : 'Autoplay steps'}
          aria-pressed={autoplay}
        >
          {autoplay ? '❚❚' : '▶'}
        </button>
        <button
          type="button"
          className="hud-btn"
          onClick={onReplay}
          title="Replay this step (R)"
          aria-label="Replay this step"
        >
          ↺
        </button>
        <span className="hud-divider desktop-only" />
        <button
          type="button"
          className="hud-btn desktop-only"
          onClick={() => zoomBy(-0.12)}
          title="Zoom out (-)"
          aria-label="Zoom out"
        >
          −
        </button>
        <button
          type="button"
          className="hud-btn desktop-only"
          onClick={resetView}
          title="Reset view (F)"
          aria-label="Reset view"
        >
          Fit
        </button>
        <button
          type="button"
          className="hud-btn desktop-only"
          onClick={() => zoomBy(0.12)}
          title="Zoom in (+)"
          aria-label="Zoom in"
        >
          +
        </button>
      </div>
    </div>
  );
}
