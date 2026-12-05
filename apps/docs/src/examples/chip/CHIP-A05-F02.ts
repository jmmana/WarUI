import {
  chip,
  chipExample,
  chipSource,
  choice,
  logOf,
  pressKey,
  readout,
  row,
} from '../../lib/chip-example.js';

interface KeyBinding {
  readonly keys: readonly string[];
  readonly action: string;
  readonly description: string;
}

interface ChipKeyProps extends HTMLElement {
  keymap: readonly KeyBinding[];
  keyHelp: string;
  updateComplete?: Promise<unknown>;
}

export default chipExample(
  {
    featureId: 'CHIP-A05-F02',
    title: 'Keyboard map',
    description:
      'Every interaction has a documented keyboard shortcut in CHIP_KEYMAP and the instance keymap property. Modified shortcuts (Ctrl/Meta/Alt), held keys, and IME composition are ignored so browser shortcuts keep working.',
    expectedBehavior:
      'Sending a key logs the handled war-key action; Ctrl+Backspace is left to the browser and logs nothing.',
    controls: [
      choice('variant', 'Variant', 'input', ['input', 'filter', 'suggestion']),
      choice('key', 'Key to send', 'Enter', [
        'Enter',
        ' ',
        'Backspace',
        'Delete',
        'Escape',
        'Ctrl+Backspace',
      ]),
    ],
    render(target, { variant, key }) {
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['variant', String(variant)],
        ['label', 'Keyboard chip'],
        ['tooltip', 'Details shown on focus or hover'],
      ]) as ChipKeyProps;

      const panel = readout(doc, 'Keymap: loading...');
      const log = logOf(doc);

      el.addEventListener('war-key', (event) => {
        const detail = (
          event as CustomEvent<{ key: string; action: string; variant: string }>
        ).detail;
        log.add(
          `war-key: ${detail.key === ' ' ? 'Space' : detail.key} -> ${detail.action}`,
        );
      });
      el.addEventListener('war-remove', (event) => {
        event.preventDefault();
        log.add('war-remove requested (cancelled in demo so chip stays)');
      });

      const send = doc.createElement('button');
      send.type = 'button';
      send.textContent = `Send ${String(key) === ' ' ? 'Space' : String(key)}`;
      send.addEventListener('click', () => {
        const chosen = String(key);
        if (chosen === 'Ctrl+Backspace') {
          const ctrlEvent = new KeyboardEvent('keydown', {
            key: 'Backspace',
            ctrlKey: true,
            bubbles: true,
            composed: true,
            cancelable: true,
          });
          const inner =
            el.shadowRoot?.querySelector<HTMLElement>('[part=control]') ?? el;
          inner.dispatchEvent(ctrlEvent);
          log.add('Ctrl+Backspace ignored (browser shortcut preserved)');
          return;
        }
        el.focus();
        pressKey(el, chosen);
      });

      target.append(row(doc, el, send), panel, log.element);
      void el.updateComplete?.then(() => {
        panel.textContent = `Active keymap: ${el.keyHelp || 'none'}`;
      });
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['variant', 'input'],
      ['label', 'Keyboard chip'],
      ['tooltip', 'Details shown on focus or hover'],
    ]),
);
