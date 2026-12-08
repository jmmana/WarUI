/**
 * Typed events of `war-card` and `war-card-group` (CARD-A10-F08). Keep the
 * keys in step with the `@fires` lines of the components; a test compares them.
 */

export interface WarCardEventMap {
  'war-expand-change': CustomEvent<{ expanded: boolean }>;
  'war-activate': CustomEvent<{ source: 'pointer' | 'keyboard'; href: string }>;
  'war-double-activate': CustomEvent<{ source: 'pointer' | 'keyboard' }>;
  'war-select-change': CustomEvent<{ selected: boolean; name: string }>;
  'war-favourite-change': CustomEvent<{ favourited: boolean }>;
  'war-drag-start': CustomEvent<{ index: number }>;
  'war-drop': CustomEvent<{
    from: number;
    to: number;
    source: 'pointer' | 'keyboard';
  }>;
  'war-long-press': CustomEvent<{ x: number; y: number }>;
  'war-context-menu-change': CustomEvent<{ open: boolean }>;
  'war-context-action': CustomEvent<{ id: string }>;
  'war-action': CustomEvent<{
    id: string;
    parent: string;
    source: 'pointer' | 'keyboard' | 'shortcut' | 'menu';
    until: (task: Promise<unknown>) => void;
  }>;
  'war-action-toggle': CustomEvent<{ id: string; pressed: boolean }>;
  'war-action-confirm-change': CustomEvent<{ id: string; open: boolean }>;
  'war-action-menu-change': CustomEvent<{ open: boolean; owner: string }>;
  'war-action-result-change': CustomEvent<{
    status: 'success' | 'error' | 'none';
  }>;
  'war-validation-change': CustomEvent<{ valid: boolean; messages: string[] }>;
  'war-hydrate': CustomEvent<{ expanded: boolean; mismatch: boolean }>;
  'war-media-load': CustomEvent<{ src: string }>;
  'war-media-error': CustomEvent<{ src: string }>;
  'war-autoplay-blocked': CustomEvent<{ reason: 'blocked' | 'reduced-motion' }>;
  'war-size-change': CustomEvent<{ width: number; height: number }>;
  'war-content-state-change': CustomEvent<{ state: 'ready' | 'deferred' }>;
  'war-content-error': CustomEvent<{
    source: 'render' | 'content' | 'media' | 'animation';
    message: string;
    count: number;
    recoverable: boolean;
  }>;
  'war-metrics-report': CustomEvent<{
    type: 'expand' | 'collapse';
    renderMs: number;
    animationMs: number;
    queuedMs: number;
    totalMs: number;
    contentHeight: number;
    animated: boolean;
    reducedMotion: boolean;
  }>;
}

export interface WarCardGroupEventMap {
  'war-group-expansion-change': CustomEvent<{
    id: string;
    expanded: boolean;
    expandedId: string;
    expandedIds: string[];
    controlled: boolean;
  }>;
  'war-group-selection-change': CustomEvent<{
    selected: string[];
    mode: 'none' | 'single' | 'multiple';
  }>;
  'war-group-filter': CustomEvent<{
    filter: string;
    visible: number;
    total: number;
  }>;
  'war-group-sort': CustomEvent<{
    sortBy: string;
    direction: 'asc' | 'desc';
    order: string[];
  }>;
  'war-group-layout': CustomEvent<{
    reason: string;
    total: number;
    visible: number;
  }>;
  'war-group-stagger': CustomEvent<{
    phase: 'enter' | 'exit';
    count: number;
    delays: number[];
    skipped: string;
  }>;
  'war-group-move': CustomEvent<{
    id: string;
    via: 'pointer' | 'keyboard' | 'api';
    index: number;
    source: { id: string; label: string };
    target: { id: string; label: string };
  }>;
  'war-group-persist': CustomEvent<{
    action: 'save' | 'restore' | 'clear' | 'error';
    key: string;
  }>;
}

/** The `detail` of one event of a card or group, for example `WarCardEventDetail<'war-drop'>`. */
export type WarCardEventDetail<
  K extends keyof WarCardEventMap | keyof WarCardGroupEventMap,
> =
  (WarCardEventMap & WarCardGroupEventMap)[K] extends CustomEvent<infer D>
    ? D
    : never;
