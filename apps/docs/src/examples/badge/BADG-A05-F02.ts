import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  readout,
  row,
} from '../../lib/badge-example.js';

type Keyed = HTMLElement & {
  updateComplete: Promise<boolean>;
  keymap: readonly { key: string; description: string }[];
};

export default badgeExample(
  {
    featureId: 'BADG-A05-F02',
    title: 'Keyboard map',
    description:
      'A focusable badge (one with a tooltip) responds to Enter and Space (show or hide the details) and Escape (dismiss them). Keys use event.key so every layout works; Tab, arrows and shortcuts with Ctrl, Alt or Meta, held keys and IME composition are never handled. The key map is published as the keymap property.',
    expectedBehavior:
      'Each key you pick logs its action and the panel lists every mapped key.',
    controls: [choice('key', 'Key', 'Enter', ['Enter', ' ', 'Escape', 'Tab'])],
    async render(target, { key }) {
      const doc = target.ownerDocument;
      const el = badge(doc, '', [
        ['text', '3'],
        ['tooltip', 'Unread messages'],
      ]) as Keyed;
      const log = readout(doc, 'key log:');
      const panel = readout(doc);
      target.append(row(doc, el), log, panel);
      await el.updateComplete;
      panel.textContent =
        'key map:\n' +
        el.keymap
          .map((item) => `${item.key === ' ' ? 'Space' : item.key}: ${item.description}`)
          .join('\n');
      el.addEventListener('war-key-action', (event) => {
        const { key: pressed, action } = (event as CustomEvent<{ key: string; action: string }>).detail;
        log.textContent += `\n${pressed === ' ' ? 'Space' : pressed} -> ${action}`;
      });
      const base = el.shadowRoot?.querySelector('[part=base]');
      const event = new KeyboardEvent('keydown', {
        key: String(key),
        bubbles: true,
        cancelable: true,
      });
      base?.dispatchEvent(event);
      if (!event.defaultPrevented && key === 'Tab')
        log.textContent += '\nTab -> left to the browser';
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', '3'],
      ['tooltip', 'Unread messages'],
    ]),
);
