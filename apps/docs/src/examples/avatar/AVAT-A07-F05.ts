import {
  avatar,
  avatarExample,
  avatarSource,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A07-F05',
    title: 'Localized units and currency',
    description: 'Currency, units and numeric labels use regional formatting.',
    expectedBehavior:
      'Change the control and observe the rendered avatar update immediately.',
    controls: [
      {
        name: 'value',
        label: 'Localized units and currency',
        type: 'select',
        default: 'de-DE',
        options: ['en-US', 'de-DE', 'ja-JP'],
      },
    ],
    render(target, values) {
      const node = avatar(target.ownerDocument, '', [
        ['name', 'Ada Lovelace'],
        ['label', 'Ada Lovelace'],
        ['subtitle', 'Mathematician'],
        ['lang', String(values.value ?? 'de-DE')],
      ]);
      target.append(node);
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ada Lovelace'],
      ['label', 'Ada Lovelace'],
      ['subtitle', 'Mathematician'],
      ['lang', 'de-DE'],
    ]),
);
