import type { FieldAdapter } from '@warlockcode/warui/components/form/field-adapter';
import type { Example } from '../../lib/examples.js';
import { demoSources, renderFormDemo } from '../../lib/form-model-example.js';

const fields = `<div data-picker aria-label="Color" role="group"></div>`;

/** A framework-free widget: swatches drawn with plain DOM. */
function createSwatches(log: (entry: string) => void): FieldAdapter {
  const COLORS = ['#3366ff', '#e5484d', '#30a46c', '#ffb224'];
  let buttons: HTMLButtonElement[] = [];
  let color = '';
  let tell = () => {};
  const draw = () => {
    for (const button of buttons)
      button.setAttribute('aria-pressed', String(button.value === color));
  };
  return {
    mount(container, value) {
      log('mount');
      color = String(value);
      buttons = COLORS.map((option) => {
        const button = container.ownerDocument.createElement('button');
        button.type = 'button';
        button.value = option;
        button.textContent = option;
        button.style.borderBlockEnd = `6px solid ${option}`;
        button.addEventListener('click', () => {
          color = option;
          draw();
          tell();
        });
        return button;
      });
      container.replaceChildren(...buttons);
      draw();
    },
    read: () => color,
    write(value) {
      log('write');
      color = String(value);
      draw();
    },
    subscribe(listener) {
      log('subscribe');
      tell = listener;
      return () => {
        log('unsubscribe');
        tell = () => {};
      };
    },
    destroy() {
      log('destroy');
      for (const button of buttons) button.remove();
    },
    focus: () => buttons[0]?.focus(),
  };
}

const example: Example = {
  featureId: 'FORM-A02-F12',
  title: 'Imperative widget adapter',
  description:
    'createFieldAdapter() joins a widget with mount, read, write, subscribe and destroy to a path. What the widget changes is not written back to it, writes wait until an async mount is done, and removing its container destroys it. The accessibility of the widget itself is the job of who integrates it.',
  expectedBehavior:
    'The widget starts at the default; setValue and reset move it; unmounting calls destroy.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'log',
      label: 'Log the adapter calls',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    "const handle = createFieldAdapter({\n  form,\n  path: 'color',\n  container: form.querySelector('[data-picker]'),\n  adapter: { mount, read, write, subscribe, destroy, focus },\n  defaultValue: '#3366ff',\n});",
  ),
  async render(target, values) {
    const { createFieldAdapter } =
      await import('@warlockcode/warui/components/form/field-adapter');
    const calls: string[] = [];
    await renderFormDemo(target, {
      fields,
      actions: {
        'Set red': (form) => form.setValue('color', '#e5484d'),
        Reset: (form) => form.reset(),
        Unmount: (form) => form.querySelector('[data-picker]')?.remove(),
      },
      panel: (form) => ({
        color: form.getValue('color'),
        ...(values['log'] !== false && { calls }),
      }),
      setup: (form) => {
        createFieldAdapter({
          form,
          path: 'color',
          container: form.querySelector<HTMLElement>('[data-picker]')!,
          adapter: createSwatches((entry) => calls.push(entry)),
          defaultValue: '#3366ff',
        });
      },
    });
  },
};

export default example;
