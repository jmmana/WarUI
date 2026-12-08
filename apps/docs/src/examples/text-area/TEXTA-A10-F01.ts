import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A10-F01',
    title: 'Plain JavaScript usage',
    description:
      'Works as a standard `<war-text-area>` custom element without a build step, syncing attributes and properties and dispatching standard DOM events.',
    expectedBehavior:
      'Changing the selected attribute or typing inside the element updates properties and logs standard `war-*` events.',
    controls: [
      choice('attribute', 'Attribute', 'value', [
        'value',
        'placeholder',
        'disabled',
        'readonly',
      ]),
    ],
    render(target, { attribute }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Plain JS note'],
        ['value', 'Zero-build custom element'],
        ['placeholder', 'Type in plain JS...'],
      ]) as HTMLElement & {
        value: string;
        placeholder: string;
        disabled: boolean;
        readOnly: boolean;
      };

      const attr = String(attribute);
      if (attr === 'placeholder') {
        el.setAttribute('placeholder', 'Updated via setAttribute');
      } else if (attr === 'disabled') {
        el.setAttribute('disabled', '');
      } else if (attr === 'readonly') {
        el.setAttribute('readonly', '');
      } else {
        el.setAttribute('value', 'Synced from value attribute');
      }

      const log = readout(
        doc,
        `attr=${attr} | prop.value="${el.value}" | disabled=${String(el.disabled)} | readOnly=${String(el.readOnly)}`,
      );
      const record = (name: string, detail: unknown) => {
        log.textContent = `event=${name} detail=${JSON.stringify(detail)}`;
      };
      for (const evt of [
        'war-change',
        'war-text-area-input',
        'war-text-area-focus',
        'war-text-area-blur',
      ]) {
        el.addEventListener(evt, (e) =>
          record(evt, (e as CustomEvent).detail),
        );
      }

      target.append(stack(doc, el, log));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Plain JS note'],
      ['value', 'Zero-build custom element'],
      ['placeholder', 'Type in plain JS...'],
    ]),
);
