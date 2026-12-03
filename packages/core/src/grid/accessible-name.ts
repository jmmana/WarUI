import { isDevelopment } from '../listbox/dev.js';
import { GridConfigError } from './create-grid.js';

export type GridNameStrategy =
  | 'ariaLabelledBy'
  | 'ariaLabel'
  | 'caption'
  | 'none';

export interface GridNamingOptions {
  /** Space separated ids or an array. Takes precedence over ariaLabel. */
  readonly ariaLabelledBy?: string | readonly string[];
  readonly ariaLabel?: string;
  /** Ids of elements that describe the grid. */
  readonly ariaDescribedBy?: string | readonly string[];
  /** Literal caption text, written with textContent. */
  readonly caption?: string;
  /** When false the caption stays accessible but is visually hidden. Defaults to true. */
  readonly captionVisible?: boolean;
  /** Warn once when the grid has no name. Defaults to the development setting. */
  readonly devWarnings?: boolean;
  readonly onWarning?: (message: string) => void;
}

export interface GridNaming {
  /** Merges new options and re-applies them to the grid root. */
  update(patch: GridNamingOptions): void;
  /** Accessible name computed with the accname precedence. */
  getAccessibleName(): string;
  getStrategy(): GridNameStrategy;
  getCaptionElement(): HTMLElement | undefined;
  dispose(): void;
}

const hiddenCss =
  'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
let captionSequence = 0;

const toIds = (value: string | readonly string[] | undefined): string[] =>
  value === undefined
    ? []
    : (typeof value === 'string' ? value.split(/\s+/) : [...value]).filter(
        Boolean,
      );

/** Applies name, description and caption to a grid root element. */
export function createGridNaming(
  root: HTMLElement,
  options: GridNamingOptions = {},
): GridNaming {
  if (!root || typeof root.setAttribute !== 'function')
    throw new GridConfigError('root', 'expected an element');
  let opts: GridNamingOptions = { ...options };
  const check = (o: GridNamingOptions) => {
    if (o.ariaLabel !== undefined && typeof o.ariaLabel !== 'string')
      throw new GridConfigError('ariaLabel', 'expected a string');
    if (o.caption !== undefined && typeof o.caption !== 'string')
      throw new GridConfigError('caption', 'expected a string');
  };
  check(opts);
  const doc = root.ownerDocument;
  const captionId = `war-grid-caption-${++captionSequence}`;
  let captionEl: HTMLElement | undefined;
  let warned = false;
  let disposed = false;

  const find = (id: string): HTMLElement | null => {
    const rn = root.getRootNode() as Partial<Document>;
    const hit =
      typeof rn.getElementById === 'function' ? rn.getElementById(id) : null;
    return hit ?? doc.getElementById(id);
  };
  const resolve = () => {
    const labels = toIds(opts.ariaLabelledBy).flatMap((id) => {
      const el = find(id);
      return el ? [{ id, el }] : [];
    });
    const describedBy = toIds(opts.ariaDescribedBy).filter((id) => find(id));
    const label = opts.ariaLabel?.trim() ?? '';
    const caption = opts.caption?.trim() ?? '';
    if (labels.length)
      return {
        strategy: 'ariaLabelledBy' as GridNameStrategy,
        name: labels.map((l) => (l.el.textContent ?? '').trim()).join(' '),
        labelIds: labels.map((l) => l.id),
        describedBy,
      };
    if (label)
      return {
        strategy: 'ariaLabel' as GridNameStrategy,
        name: label,
        labelIds: [] as string[],
        describedBy,
      };
    if (caption)
      return {
        strategy: 'caption' as GridNameStrategy,
        name: caption,
        labelIds: [captionId],
        describedBy,
      };
    return {
      strategy: 'none' as GridNameStrategy,
      name: '',
      labelIds: [] as string[],
      describedBy,
    };
  };
  const setOrRemove = (name: string, ids: readonly string[]) => {
    if (ids.length) root.setAttribute(name, ids.join(' '));
    else root.removeAttribute(name);
  };
  const apply = () => {
    if (disposed) return;
    const caption = opts.caption?.trim() ?? '';
    if (caption) {
      if (!captionEl) {
        captionEl = doc.createElement('div');
        captionEl.id = captionId;
      }
      captionEl.textContent = opts.caption ?? '';
      captionEl.style.cssText =
        opts.captionVisible === false ? hiddenCss : '';
      if (root.parentNode && captionEl.parentNode !== root.parentNode)
        root.before(captionEl);
    } else if (captionEl) {
      captionEl.remove();
      captionEl = undefined;
    }
    const r = resolve();
    setOrRemove('aria-labelledby', r.labelIds);
    if (opts.ariaLabel?.trim()) root.setAttribute('aria-label', opts.ariaLabel);
    else root.removeAttribute('aria-label');
    setOrRemove('aria-describedby', r.describedBy);
    const warn = opts.devWarnings ?? isDevelopment();
    if (r.strategy === 'none' && warn && !warned) {
      warned = true;
      const message =
        'WarGrid: the grid has no accessible name. Set ariaLabel, ariaLabelledBy or caption.';
      if (opts.onWarning) opts.onWarning(message);
      else console.warn(message);
    }
  };
  apply();

  return {
    update(patch) {
      check(patch);
      opts = { ...opts, ...patch };
      apply();
    },
    getAccessibleName: () => resolve().name,
    getStrategy: () => resolve().strategy,
    getCaptionElement: () => captionEl,
    dispose() {
      if (disposed) return;
      captionEl?.remove();
      captionEl = undefined;
      for (const a of ['aria-labelledby', 'aria-label', 'aria-describedby'])
        root.removeAttribute(a);
      disposed = true;
    },
  };
}
