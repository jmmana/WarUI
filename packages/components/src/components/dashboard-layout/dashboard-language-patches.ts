/** The members the language rules set over the element's own, and how values are written. */
import { pseudoLocalizeText } from '../../base/pseudo-localize.js';
import { applyAnnounceRules } from './dashboard-language-announce.js';
import type { DashboardFormatOptions } from './dashboard-language-format.js';
import type { DashboardLanguageOptions } from './dashboard-language-types.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

/** Numbers already formatted and names that carry their own isolates. */
const BARE = ['w', 'h', 'size', 'text', 'keys'];

export interface DashboardPatched {
  language: string;
  bidi: string;
  edits: Record<string, unknown>;
  text(key: string, values?: Record<string, unknown>): string;
  speak(message: string): void;
  asText(): string[];
  getHandleName?: (title: string, edge: string) => string;
  getArrowStep(event: KeyboardEvent): [number, number] | undefined;
}

/** How inserted values are written under these options. */
export function getFormatOptions(
  host: WarDashboardLayout,
  options: DashboardLanguageOptions,
): DashboardFormatOptions {
  const { bidiIsolateParams = true } = options;
  return {
    isolate:
      typeof bidiIsolateParams === 'object'
        ? { except: [...bidiIsolateParams.except, ...BARE] }
        : bidiIsolateParams && { except: BARE },
    numberingSystem:
      options.numberingSystem || host.numberingSystem || undefined,
  };
}

/** Sets an own member over the element's; returns what puts the old one back. */
function setMember<K extends keyof DashboardPatched>(
  host: DashboardPatched,
  name: K,
  value: DashboardPatched[K],
): () => void {
  const own = Object.getOwnPropertyDescriptor(host, name);
  host[name] = value;
  return () => {
    if (own) Object.defineProperty(host, name, own);
    else delete (host as Partial<DashboardPatched>)[name];
  };
}

/** Routes texts, handle names, arrows and speech through the options. */
export function applyPatches(
  element: WarDashboardLayout,
  options: DashboardLanguageOptions,
  view: {
    formatText: (key: string, values?: Record<string, unknown>) => string;
    getDir: () => 'ltr' | 'rtl';
  },
): (() => void)[] {
  const host = element as unknown as DashboardPatched;
  const step = host.getArrowStep.bind(host);
  return [
    // The "text version" of the element is written by it in English.
    setMember(host, 'asText', () =>
      element
        .getLayout()
        .map(
          (p) => `${p.title ?? p.id}: ${element.getPanelPositionText(p.id)}`,
        ),
    ),
    setMember(host, 'text', (key, values) => {
      const text = view.formatText(key, values);
      return element.pseudoLocale
        ? pseudoLocalizeText(text, { expand: true, accent: true })
        : text;
    }),
    setMember(host, 'getHandleName', (title, edge) =>
      host.text(`dashHandle_${edge}`, { title }),
    ),
    setMember(host, 'getArrowStep', (event) => {
      const move = step(event);
      const isLogical =
        options.keyboardArrowMapping === 'logical' && view.getDir() === 'rtl';
      return move && isLogical ? [-move[0] || 0, move[1]] : move;
    }),
    applyAnnounceRules(element, options),
  ];
}
