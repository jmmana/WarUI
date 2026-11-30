import {
  button,
  buttonExample,
  buttonSource,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'icon-only',
    title: 'Icon-only button',
    description: 'Use an explicit label when the button has only an icon.',
    expectedBehavior:
      'The visible icon takes up little space and assistive technology announces the supplied label.',
    controls: [
      {
        name: 'label',
        label: 'Accessible name',
        type: 'text',
        default: 'Settings',
      },
    ],
    render(target, { label }) {
      const control = button(target.ownerDocument, '', [
        ['icon-only', true],
        ['label', String(label).trim() || 'Settings'],
      ]);
      const icon = target.ownerDocument.createElement('span');
      icon.textContent = '⚙';
      icon.setAttribute('aria-hidden', 'true');
      control.append(icon);
      target.append(control);
    },
  },
  (frame) =>
    buttonSource(frame, '<span aria-hidden="true">⚙</span>', [
      ['icon-only', true],
      ['label', 'Settings'],
    ]),
);
