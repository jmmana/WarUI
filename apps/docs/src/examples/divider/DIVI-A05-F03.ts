import {
  choice,
  divider,
  dividerExample,
  dividerSource,
  readout,
  stage,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A05-F03',
    title: 'Focus management',
    description:
      'focus() lands on the first control, focus stays put when the toggle changes, and moves to a surviving control when the focused one is removed. The focus ring is always visible and Tab is never trapped.',
    expectedBehavior:
      'After each action the tracker names the element that holds focus.',
    api: [
      {
        kind: 'method',
        name: 'focus()',
        description:
          'Focuses the toggle or action button; a plain separator is left alone.',
      },
    ],
    controls: [
      choice('action', 'Action', 'focus', [
        'focus',
        'collapse',
        'remove action',
      ]),
    ],
    async render(target, { action }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Section'],
        ['collapsible', true],
        ['action', 'Go'],
      ]) as HTMLElement & {
        toggle(): boolean;
        updateComplete: Promise<unknown>;
      };
      const tracker = readout(doc, 'Focus is on', ['(nothing yet)']);
      const where = () => {
        const inner = el.shadowRoot?.activeElement;
        tracker.textContent = `Focus is on: ${
          inner
            ? `${inner.getAttribute('part')} button`
            : (doc.activeElement?.localName ?? 'nothing')
        }`;
      };
      target.append(stage(doc, 'column', text(doc, 'Above'), el, tracker));
      await el.updateComplete;
      if (action === 'focus') el.focus();
      else if (action === 'collapse') {
        el.focus();
        el.toggle();
      } else {
        el.shadowRoot?.querySelector<HTMLElement>('button.action')?.focus();
        el.removeAttribute('action');
      }
      await el.updateComplete;
      where();
      el.addEventListener('focusin', where);
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Section'],
      ['collapsible', true],
      ['action', 'Go'],
    ]),
);
