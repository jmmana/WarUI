import { type WarDataListA11yReport } from './a11y.js';
import { announce,announceStates,helpView,itemRoleName,registerShortcut,runA11yCheck,showKeyboardHelp } from './data-list-announcements-help.js';
import { DataListBaseAccessibility } from './data-list-base-accessibility.js';
import { getDataListHost } from './data-list-host.js';

export class DataListBaseAnnouncementsHelp extends DataListBaseAccessibility {
  /** Queues a live-region announcement (debounced, de-duplicated). */
  announce(message: string, politeness: 'polite' | 'assertive' = 'polite',): void { announce(getDataListHost(this), message, politeness); }

  private announceStates(): void { announceStates(getDataListHost(this)); }

  registerShortcut(binding: string, action: () => void): boolean { return registerShortcut(getDataListHost(this), binding, action); }

  showKeyboardHelp(open = true): void { showKeyboardHelp(getDataListHost(this), open); }

  private helpView() { return helpView(getDataListHost(this)); }

  /** Audits the rendered items for common WCAG 2.2 failures. */
  runA11yCheck(): WarDataListA11yReport { return runA11yCheck(getDataListHost(this)); }

  private itemRoleName(): string { return itemRoleName(getDataListHost(this)); }
}
