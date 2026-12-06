import {
  frame as box,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A05-F04',
    title: 'Visible :focus-visible focus rings on stack containers & items',
    description:
      'Displays a high-contrast :focus-visible outline using --war-stac-focus-ring-color during keyboard navigation without leaving stray rings on pointer clicks.',
    expectedBehavior:
      'Tab shows a crisp focus ring on the region and child controls; pointer clicks avoid persistent rings.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['aria-role', 'region'],
          ['aria-label', 'Quick actions'],
          ['surface', true],
          ['bordered', true],
          ['gap', 'sm'],
        ],
        0,
      );
      element.tabIndex = 0;
      for (const label of ['Profile', 'Security', 'Billing']) {
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.textContent = label;
        element.append(btn);
      }
      const log = readout(doc, 'Press Tab to inspect :focus-visible vs click.');
      element.addEventListener('focusin', (e) => {
        const item = e.target as HTMLElement;
        log.textContent = `Focused: ${item === element ? 'WarStack region' : item.textContent}`;
      });
      target.append(box(doc, 'inline-size:24rem;padding:0.5rem', element, log));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['aria-role', 'region'],
      ['aria-label', 'Quick actions'],
      ['surface', true],
      ['bordered', true],
    ]),
);
