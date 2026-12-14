import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { WarDataViewA11y } from './a11ynames.js';
import { isGrabbed } from './reorderkey.js';

type Key = string | number;

interface TargetHost extends HTMLElement {
  a11y?: WarDataViewA11y;
  density?: string;
  keyField: string;
  data: unknown;
  focusItem?(key: Key): boolean;
  readonly shadowRoot: ShadowRoot | null;
}

const installed = new WeakSet<object>();

/** Hit areas grow through padding and pseudo-elements, not the icon size. */
export const TARGET_CSS = `
button,[role='checkbox'],[role='button'],a[href],input,select{
  min-inline-size:var(--war-target-size,24px);min-block-size:var(--war-target-size,24px);
  position:relative;
}
button::after,[role='checkbox']::after,[role='button']::after{
  content:'';position:absolute;inset:calc((var(--war-target-size,24px) - 100%) / -2) 0;min-inline-size:100%;
}
`;

/** Pixel size for a density: comfortable 44, otherwise 24. */
export const targetSizeFor = (
  density: string | undefined,
  min?: number,
): number => Math.max(24, min ?? 0, density === 'comfortable' ? 44 : 24);

const nameOf = (host: TargetHost): Key[] =>
  Array.isArray(host.data)
    ? (host.data as Record<string, unknown>[]).map(
        (row) => row[host.keyField] as Key,
      )
    : [];

function install(host: TargetHost): void {
  if (installed.has(host)) return;
  installed.add(host);
  host.addEventListener('war-item-reorder', (event) => {
    const { key, toIndex } = (event as CustomEvent).detail as {
      key: Key;
      toIndex: number;
    };
    if (isGrabbed(host, key)) return;
    const total = nameOf(host).length;
    dataViewFeatures.announce?.(
      host as never,
      `Moved to position ${toIndex + 1} of ${total}`,
    );
    void host.focusItem?.(key);
  });
}

export function syncTarget(host: TargetHost): void {
  install(host);
  const root = host.shadowRoot;
  if (root && !root.querySelector('style[data-war-target]')) {
    const style = document.createElement('style');
    style.setAttribute('data-war-target', '');
    style.textContent = TARGET_CSS;
    root.append(style);
  }
  const size = targetSizeFor(host.density, host.a11y?.minTargetSize);
  host.style.setProperty('--war-target-size', `${size}px`);
}

registerDataViewFeatures({ syncTarget: syncTarget });
