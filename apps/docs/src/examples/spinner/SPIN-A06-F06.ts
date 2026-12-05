import {
  attrs,
  card,
  choice,
  panel,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A06-F06',
    title: 'Semantic color tones',
    description:
      'Supports `primary`, `neutral`, `success`, `warning`, `danger`, and `current` tones. `color="current"` inherits `currentColor` from its parent text or button automatically.',
    expectedBehavior:
      'Each semantic tone updates indicator and track colors cleanly, while `current` tracks parent text color.',
    controls: [
      choice('color', 'Color tone', 'primary', [
        'primary',
        'neutral',
        'success',
        'warning',
        'danger',
        'current',
      ]),
      choice('theme', 'Theme', 'light', ['light', 'dark']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const box = card(
        doc,
        spinner(doc, [
          ['label', String(values.color)],
          ['label-placement', 'bottom'],
          ...attrs(values, { color: 'color', theme: 'theme' }),
        ]),
      );
      const buttonSample = doc.createElement('button');
      buttonSample.type = 'button';
      buttonSample.style.display = 'inline-flex';
      buttonSample.style.alignItems = 'center';
      buttonSample.style.gap = 'var(--war-space-xs)';
      buttonSample.style.padding = 'var(--war-space-xs) var(--war-space-md)';
      buttonSample.style.borderRadius = 'var(--war-radius-md)';
      buttonSample.style.border = 'none';
      buttonSample.style.background = 'var(--war-color-primary)';
      buttonSample.style.color = 'var(--war-color-on-primary)';
      buttonSample.append(
        spinner(doc, [
          ['color', 'current'],
          ['size', 'xs'],
          ['decorative', true],
        ]),
        doc.createTextNode('Saving...'),
      );
      box.append(buttonSample);

      const container = panel(doc, box);
      container.setAttribute('data-war-theme', String(values.theme));
      container.style.background = 'var(--war-color-surface)';
      container.style.color = 'var(--war-color-on-surface)';
      target.append(container);
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['color', 'current'],
      ['size', 'xs'],
      ['label', 'Saving'],
    ]),
);
