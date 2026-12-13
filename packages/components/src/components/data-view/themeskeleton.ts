import { html, nothing, type TemplateResult } from 'lit';
import { ref } from 'lit/directives/ref.js';
import { layerCss } from './themelayers.js';
import { registerDataViewFeatures } from './features.js';
import type { WarDataViewTheme } from './themetokens.js';

interface SkeletonHost extends HTMLElement {
  theme?: WarDataViewTheme;
  shownColumns(): { width?: string }[];
  readonly shadowRoot: ShadowRoot | null;
}

/** Skeleton bars use tokens; shimmer stops under reduced motion. */
export const SKELETON_CSS = `
[part='skeleton-row']{display:grid;gap:var(--war-dv-space-2,0.5rem);padding:var(--war-dv-density-padding,0.5rem 0.75rem);min-block-size:var(--war-dv-density-row-height,48px);align-items:center}
[part='skeleton-bar']{block-size:0.75em;border-radius:var(--war-dv-radius,var(--war-radius-sm));background:var(--war-dv-skeleton-bg,var(--war-color-surface-variant))}
:host([data-war-shimmer]) [part='skeleton-bar']{background-image:linear-gradient(90deg,transparent,var(--war-dv-skeleton-shimmer,var(--war-color-surface-subtle)),transparent);background-size:200% 100%;animation:war-dv-shimmer var(--war-dv-skeleton-duration,1.4s) linear infinite}
@keyframes war-dv-shimmer{from{background-position:200% 0}to{background-position:-200% 0}}
@media (prefers-reduced-motion: reduce){:host([data-war-shimmer]) [part='skeleton-bar']{animation:none}}
`;

/** Skeleton row renderer mirroring the column layout; undefined when not requested. */
export function defaultSkeleton(
  host: SkeletonHost,
): ((index: number) => TemplateResult | typeof nothing) | undefined {
  const appearance = host.theme?.loadingAppearance;
  if (!appearance || appearance === 'overlay') return undefined;
  const root = host.shadowRoot;
  if (root && !root.querySelector('style[data-war-skeleton]')) {
    const style = document.createElement('style');
    style.setAttribute('data-war-skeleton', '');
    style.textContent = layerCss(host, 'states', SKELETON_CSS);
    root.append(style);
  }
  host.toggleAttribute('data-war-shimmer', !!host.theme?.skeletonShimmer);
  if (appearance === 'none') return () => nothing;
  const widths = host.shownColumns().map((column) => column.width ?? '1fr');
  const template = (widths.length ? widths : ['1fr', '1fr', '1fr']).join(' ');
  return () =>
    html`<div
      part="skeleton-row"
      ${ref((element) => {
        (element as HTMLElement | undefined)?.style.setProperty(
          'grid-template-columns',
          template,
        );
      })}
    >
      ${(widths.length ? widths : ['1fr', '1fr', '1fr']).map(
        () => html`<span part="skeleton-bar"></span>`,
      )}
    </div>`;
}

registerDataViewFeatures({ defaultSkeleton });
