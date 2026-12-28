/** Says which key sends, when `enterKeySubmit` changes it (FORM-A12-F09). */
import { setDescribedBy } from '../../base/set-described-by.js';
import {
  isApplePlatform,
  resolvePlatform,
} from '../../controllers/platform.js';
import { getLastField } from './form-enter-key.js';
import { SUBMIT_BUTTONS } from './form-submit-busy.js';
import type { FormController } from './form-controller.js';

const hints = new WeakMap<FormController, HTMLElement>();
const described = new WeakMap<FormController, readonly Element[]>();
let count = 0;

/** `enterSubmitHint`, else our words for the policy; empty when none is due. */
function getHintText(form: FormController): string {
  const { enterKeySubmit: policy, enterSubmitHint, ownerDocument } = form.host;
  if (enterSubmitHint === false) return '';
  if (enterSubmitHint !== undefined) return enterSubmitHint;
  if (policy === 'lastField') return form.text('formEnterLastField');
  if (policy !== 'modifier') return '';
  const platform = resolvePlatform('auto', ownerDocument.defaultView);
  const keys = isApplePlatform(platform) ? 'Cmd+Enter' : 'Ctrl+Enter';
  return form.text('formEnterModifier', { keys });
}

/** The buttons, and the fields from which the policy sends. */
function getDescribed(form: FormController): Element[] {
  const page = form.form ?? form.host;
  const { enterKeySubmit: policy } = form.host;
  const last = policy === 'lastField' ? getLastField(form) : undefined;
  return [
    ...page.querySelectorAll(SUBMIT_BUTTONS),
    ...(policy === 'modifier' ? page.querySelectorAll('textarea') : []),
    ...(last ? [last] : []),
  ];
}

/** Shows the hint after the form and describes by it what it speaks of. */
export function renderEnterHint(form: FormController): void {
  const text = getHintText(form);
  let hint = hints.get(form);
  if (!text && !hint) return;
  if (!hint) {
    hint = form.host.ownerDocument.createElement('span');
    hint.id = `war-form-hint-${(count += 1)}`;
    hint.setAttribute('data-war-enter-hint', '');
    hint.style.cssText = 'display:block;font-size:0.875em';
    hints.set(form, hint);
  }
  if (hint.textContent !== text) hint.textContent = text;
  if (text && !hint.isConnected) form.host.append(hint);
  if (!text) hint.remove();
  const now = text ? getDescribed(form) : [];
  for (const element of described.get(form) ?? [])
    if (!now.includes(element)) setDescribedBy(element, hint.id, false);
  for (const element of now) setDescribedBy(element, hint.id, true);
  described.set(form, now);
}
