import { type MultiSelectAuditIssue } from './ms-quality.js';
import { getMultiSelectHost } from './multi-select-host.js';
import { totalText } from './multi-select-accessibility.js';
import { message, announceText } from './multi-select-accessibility.js';
import { labelFor, runA11yAudit } from './multi-select-accessibility.js';
import { pseudo, ariaState } from './multi-select-accessibility.js';
import { labelOf } from './multi-select-accessibility.js';
import { chipElements, isRtl } from './multi-select-accessibility.js';
import { WarElement } from '../../base/war-element.js';

export class MultiSelectBaseAccessibility extends WarElement {
  /** 'Showing N of M' from the server total. */
  get totalText(): string { return totalText(getMultiSelectHost(this)); }

  /** Text of an announcement from `messages` or the default, with {name} filled in (A18-F07). */
  message(key: string, fallback: string, params: Record<string, string | number> = {},): string { return message(getMultiSelectHost(this), key, fallback, params); }

  /** Speaks a message through the status region at announcePoliteness (A18-F07). */
  announceText(text: string): void { announceText(getMultiSelectHost(this), text); }

  /** Label for an option, applying labelFallback and maxLabelLength (A24-F11, F13). */
  labelFor(item: unknown): string | undefined { return labelFor(getMultiSelectHost(this), item); }

  /** Structural accessibility audit of the rendered field (A25-F10). */
  runA11yAudit(): MultiSelectAuditIssue[] { return runA11yAudit(getMultiSelectHost(this)); }

  /** Pseudo-localized copy of a text (A25-F16). */
  pseudo(text: string): string { return pseudo(getMultiSelectHost(this), text); }

  /** ARIA attributes of the input, list and active option (A26-F08). */
  ariaState(): Record<string, Record<string, string>> { return ariaState(getMultiSelectHost(this)); }

  private labelOf(value: unknown): string { return labelOf(getMultiSelectHost(this), value); }

  private chipElements(): HTMLElement[] { return chipElements(getMultiSelectHost(this)); }

  private isRtl(): boolean { return isRtl(getMultiSelectHost(this)); }
}
