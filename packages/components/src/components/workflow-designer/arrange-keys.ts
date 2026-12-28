/** The keys and toolbar buttons of locking, stacking, aligning and spreading. */
import { html, nothing } from 'lit';
import type {
  WorkflowAlignment,
  WorkflowZOrder,
} from '@warlockcode/warui-core/workflow-designer/types';
import type { EditingController } from './editing-controller.js';
import { toggleLock } from './lock-commands.js';
import type { Translate } from './texts.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

/** With Alt and Shift: the letter of each alignment. */
const ALIGN: Readonly<Record<string, WorkflowAlignment>> = {
  KeyL: 'left',
  KeyC: 'center',
  KeyR: 'right',
  KeyT: 'top',
  KeyM: 'middle',
  KeyB: 'bottom',
};

const SPREAD = { KeyH: 'horizontal', KeyV: 'vertical' } as const;

/** Control or Command with a bracket: one layer, or with Shift all the way. */
function getOrder(event: KeyboardEvent): WorkflowZOrder | undefined {
  if (event.code === 'BracketRight')
    return event.shiftKey ? 'front' : 'forward';
  if (event.code === 'BracketLeft') return event.shiftKey ? 'back' : 'backward';
  return undefined;
}

/** The arrange command of a key; undefined for every other key. */
export function getArrangeCommand(
  host: WarWorkflowDesigner,
  editing: EditingController,
  event: KeyboardEvent,
): (() => void) | undefined {
  const isMod = event.ctrlKey || event.metaKey;
  // AltGr arrives as Control and Alt: it types a character, it commands nothing.
  if (isMod && event.altKey) return undefined;
  if (isMod && event.shiftKey && event.code === 'KeyL')
    return () => toggleLock(editing, host);
  const order = isMod && getOrder(event);
  if (order) return () => editing.order(order);
  if (isMod || !event.altKey || !event.shiftKey) return undefined;
  const to = ALIGN[event.code];
  if (to) return () => editing.align(to);
  const direction = SPREAD[event.code as keyof typeof SPREAD];
  return direction && (() => editing.distribute(direction));
}

/** The align and distribute buttons, when `options.arrangeToolbar` asks. */
export function renderArrangeButtons(
  host: WarWorkflowDesigner,
  editing: EditingController,
  t: Translate,
) {
  if (!host.options.arrangeToolbar) return nothing;
  const count = host.selectedIds.length;
  const button = (
    label: string,
    keys: string,
    isOff: boolean,
    run: () => void,
  ) =>
    html`<button
      type="button"
      aria-keyshortcuts=${`Alt+Shift+${keys}`}
      ?disabled=${isOff}
      @click=${run}
    >
      ${t(label)}
    </button>`;
  return html`<span role="group" aria-label=${t('workflowArrange')}>
    ${Object.entries(ALIGN).map(([code, to]) =>
      button(`workflowAlign_${to}`, code.slice(3), count < 2, () =>
        editing.align(to),
      ),
    )}
    ${Object.entries(SPREAD).map(([code, direction]) =>
      button(`workflowDistribute_${direction}`, code.slice(3), count < 3, () =>
        editing.distribute(direction),
      ),
    )}
  </span>`;
}
