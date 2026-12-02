import {
  check,
  divider,
  dividerExample,
  dividerSource,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A01-F12',
    title: 'Animated and drawing lines',
    description:
      'Animates the line drawing in when it enters view, instant under reduced motion. Duration is a token.',
    expectedBehavior:
      'Scroll the box: the line draws in from the inline start once it enters view and fires war-draw once. Under reduced motion, in print, or without IntersectionObserver it is drawn instantly. Turn the toggle off to see a static line.',
    controls: [check('animate', 'Animate', true)],
    api: [
      {
        kind: 'Attribute',
        name: 'animate',
        type: 'boolean',
        description:
          'Draws the line in when it enters the viewport, once. Instant under prefers-reduced-motion.',
      },
      {
        kind: 'CSS property',
        name: '--war-divider-duration',
        description: 'Duration of the animation. Defaults to --war-duration-slow.',
      },
      {
        kind: 'Event',
        name: 'war-draw',
        type: 'CustomEvent',
        description: 'Fired when the line starts drawing.',
      },
    ],
    render(target, { animate }) {
      const doc = target.ownerDocument;
      const box = doc.createElement('div');
      box.tabIndex = 0;
      box.setAttribute('role', 'region');
      box.setAttribute('aria-label', 'Scrollable content');
      box.style.cssText =
        'block-size:8rem;overflow:auto;border:var(--war-border-width) solid var(--war-color-border)';
      const filler = doc.createElement('div');
      filler.style.blockSize = '12rem';
      filler.textContent = 'Scroll down to see the line draw in.';
      const line = divider(doc, [
        ['thickness', '4'],
        ['color', 'primary'],
        ...(animate === true ? ([['animate', true]] as const) : []),
      ]);
      const status = doc.createElement('output');
      line.addEventListener('war-draw', () => {
        status.textContent = 'war-draw fired';
      });
      const end = doc.createElement('div');
      end.textContent = 'End of content';
      box.append(filler, line, end);
      target.append(box, status);
    },
  },
  (frame) =>
    dividerSource(frame, [
      ['color', 'primary'],
      ['animate', true],
    ]),
);
