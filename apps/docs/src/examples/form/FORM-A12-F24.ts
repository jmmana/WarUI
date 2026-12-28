import type { Example } from '../../lib/examples.js';
import {
  createElement,
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { sleep } from '../../lib/form-submit-example.js';

const fields = `${field('a12f24-title', 'Title', 'title', 'value="Report" required')}
${field('a12f24-owner', 'Owner', 'owner', 'value="Ana"')}
<label for="a12f24-note">Notes</label>
<textarea id="a12f24-note" name="note" rows="8"></textarea>
<button type="submit">Save</button>`;

const TRIGGERS: Record<string, (target: HTMLElement) => void> = {
  'button in the form': (target) =>
    target
      .querySelector<HTMLButtonElement>('war-form [type="submit"]')!
      .click(),
  'header button': (target) =>
    target.querySelector<HTMLButtonElement>('header button')!.click(),
  'shortcut (Ctrl+S)': (target) =>
    target.querySelector('[name="title"]')!.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 's',
        code: 'KeyS',
        ctrlKey: !/Mac|iP/.test(navigator.platform),
        metaKey: /Mac|iP/.test(navigator.platform),
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    ),
};

/** A header that stays on top, with a Save button outside the form. */
const renderHeader = (target: HTMLElement) => {
  const header = createElement(target, 'header', {});
  header.style.cssText = 'position:sticky;top:0;padding-block:0.5rem';
  const button = createElement(target, 'button', {
    type: 'submit',
    form: 'a12f24-form',
  });
  button.textContent = 'Save report';
  header.append(button);
  target.prepend(header);
};

const example: Example = {
  featureId: 'FORM-A12-F24',
  title: 'Submit from code, a button outside or the keyboard',
  description:
    '`submitForResult()` sends like a click and answers `{ status, result, error }`; it never rejects, and `idle` says nothing went. A button outside with `form="id"` is a submitter like any other. `submitShortcut="mod+s"` sends from inside the form, or from the whole page with `submitShortcutScope="global"`, and the button says so with `aria-keyshortcuts`.',
  expectedBehavior:
    'Save report in the header, Submit via API, Ctrl+S (Cmd+S on a Mac) and the button in the form write the same lines.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'shortcut',
      label: 'Ctrl+S shortcut',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'trigger',
      label: 'Trigger',
      type: 'select',
      default: 'header button',
      options: Object.keys(TRIGGERS).map((value) => ({ value, label: value })),
    },
  ],
  sources: demoSources(
    fields,
    'form.submitShortcut = \'mod+s\';\n// outside: <button form="report">Save report</button>\nconst { status, result } = await form.submitForResult();',
  ),
  async render(target, values) {
    let answer: unknown;
    const timeline = createElement(target, 'ol', { 'aria-label': 'Timeline' });
    const add = (text: string) => {
      const item = createElement(timeline, 'li', {});
      item.textContent = text;
      timeline.append(item);
    };
    const trigger = String(values['trigger'] ?? 'header button');
    await renderFormDemo(target, {
      fields,
      properties: {
        afterSuccess: 'keep',
        submitShortcut: values['shortcut'] === false ? undefined : 'mod+s',
        onSubmitStart: () => add('start'),
        onSubmitSuccess: () => add('success'),
        onSubmitSettled: ({ status }) => add(`settled: ${status}`),
        onSubmit: async ({ title }) => {
          await sleep(50);
          return `saved ${String(title)}`;
        },
      },
      actions: {
        'Submit via API': async (form) => {
          answer = await form.submitForResult();
        },
        'Fire the trigger': () => TRIGGERS[trigger]?.(target),
      },
      panel: (form) => ({
        answer,
        submitCount: form.formState.submitCount,
      }),
    });
    target.querySelector('war-form form')!.id = 'a12f24-form';
    renderHeader(target);
    target.append(timeline);
  },
};

export default example;
