/** Every text the dashboard can show or say, and what kind each one is. */
import { en as dashboardTexts } from '@warlockcode/warui-core/i18n/messages/dashboard-layout';
import { en as kitTexts } from '@warlockcode/warui-core/i18n/messages/kit';
import { editingMessages } from './dashboard-editing-messages.js';
import { keyboardMessages } from './dashboard-keyboard-messages.js';
import { languageMessages } from './dashboard-language-messages.js';
import type {
  DashboardCatalog,
  DashboardMessageCategory,
} from './dashboard-language-types.js';

const KIT = [
  'kitLoading',
  'kitFailed',
  'kitRetry',
  'kitEmpty',
  'kitAsText',
  'kitKeys',
  'kitChanged',
  'kitUnchanged',
] as const;

/** The keyboard texts without `dashKbClose`, which nothing draws. */
function getUsed(texts: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(texts).filter(([key]) => key !== 'dashKbClose'),
  );
}

/** The complete English catalog. */
export const DEFAULT_MESSAGES: Readonly<DashboardCatalog> = Object.freeze({
  ...Object.fromEntries(KIT.map((key) => [key, kitTexts[key]])),
  ...dashboardTexts,
  ...editingMessages,
  ...getUsed(keyboardMessages),
  ...languageMessages,
});

const ARIA =
  /^(dash(Label|Grip|Handle|Role|Movable|Position|LockButton|Toolbar|More|Hidden$|Lock(Static|Locked|Position|Size)|ArrowHelp|Count|KbEditable|KbEnterHint)|kit(Keys|AsText))/;
const TOOLTIP =
  /^dash(Tip|Key(Shift|Ctrl|Enter|Escape|Arrows|Space|ShiftArrow)$)/;
const ANNOUNCEMENT =
  /^(dash(Grab|Moved|Resized|Dropped|Cancelled|Rejected|Locked$|UnlockedMsg|Breakpoint|Removed|Added|EditOn|EditOff|Denied|PanelOpened|PanelClosed|Reset|Restored|SizeSet|Kb(?!Menu|Restore|Close|Settings|Column|Row|Width|Height|Apply|Editable|EnterHint))|kit(Changed|Unchanged))/;

/** The kind of a catalog key: where its text ends up. */
export function getMessageCategory(key: string): DashboardMessageCategory {
  if (ARIA.test(key)) return 'aria';
  if (TOOLTIP.test(key)) return 'tooltip';
  return ANNOUNCEMENT.test(key) ? 'announcement' : 'chrome';
}
