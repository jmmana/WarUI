import type { TemplateResult } from 'lit';
import type { WarResultPageAction } from './result-page-types.js';
import type { WarResultPageMessages } from './result-page-messages.js';
import { nothing } from 'lit';
import type { WarElement } from '../../base/war-element.js';
import type { WarResultPage } from './war-result-page.js';

/** Every private member the chain classes of the result-page share. */
export interface ResultPageHostInternals {
  defaults: () => void;
  actionList: (WarResultPageAction & { id: string; })[];
  presetConfig: { status: "success" | "error" | "warning" | "info"; code: string; key: keyof WarResultPageMessages; } | undefined;
  copied: boolean;
  uid: string;
  renderFeature: (name: string, ...args: unknown[]) => unknown;
  applied: string[];
  strings: WarResultPageMessages;
  onAction: (event: Event, action: WarResultPageAction & { id: string; }, index: number) => void;
  restyle: (root: ShadowRoot) => void;
  applyStyles: () => void;
  resolvedLocale: string;
  renderIcon: (status: "success" | "error" | "warning" | "info") => typeof nothing | TemplateResult<1>;
  renderAction: (action: WarResultPageAction & { id: string; }, index: number) => TemplateResult<1>;
}

/** The element with its private members visible to the base classes. */
export type ResultPageHost = Pick<WarResultPage, keyof WarResultPage> & ResultPageHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getResultPageHost(element: WarElement): ResultPageHost {
  return element as unknown as ResultPageHost;
}
