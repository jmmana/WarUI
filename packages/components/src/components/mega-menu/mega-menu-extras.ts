import { defineWarElement } from '../../base/registration.js';
import {
  megaText,
  type WarMegaMenuItem,
  type WarMegaMenuLink,
} from './mega-menu-model.js';
import { WarMegaMenu } from './war-mega-menu.js';

/** Splits items into the bottom bar entries and the ones behind "More". */
export function megaBottomBarSplit<T>(
  items: readonly T[],
  max: number,
): { main: T[]; more: T[] } {
  const limit = Math.max(1, Math.floor(max));
  return items.length > limit
    ? { main: items.slice(0, limit - 1), more: items.slice(limit - 1) }
    : { main: [...items], more: [] };
}

export interface WarMegaMenuInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** Padding that never goes below the base and never hides under a notch. */
export function megaSafeInsets(
  base: number,
  insets: Partial<WarMegaMenuInsets>,
): WarMegaMenuInsets {
  const pick = (v: number | undefined): number =>
    Math.max(base, Number.isFinite(v) ? (v as number) : 0);
  return {
    top: pick(insets.top),
    right: pick(insets.right),
    bottom: pick(insets.bottom),
    left: pick(insets.left),
  };
}

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
};
function escapeHtml(text: string): string {
  return text.replace(/[&<>"]/g, (c) => ESCAPES[c]!);
}

function linksHtml(
  links: readonly WarMegaMenuLink[],
  language: string,
): string {
  if (!links.length) return '';
  return `<ul>${links
    .map(
      (l) =>
        `<li><a href="${escapeHtml(l.href ?? '#')}">${escapeHtml(megaText(l.label, language))}</a>${linksHtml(l.children ?? [], language)}</li>`,
    )
    .join('')}</ul>`;
}

/** Plain semantic list of the whole menu: works without scripting and in print. */
export function megaPlainHtml(
  items: readonly WarMegaMenuItem[],
  language = 'en',
): string {
  const body = items
    .map((item) => {
      const label = escapeHtml(megaText(item.label, language));
      const head = item.href
        ? `<a href="${escapeHtml(item.href)}">${label}</a>`
        : `<span>${label}</span>`;
      const links = [
        ...(item.sections ?? []),
        ...(item.tabs ?? []).flatMap((t) => t.sections),
      ].flatMap((s) => s.links);
      return `<li>${head}${linksHtml([...links, ...(item.footer ?? [])], language)}</li>`;
    })
    .join('');
  return `<nav class="plain"><ul>${body}</ul></nav>`;
}

/** Stable key of the menu structure, the same on the server and the client. */
export function megaHydrationKey(items: readonly WarMegaMenuItem[]): string {
  return items
    .map((i) => `${i.id}:${i.href ?? ''}:${i.sections?.length ?? 0}`)
    .join('|');
}

/** True when server markup came from the same model that hydrates it. */
export function megaHydrationMatches(
  serverHtml: string,
  items: readonly WarMegaMenuItem[],
  language = 'en',
): boolean {
  return serverHtml === megaPlainHtml(items, language);
}

export type WarMegaMenuFramework = 'react' | 'angular' | 'vue' | 'blazor';

export interface WarMegaMenuBinding {
  framework: WarMegaMenuFramework;
  valueProp: string;
  changeEvent: string;
  snippet: string;
}

const BINDINGS: Record<WarMegaMenuFramework, Omit<WarMegaMenuBinding, 'framework'>> = {
  react: {
    valueProp: 'value',
    changeEvent: 'onChange',
    snippet:
      '<WarMegaMenu items={items} value={open} onChange={(e) => setOpen(e.detail.value)} />',
  },
  angular: {
    valueProp: '[value]',
    changeEvent: '(valueChange)',
    snippet:
      '<war-mega-menu [items]="items" [value]="open" (valueChange)="open = $event" />',
  },
  vue: {
    valueProp: 'v-model',
    changeEvent: '@change',
    snippet: '<WarMegaMenu :items="items" v-model="open" @change="onChange" />',
  },
  blazor: {
    valueProp: '@bind-Value',
    changeEvent: 'OnChange',
    snippet:
      '<WarMegaMenu Items="items" @bind-Value="open" OnChange="HandleChange" />',
  },
};

/** How each framework binds the menu: value prop, change event and a snippet. */
export function megaBinding(
  framework: WarMegaMenuFramework,
): WarMegaMenuBinding {
  return { framework, ...BINDINGS[framework] };
}

/** Applies a value from a form or store without fighting the user. */
export function megaApplyExternal(
  menu: WarMegaMenu,
  value: string,
): 'same' | 'opened' | 'closed' | 'rejected' {
  if (menu.value === value) return 'same';
  if (!value) {
    menu.closePanel('api');
    return 'closed';
  }
  return menu.open(value) ? 'opened' : 'rejected';
}

export interface WarMegaMenuRow {
  id: string;
  parentId?: string | null;
  label: string;
  href?: string;
}

/** Adapter: flat rows with parent ids become menu items with sections. */
export function megaFromRows(
  rows: readonly WarMegaMenuRow[],
): WarMegaMenuItem[] {
  const kids = (id: string): WarMegaMenuLink[] =>
    rows
      .filter((r) => r.parentId === id)
      .map((r) => {
        const children = kids(r.id);
        return {
          id: r.id,
          label: r.label,
          href: r.href,
          ...(children.length ? { children } : {}),
        };
      });
  return rows
    .filter((r) => !r.parentId)
    .map((r) => {
      const links = kids(r.id);
      return {
        id: r.id,
        label: r.label,
        href: r.href,
        ...(links.length ? { sections: [{ links }] } : {}),
      };
    });
}

/** Adapter back: menu items become flat rows with parent ids. */
export function megaToRows(
  items: readonly WarMegaMenuItem[],
): WarMegaMenuRow[] {
  const rows: WarMegaMenuRow[] = [];
  const walk = (links: readonly WarMegaMenuLink[], parent: string): void => {
    for (const l of links) {
      const id = l.id ?? `${parent}/${megaText(l.label, 'en')}`;
      rows.push({
        id,
        parentId: parent,
        label: megaText(l.label, 'en'),
        href: l.href,
      });
      walk(l.children ?? [], id);
    }
  };
  for (const item of items) {
    rows.push({
      id: item.id,
      parentId: null,
      label: megaText(item.label, 'en'),
      href: item.href,
    });
    walk((item.sections ?? []).flatMap((s) => s.links), item.id);
  }
  return rows;
}

/** Registers the menu under another prefix so versions can share a page. */
export function megaRegisterAs(
  prefix: string,
  registry?: CustomElementRegistry,
): string {
  const tag = `${prefix}-mega-menu`;
  const reg = registry ?? globalThis.customElements;
  if (reg.get(tag)) return tag;
  return defineWarElement('mega-menu', class extends WarMegaMenu {}, {
    prefix,
    registry: reg,
  });
}

/** Loads a feature module once, on first use. */
export function megaLazy<T>(loader: () => Promise<T>): () => Promise<T> {
  let pending: Promise<T> | undefined;
  return () => (pending ??= loader());
}

/** Test helpers that do not depend on the internal markup. */
export const megaTestUtils = {
  async setData(
    menu: WarMegaMenu,
    items: WarMegaMenuItem[],
  ): Promise<void> {
    menu.setItems(items);
    await menu.updateComplete;
  },
  async interact(
    menu: WarMegaMenu,
    action: 'open' | 'close' | 'toggle',
    id = '',
  ): Promise<string> {
    if (action === 'open') menu.open(id);
    else if (action === 'toggle') menu.toggle(id);
    else menu.closePanel('api');
    await menu.updateComplete;
    return menu.value as string;
  },
  state(menu: WarMegaMenu): ReturnType<WarMegaMenu['getState']> {
    return menu.getState();
  },
};
