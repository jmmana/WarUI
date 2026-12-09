import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'BUTT-A02-F07',
    title: 'Full-width (block) layout',
    description:
      'fullWidth expands the button to 100% of its container content box while preserving shape corners and contentAlign.',
    expectedBehavior:
      'With fullWidth enabled, the button tracks container width minus padding. Disabling it shrinks the button back to intrinsic content width.',
    controls: [
      check('fullWidth', 'Full width', true),
      {
        name: 'containerWidth',
        label: 'Container width (px)',
        type: 'number',
        default: 320,
        min: 140,
        max: 600,
      },
      choice('shape', 'Shape', 'default', [
        'default',
        'square',
        'rounded',
        'pill',
      ]),
      choice('contentAlign', 'Content align', 'center', [
        'start',
        'center',
        'end',
        'space-between',
      ]),
    ],
    render(target, { fullWidth, containerWidth, shape, contentAlign }) {
      const doc = target.ownerDocument;
      const card = doc.createElement('div');
      card.style.width = `${Number(containerWidth)}px`;
      card.style.maxWidth = '100%';
      card.style.padding = 'var(--war-space-md)';
      card.style.border = '1px solid var(--war-color-border)';
      card.style.borderRadius = 'var(--war-radius-md)';

      const el = button(doc, 'Sign in', [
        ['shape', String(shape)],
        ['content-align', String(contentAlign)],
        ['start-icon', 'check'],
      ]);
      if (fullWidth) el.setAttribute('full-width', '');
      const chevron = doc.createElement('span');
      chevron.slot = 'end';
      chevron.textContent = '›';
      chevron.setAttribute('aria-hidden', 'true');
      el.append(chevron);

      card.append(el);
      target.append(card);
    },
  },
  (frame) =>
    buttonSource(frame, 'Sign in', [
      ['full-width', true],
      ['shape', 'default'],
    ]),
);
