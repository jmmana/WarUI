import {
  check,
  chip,
  chipExample,
  chipSource,
  logOf,
  pressKey,
  readout,
  row,
} from '../../lib/chip-example.js';

interface PointerFreeChip extends HTMLElement {
  keyboardAlternatives: readonly {
    pointerAction: string;
    keys: readonly string[];
    label: string;
  }[];
  updateComplete?: Promise<unknown>;
}

export default chipExample(
  {
    featureId: 'CHIP-A05-F07',
    title: 'Pointer-free alternatives',
    description:
      'Every pointer-only action (clicking remove, hovering for details, moving the pointer away) has a labelled keyboard alternative exposed by keyboardAlternatives, and actions announce their steps politely.',
    expectedBehavior:
      'With pointer events disabled on the chip, focusing it or using the keyboard buttons still triggers activation, tooltip display, removal, and announcement.',
    controls: [check('pointerDisabled', 'Pointer disabled', true)],
    render(target, { pointerDisabled }) {
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['variant', 'input'],
        ['label', 'No pointer needed'],
        ['tooltip', 'Shown on focus and dismissed with Escape'],
        ['announce-level', 'brief'],
      ]) as PointerFreeChip;
      if (pointerDisabled) el.style.pointerEvents = 'none';

      const list = readout(doc, 'Keyboard alternatives: loading...');
      const log = logOf(doc);

      el.addEventListener('war-announce', (event) => {
        const { message } = (event as CustomEvent<{ message: string }>).detail;
        log.add(`Announced: ${message}`);
      });
      el.addEventListener('war-remove', (event) => {
        event.preventDefault();
        log.add('war-remove triggered via keyboard (kept mounted for demo)');
      });
      el.addEventListener('war-chip-tooltip-toggle', (event) => {
        const { open } = (event as CustomEvent<{ open: boolean }>).detail;
        log.add(`Tooltip ${open ? 'opened' : 'closed'} via keyboard`);
      });

      const focusBtn = doc.createElement('button');
      focusBtn.type = 'button';
      focusBtn.textContent = 'Focus chip';
      focusBtn.addEventListener('click', () => el.focus());

      const removeBtn = doc.createElement('button');
      removeBtn.type = 'button';
      removeBtn.textContent = 'Press Backspace';
      removeBtn.addEventListener('click', () => {
        el.focus();
        pressKey(el, 'Backspace');
      });

      const escBtn = doc.createElement('button');
      escBtn.type = 'button';
      escBtn.textContent = 'Press Escape';
      escBtn.addEventListener('click', () => pressKey(el, 'Escape'));

      target.append(
        row(doc, el),
        row(doc, focusBtn, removeBtn, escBtn),
        list,
        log.element,
      );
      void el.updateComplete?.then(() => {
        list.textContent =
          'Alternatives: ' +
          el.keyboardAlternatives
            .map((item) => `${item.pointerAction} -> ${item.label}`)
            .join(' | ');
      });
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['variant', 'input'],
      ['label', 'No pointer needed'],
      ['tooltip', 'Shown on focus and dismissed with Escape'],
      ['announce-level', 'brief'],
    ]),
);
