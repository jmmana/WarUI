/** Server-only entry: import before any WarUI component modules. */
import '../../ssr.js';
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';
// The menu items render in a lazy feature, which the server cannot wait for.
import '../menu-bar/full.js';
import './war-app-bar.js';
import type { WarAppBar } from './war-app-bar.js';

export type AppBarSsrOptions = Pick<
  Partial<WarAppBar>,
  | 'brandTitle'
  | 'brandLogoSrc'
  | 'brandHref'
  | 'pageTitle'
  | 'items'
  | 'currentHref'
  | 'showSearch'
  | 'actions'
  | 'surface'
  | 'density'
  | 'lang'
>;

/** Render the actual Lit templates, including hydration markers and nested navigation. */
export function renderToString(
  options: AppBarSsrOptions = {},
): Promise<string> {
  return collectResult(
    render(
      html`<war-app-bar
        defer-hydration
        lang=${options.lang ?? 'en'}
        .brandTitle=${options.brandTitle ?? ''}
        .brandLogoSrc=${options.brandLogoSrc ?? ''}
        .brandHref=${options.brandHref ?? '/'}
        .pageTitle=${options.pageTitle ?? ''}
        .items=${options.items ?? []}
        .currentHref=${options.currentHref ?? ''}
        .showSearch=${options.showSearch ?? false}
        .actions=${options.actions ?? []}
        .surface=${options.surface ?? 'solid'}
        .density=${options.density ?? 'comfortable'}
      ></war-app-bar>`,
    ),
  );
}
