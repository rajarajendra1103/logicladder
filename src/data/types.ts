export type ThemeMode = 'light' | 'dark';

export type WorkspaceTab = 'learn' | 'practice' | 'challenge';

export type StepBadgeKind = 'CONCEPT' | 'MARKUP' | 'LAYOUT' | 'CHANGE' | 'WATCH OUT';

export type RenderStage = 'Parse HTML' | 'Parse CSS' | 'Cascade' | 'Layout' | 'Paint';

export type EngineKind = 'dom' | 'box' | 'flex' | 'grid';

export type EntityTone = 'a' | 'b' | 'c';

export interface LegendItem {
  label: string;
  tone: EntityTone | 'ok' | 'warn';
}

export interface SourceNode {
  id: string;
  label: string;
  sublabel?: string;
  provenanceId?: string;
  state?: 'active' | 'idle' | 'warn' | 'added';
  indent?: number;
}

export interface SourceCard {
  id: string;
  title: string;
  tone: EntityTone;
  nodes: SourceNode[];
}

/* ---------- Zone 2: Browser Engine Visualizers ---------- */

export interface DomNodeData {
  id: string;
  tag: string;
  detail?: string;
  provenanceId?: string;
  highlight?: 'active' | 'warn' | 'dim';
  children?: DomNodeData[];
}

export interface BoxModelData {
  elementLabel: string;
  provenanceId?: string;
  boxSizing: 'content-box' | 'border-box';
  content: { width: number; height: number; label?: string };
  padding: { top: number; right: number; bottom: number; left: number };
  border: { top: number; right: number; bottom: number; left: number };
  margin: { top: number; right: number; bottom: number; left: number };
  activeLayer?: 'content' | 'padding' | 'border' | 'margin' | 'all';
  totalRenderedWidth: number;
  overflowWarning?: string;
}

export interface FlexItemData {
  id: string;
  label: string;
  provenanceId?: string;
  basis?: string;
  grow?: number;
  order?: number;
  alignSelf?: 'auto' | 'flex-start' | 'center' | 'flex-end' | 'stretch';
  highlight?: boolean;
}

export interface FlexEngineData {
  direction: 'row' | 'column';
  justifyContent: 'flex-start' | 'center' | 'space-between' | 'space-around';
  alignItems: 'stretch' | 'flex-start' | 'center' | 'flex-end';
  alignContent?: 'stretch' | 'flex-start' | 'center' | 'space-between';
  wrap: 'nowrap' | 'wrap';
  gap: number;
  containerLabel: string;
  provenanceId?: string;
  items: FlexItemData[];
  note?: string;
}

export interface GridCellData {
  id: string;
  label: string;
  provenanceId?: string;
  colStart: number;
  colSpan?: number;
  rowStart: number;
  rowSpan?: number;
  areaName?: string;
  highlight?: boolean;
}

export interface GridEngineData {
  columnsLabel: string[];
  rowsLabel: string[];
  gap: number;
  containerLabel: string;
  provenanceId?: string;
  showLineNumbers?: boolean;
  cells: GridCellData[];
  note?: string;
}

export interface GradientStopData {
  color: string;
  position: number;
}

export interface GradientEngineData {
  kind: 'linear' | 'radial' | 'conic';
  angle: number;
  stops: GradientStopData[];
  label: string;
  provenanceId?: string;
  note?: string;
}

export interface ShadowEngineData {
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
  inset?: boolean;
  label: string;
  provenanceId?: string;
  note?: string;
}

export type EngineDiagram =
  | { kind: 'dom'; metricPill?: string; root: DomNodeData; warning?: string }
  | { kind: 'box'; metricPill?: string; box: BoxModelData }
  | { kind: 'flex'; metricPill?: string; flex: FlexEngineData }
  | { kind: 'grid'; metricPill?: string; grid: GridEngineData }
  | { kind: 'gradient'; metricPill?: string; gradient: GradientEngineData }
  | { kind: 'shadow'; metricPill?: string; shadow: ShadowEngineData };

/* ---------- Zone 3: Mock Browser Preview ---------- */

export type PreviewWidget =
  | {
      kind: 'table';
      caption?: string;
      colClasses?: string[];
      headers?: Array<{ text: string; colSpan?: number; scope?: string }>;
      rows: Array<{
        cells: Array<{
          text: string;
          colSpan?: number;
          rowSpan?: number;
          isHeader?: boolean;
        }>;
      }>;
      footer?: string[];
    }
  | {
      kind: 'image';
      src: string;
      alt: string;
      caption?: string;
      imgStyle?: Record<string, string | number>;
      hotspots?: Array<{ label: string; leftPct: number; topPct: number }>;
    }
  | {
      kind: 'rich';
      html: string;
    }
  | {
      kind: 'list';
      listType: 'ul' | 'ol' | 'dl';
      items: Array<{ term?: string; text: string }>;
    }
  | {
      kind: 'media';
      mediaType: 'video' | 'audio' | 'embed';
      title: string;
      subtitle?: string;
    }
  | {
      kind: 'form';
      controls: Array<{
        controlType:
          | 'input'
          | 'select'
          | 'radio'
          | 'checkbox'
          | 'textarea'
          | 'fieldset'
          | 'progress'
          | 'meter'
          | 'output'
          | 'button';
        label?: string;
        value?: string;
        options?: string[];
        checked?: boolean;
        variant?: 'primary' | 'secondary';
      }>;
    }
  | {
      kind: 'details';
      summary: string;
      body: string;
      open?: boolean;
      dialogText?: string;
    }
  | {
      kind: 'graphics';
      showSvg?: boolean;
      showPicture?: boolean;
      showCanvas?: boolean;
      showIframe?: boolean;
    }
  | {
      kind: 'effect';
      effectType: 'spinner' | 'glass' | 'hexagon' | 'gradText' | 'flip3d' | 'maskFade';
      label?: string;
    }
  | {
      kind: 'webpage';
      brand: string;
      navLinks?: string[];
      heroTitle?: string;
      heroSubtitle?: string;
      mainTitle?: string;
      mainBody?: string;
      asideTitle?: string;
      asideBody?: string;
      footerText?: string;
      headerProv?: string;
      heroProv?: string;
      mainProv?: string;
      asideProv?: string;
      footerProv?: string;
    };

export interface PreviewNode {
  id: string;
  tag: string;
  text: string;
  subtext?: string;
  provenanceId?: string;
  tone?: EntityTone | 'neutral';
  style?: Record<string, string | number>;
  badge?: string;
  widget?: PreviewWidget;
  children?: PreviewNode[];
}

export interface BrowserPreview {
  url: string;
  statusText: string;
  statusTone: 'ok' | 'pending' | 'warn';
  containerStyle?: Record<string, string | number>;
  containerLabel?: string;
  containerProvenanceId?: string;
  nodes: PreviewNode[];
}

/* ---------- Right Sidebar: Inspector & Code ---------- */

export interface ComputedRow {
  property: string;
  value: string;
  origin: string;
  provenanceId?: string;
  state?: 'normal' | 'changed' | 'warn';
}

export interface CodeLine {
  no: number;
  lang: 'html' | 'css';
  text: string;
  highlight?: boolean;
  provenanceId?: string;
}

export interface StepDefinition {
  id: string;
  title: string;
  badge: StepBadgeKind;
  narrative: string[];
  legend: LegendItem[];
  sourceCards: SourceCard[];
  engine: EngineDiagram;
  browser: BrowserPreview;
  inspectorBadge: string;
  inspectorBadgeTone?: 'neutral' | 'ok' | 'warn';
  inspectorEmptyMessage?: string;
  computedRows: ComputedRow[];
  codeLines: CodeLine[];
  activeRenderStages: RenderStage[];
}

/* ---------- Practice, Cheatsheet & Challenge Tabs ---------- */

export interface PracticeConfig {
  instructions: string;
  exercises?: string[];
  starterHtml: string;
  starterCss: string;
  isFullDocument?: boolean;
}

export interface CheatsheetItem {
  syntax: string;
  meaning: string;
  example: string;
  kind: 'html' | 'css';
}

export type ChallengeCheck =
  | {
      id: string;
      label: string;
      type: 'doctype';
    }
  | {
      id: string;
      label: string;
      type: 'htmlText';
      pattern: string;
    }
  | {
      id: string;
      label: string;
      type: 'selector';
      selector: string;
      minCount?: number;
    }
  | {
      id: string;
      label: string;
      type: 'attribute';
      selector: string;
      attr: string;
      equals?: string;
      includes?: string;
    }
  | {
      id: string;
      label: string;
      type: 'textContains';
      selector: string;
      text: string;
    }
  | {
      id: string;
      label: string;
      type: 'cssText';
      pattern: string;
    }
  | {
      id: string;
      label: string;
      type: 'computed';
      selector: string;
      property: string;
      equals?: string;
      includes?: string;
      notEquals?: string;
      minNumericPx?: number;
      maxNumericPx?: number;
    }
  | {
      id: string;
      label: string;
      type: 'computedMatch';
      selectorA: string;
      propertyA: string;
      selectorB: string;
      propertyB: string;
    }
  | {
      id: string;
      label: string;
      type: 'comment';
    };

export interface ChallengeConfig {
  title: string;
  prompt: string;
  hint: string;
  isFullDocument?: boolean;
  starterHtml: string;
  starterCss: string;
  solutionHtml: string;
  solutionCss: string;
  checks: ChallengeCheck[];
}

export interface LessonDefinition {
  id: string;
  slug: string;
  chapterId: string;
  chapterNumber: string;
  chapterTitle: string;
  title: string;
  summary: string;
  keywords: string[];
  steps: StepDefinition[];
  practice: PracticeConfig;
  cheatsheet?: CheatsheetItem[];
  challenge: ChallengeConfig;
}

export interface ChapterDefinition {
  id: string;
  number: string;
  title: string;
  description: string;
  lessons: LessonDefinition[];
}
