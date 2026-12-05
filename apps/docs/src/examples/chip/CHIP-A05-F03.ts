import {
  chip,
  chipExample,
  chipSource,
  choice,
  logOf,
  readout,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A05-F03',
    title: 'Focus management',
    description:
      'Calling focus() lands on the chip control or remove button and skips disabled chips. When a focused chip is removed, focus moves predictably to the next or previous sibling instead of falling back to the page body.',
    expectedBehavior:
      'Running an action moves focus cleanly and logs the active element; disabled chips cannot trap or steal focus.',
    controls: [
      choice('action', 'Focus action', 'focus-first', [
        'focus-first',
        'focus-disabled',
        'remove-middle',
      ]),
    ],
    render(target, { action }) {
      const doc = target.ownerDocument;
      const first = chip(doc, '', [
        ['label', 'Alpha'],
        ['variant', 'filter'],
      ]);
      const middle = chip(doc, '', [
        ['label', 'Beta'],
        ['variant', 'input'],
      ]);
      const disabled = chip(doc, '', [
        ['label', 'Disabled'],
        ['variant', 'filter'],
        ['disabled', true],
      ]);
      const last = chip(doc, '', [
        ['label', 'Gamma'],
        ['variant', 'filter'],
      ]);

      const tracker = readout(doc, 'Focused: none');
      const log = logOf(doc);

      const describeFocus = (): string => {
        const active = doc.activeElement;
        if (!(active instanceof HTMLElement)) return 'none';
        if (active.localName === 'war-chip') {
          const part =
            active.shadowRoot?.activeElement?.getAttribute('part') ?? 'host';
          return `${active.getAttribute('label')} [part=${part}]`;
        }
        return active.tagName.toLowerCase();
      };

      const container = row(doc, first, middle, disabled, last);
      container.addEventListener('focusin', () => {
        const current = describeFocus();
        tracker.textContent = `Focused: ${current}`;
        log.add(`focusin -> ${current}`);
      });

      middle.addEventListener('war-remove', () => {
        middle.remove();
      });

      const run = doc.createElement('button');
      run.type = 'button';
      run.textContent = 'Run focus action';
      run.addEventListener('click', () => {
        if (action === 'focus-first') {
          first.focus();
        } else if (action === 'focus-disabled') {
          disabled.focus();
          log.add(`disabled.focus() -> active is ${describeFocus()}`);
        } else if (middle.isConnected) {
          middle.focus();
          middle.shadowRoot
            ?.querySelector<HTMLElement>('[part="remove"]')
            ?.click();
          setTimeout(() => {
            const current = describeFocus();
            tracker.textContent = `Focused after remove: ${current}`;
            log.add(`after remove -> ${current}`);
          }, 0);
        } else {
          last.focus();
        }
      });

      target.append(container, run, tracker, log.element);
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Removable chip'],
      ['variant', 'input'],
    ]),
);
