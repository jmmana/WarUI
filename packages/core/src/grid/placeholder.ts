export type PlaceholderStyle = 'skeleton' | 'text' | 'none';

export type RowLoadState = 'loading' | 'loaded' | 'error';

export interface PlaceholderContext {
  readonly index: number;
  readonly loadState: Exclude<RowLoadState, 'loaded'>;
}

/** Returns the text shown in a placeholder row. */
export type PlaceholderRenderer = (context: PlaceholderContext) => string;

export interface RemoteRowNode<TRow extends object> {
  readonly index: number;
  readonly loadState: RowLoadState;
  readonly data?: TRow;
}

export interface RowPlaceholder {
  readonly index: number;
  readonly loadState: Exclude<RowLoadState, 'loaded'>;
  readonly style: PlaceholderStyle;
  /** Visible text. Empty for skeleton and none unless a renderer supplies it. */
  readonly text: string;
  /** Text for assistive technology. */
  readonly label: string;
  readonly className: 'war-row--loading' | 'war-row--error';
  readonly selectable: false;
  readonly editable: false;
}

/** @internal */
export function buildPlaceholder(
  index: number,
  loadState: Exclude<RowLoadState, 'loaded'>,
  style: PlaceholderStyle,
  renderer: PlaceholderRenderer | undefined,
): RowPlaceholder {
  let text: string | undefined;
  if (renderer) {
    try {
      const result = renderer({ index, loadState });
      if (typeof result === 'string') text = result;
    } catch {
      text = undefined;
    }
  }
  text ??=
    loadState === 'error'
      ? 'Failed to load'
      : style === 'text'
        ? 'Loading…'
        : '';
  return {
    index,
    loadState,
    style,
    text,
    label: loadState === 'error' ? 'Error loading row' : 'Loading',
    className: loadState === 'error' ? 'war-row--error' : 'war-row--loading',
    selectable: false,
    editable: false,
  };
}
