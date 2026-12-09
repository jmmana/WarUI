import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'BUTT-A02-F18',
    title: 'Minimum touch target independent of visual size',
    description:
      'hitArea extends the interactive clickable/tappable region with an invisible pseudo-element (aa=24px, aaa=44px, or custom length) without altering layout bounds.',
    expectedBehavior:
      'Clicking in the extended hit region activates the button while its visual dimensions stay compact; hitAreaPointer="coarse" restricts extension to touch pointers.',
    controls: [
      choice('hitArea', 'hitArea', 'aaa', ['none', 'aa', 'aaa', '56px']),
      choice('hitAreaPointer', 'hitAreaPointer', 'always', [
        'always',
        'coarse',
      ]),
      choice('size', 'Visual size', 'xs', ['xs', 'sm', 'md']),
      choice('density', 'Density', 'compact', ['compact', 'comfortable']),
      check('simulateCoarse', 'Simulate coarse pointer', false),
    ],
    render(target, { hitArea, hitAreaPointer, size, density, simulateCoarse }) {
      const doc = target.ownerDocument;
      const wrapper = doc.createElement('div');
      wrapper.style.padding = 'var(--war-space-md)';
      wrapper.style.display = 'inline-flex';
      wrapper.style.alignItems = 'center';
      wrapper.style.gap = 'var(--war-space-md)';

      const status = doc.createElement('span');
      status.style.fontSize = 'var(--war-font-size-xs)';
      status.textContent = 'Clicks: 0';
      let count = 0;

      const el = button(doc, '', [
        ['size', String(size)],
        ['density', String(density)],
        ['hit-area', String(hitArea)],
        ['hit-area-pointer', String(hitAreaPointer)],
        ['start-icon', 'close'],
        ['icon-only', ''],
        ['label', 'Dismiss'],
      ]);
      if (simulateCoarse) el.setAttribute('data-pointer', 'coarse');
      el.addEventListener('war-click', () => {
        count += 1;
        status.textContent = `Clicks: ${count}`;
      });

      wrapper.append(el, status);
      target.append(wrapper);
    },
  },
  (frame) =>
    buttonSource(frame, '', [
      ['size', 'xs'],
      ['density', 'compact'],
      ['hit-area', 'aaa'],
      ['icon-only', true],
      ['label', 'Dismiss'],
      ['start-icon', 'close'],
    ]),
);
