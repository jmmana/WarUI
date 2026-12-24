import type { Example } from '../../lib/examples.js';
import { demoSources, renderFormDemo } from '../../lib/form-model-example.js';

const fields = `<div><span id="a02f23-level">Level</span> <demo-level name="level" aria-labelledby="a02f23-level"></demo-level></div>
<div data-shadow></div>`;

/** A form-associated element with its own property and event names. */
function defineLevel(property: string, event: string, tag: string): void {
  if (customElements.get(tag)) return;
  customElements.define(
    tag,
    class extends HTMLElement {
      static formAssociated = true;
      #level = 0;
      #button = document.createElement('button');

      constructor() {
        super();
        const internals = this.attachInternals?.();
        const show = () => (this.#button.textContent = `Level ${this.#level}`);
        Object.defineProperty(this, property, {
          get: () => this.#level,
          set: (value: unknown) => {
            this.#level = Number(value) || 0;
            internals?.setFormValue?.(String(this.#level));
            show();
          },
        });
        this.#button.type = 'button';
        this.#button.addEventListener('click', () => {
          (this as unknown as Record<string, number>)[property] =
            this.#level + 1;
          this.dispatchEvent(new Event(event));
        });
        show();
      }

      connectedCallback() {
        const root = this.shadowRoot ?? this.attachShadow({ mode: 'open' });
        this.#button.setAttribute('aria-label', 'Raise the level');
        root.append(this.#button);
      }
    },
  );
}

const example: Example = {
  featureId: 'FORM-A02-F23',
  title: 'Shadow DOM and web components',
  description:
    'valueProperty, changeEvent and blurEvent bind form-associated elements with their own names; register(path).ref binds an input inside an open shadow root. A closed root with no value to read warns and is not bound.',
  expectedBehavior:
    'The element and the input in the shadow root both update the values.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'property',
      label: 'valueProperty',
      type: 'text',
      default: 'level',
    },
    {
      name: 'event',
      label: 'changeEvent',
      type: 'text',
      default: 'level-change',
    },
    {
      name: 'root',
      label: 'Shadow root of the plain input',
      type: 'select',
      default: 'open',
      options: ['open', 'closed'].map((value) => ({ value, label: value })),
    },
  ],
  sources: demoSources(
    fields,
    "form.fields = { level: { valueProperty: 'level', changeEvent: 'level-change' } };\nform.register('nickname').ref(shadowRoot.querySelector('input'));",
  ),
  async render(target, values) {
    const property = String(values['property'] || 'level');
    const event = String(values['event'] || 'level-change');
    // One tag per pair of names: an element cannot be defined twice.
    const tag = `demo-level-${`${property}-${event}`.toLowerCase().replace(/[^a-z0-9-]/g, '')}`;
    defineLevel(property, event, tag);
    await renderFormDemo(target, {
      fields: fields.replaceAll('demo-level', tag),
      properties: {
        fields: {
          level: {
            valueProperty: property,
            changeEvent: event,
            blurEvent: 'focusout',
          },
        },
      },
      panel: (form) => form.getValues(),
      setup: (form) => {
        const host = form.querySelector('[data-shadow]')!;
        const isClosed = values['root'] === 'closed';
        const root = host.attachShadow({ mode: isClosed ? 'closed' : 'open' });
        root.innerHTML = '<label>Nickname <input></label>';
        form.register('nickname').ref(root.querySelector('input'));
      },
    });
  },
};

export default example;
