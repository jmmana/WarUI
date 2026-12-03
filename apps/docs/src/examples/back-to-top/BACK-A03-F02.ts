import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  check,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A03-F02',
    title: 'Offset from other fixed elements',
    description: 'Keep the button clear of a chat widget or cookie bar.',
    expectedBehavior:
      'With the toggle on, the button lifts above the simulated cookie bar; turning it off lets them overlap.',
    controls: [check('avoid', 'Avoid the cookie bar', true)],
    render(target, { avoid }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ...(avoid === true ? ([['avoid', '.demo-cookie-bar']] as const) : []),
      ]);
      const bar = target.ownerDocument.createElement('div');
      bar.className = 'demo-cookie-bar';
      bar.textContent = 'Cookie bar';
      bar.style.cssText =
        'position:absolute;inset-inline:0;inset-block-end:0;block-size:2.5rem;background:Canvas;border:1px solid currentColor;z-index:1;';
      root.firstElementChild?.append(bar);
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [['avoid', '#cookie-bar, .chat-widget']]),
);
