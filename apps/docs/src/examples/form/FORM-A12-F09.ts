import type { Example } from '../../lib/examples.js';
import {
  createElement,
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a12f09-name', 'Name', 'name')}
${field('a12f09-qty', 'Quantity', 'quantity', 'type="number" value="1"')}
<label for="a12f09-note">Message (Ctrl or Cmd + Enter sends with the modifier policy)</label>
<textarea id="a12f09-note" name="note"></textarea>
<div>
  <label for="a12f09-city">City</label>
  <input id="a12f09-city" name="city" role="combobox" aria-expanded="false" aria-controls="a12f09-list" autocomplete="off" />
  <ul id="a12f09-list" role="listbox" aria-label="Cities" hidden>
    <li id="a12f09-quito" role="option">Quito</li>
  </ul>
</div>
<button type="submit">Send message</button>`;

const POLICIES = ['native', 'never', 'lastField', 'modifier'] as const;

/** A small combobox: ArrowDown opens it, Enter picks its one option. */
const setCombobox = (target: HTMLElement) => {
  const input = target.querySelector<HTMLInputElement>('[role="combobox"]')!;
  const list = target.querySelector<HTMLElement>('[role="listbox"]')!;
  const setOpen = (isOpen: boolean) => {
    list.hidden = !isOpen;
    input.setAttribute('aria-expanded', String(isOpen));
  };
  input.addEventListener('keydown', (event) => {
    const isOpen = !list.hidden;
    if (event.key === 'ArrowDown') setOpen(true);
    else if (event.key === 'Escape') setOpen(false);
    else if (event.key === 'Enter' && isOpen) {
      // Its own key: nothing else acts on it.
      event.preventDefault();
      input.value = list.querySelector('li')!.textContent!;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      setOpen(false);
    }
  });
};

/** One line per Enter: what it did. */
const renderKeyLog = (target: HTMLElement, getCalls: () => number) => {
  const log = createElement(target, 'ol', { 'aria-label': 'Key event log' });
  target.append(log);
  target.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Enter') return;
      const from = event.target as HTMLInputElement;
      const wasOpen = from.getAttribute('aria-expanded') === 'true';
      const calls = getCalls();
      setTimeout(() => {
        const at = target.ownerDocument.activeElement;
        let did = 'nothing sent';
        if (wasOpen) did = 'picked the option (exempt)';
        else if (getCalls() > calls) did = 'submitted';
        else if (at !== from) did = 'advanced focus';
        else if (from.localName === 'textarea') did = 'new line (exempt)';
        const item = createElement(log, 'li', {});
        item.textContent = `${from.name}: ${did}`;
        log.append(item);
      }, 20);
    },
    true,
  );
};

const example: Example = {
  featureId: 'FORM-A12-F09',
  title: 'Enter key submission policy',
  description:
    '`enterKeySubmit` says what Enter does in a field: `native`, `never`, `lastField` or `modifier` (Ctrl or Cmd). `enterAdvancesFocus` moves to the next field instead. Textareas, buttons, open lists and `isEnterSubmitExempt` widgets keep their Enter, and an input method never sends. With `lastField` or `modifier` a hint says how to send; `enterSubmitHint` words it, or `false` hides it.',
  expectedBehavior:
    'With `lastField`, Enter in Name does not send; Enter in the last field does. ArrowDown then Enter in City picks the city. Enter in the message adds a line.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'policy',
      label: 'enterKeySubmit',
      type: 'select',
      options: POLICIES.map((value) => ({ label: value, value })),
      default: 'native',
    },
    {
      name: 'advance',
      label: 'enterAdvancesFocus',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: demoSources(
    fields,
    "form.enterKeySubmit = 'lastField';\nform.enterAdvancesFocus = true;",
  ),
  async render(target, values) {
    let calls = 0;
    await renderFormDemo(target, {
      fields,
      properties: {
        enterKeySubmit: (values['policy'] ??
          'native') as (typeof POLICIES)[number],
        enterAdvancesFocus: values['advance'] === true,
        afterSuccess: 'keep',
        onSubmit: () => void (calls += 1),
      },
      panel: () => ({ calls }),
    });
    setCombobox(target);
    renderKeyLog(target, () => calls);
  },
};

export default example;
