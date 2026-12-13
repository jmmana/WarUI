import type { WarButton } from '@warlockcode/warui';
import { warButtonOpenMenuAndSelect } from '../../../../../packages/components/src/components/button/button-verification.js';
import { button, buttonExample, buttonSource, choice } from '../../lib/button-example.js';

export default buttonExample({
  featureId: 'BUTT-A13-F08', title: 'Menu-button flow helper',
  description: 'Verify the popup ARIA contract, item selection and restored trigger focus.',
  expectedBehavior: 'Run opens Export, selects the chosen item and verifies close and focus. Missing items produce a list of available names.',
  controls: [choice('item', 'Item', 'PDF', ['PDF', 'CSV', 'JSON', 'Missing'])],
  render(target, values) {
    const doc = target.ownerDocument;
    const trigger = button(doc, 'Export') as unknown as WarButton;
    const menu = doc.createElement('div'); menu.id = `button-menu-${crypto.randomUUID()}`; menu.setAttribute('role', 'menu'); menu.hidden = true;
    trigger.hasPopup = 'menu'; trigger.popupId = menu.id; trigger.expanded = false;
    const close = () => { trigger.expanded = false; menu.hidden = true; trigger.shadowRoot?.querySelector<HTMLElement>('[part=base]')?.focus(); };
    trigger.addEventListener('war-click', () => { trigger.expanded = !trigger.expanded; menu.hidden = !trigger.expanded; if (trigger.expanded) menu.querySelector('button')?.focus(); });
    for (const name of ['PDF', 'CSV', 'JSON']) { const item = doc.createElement('button'); item.textContent = name; item.setAttribute('role', 'menuitem'); item.addEventListener('click', close); menu.append(item); }
    const run = doc.createElement('button'); run.textContent = 'Run selection helper';
    const output = doc.createElement('output'); output.setAttribute('aria-live', 'polite');
    run.addEventListener('click', () => { void warButtonOpenMenuAndSelect(trigger, String(values.item)).then(() => { output.textContent = 'Passed: closed and focus restored'; }, (error: unknown) => { output.textContent = String(error); }); });
    target.append(trigger, menu, run, output);
  },
}, (frame) => buttonSource(frame, 'Export', [['has-popup', 'menu']]));
