import {
  choice,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A08-F07',
    title: 'Global configuration provider inheritance',
    description:
      'A stack inside a config provider inherits theme and density; a local attribute overrides it.',
    expectedBehavior:
      'The inheriting stack follows the provider, the overriding one keeps density spacious.',
    controls: [
      choice('theme', 'theme', 'light', ['light', 'dark']),
      choice('density', 'density', 'comfortable', [
        'compact',
        'comfortable',
        'spacious',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const provider = doc.createElement('war-config-provider');
      provider.setAttribute('theme', String(values['theme']));
      provider.setAttribute('density', String(values['density']));
      const inherit = stack(
        doc,
        [
          ['surface', true],
          ['bordered', true],
          ['padding', 'md'],
        ],
        2,
        ['Inherits', 'Provider settings'],
      );
      const local = stack(
        doc,
        [
          ['surface', true],
          ['bordered', true],
          ['padding', 'md'],
          ['density', 'spacious'],
        ],
        2,
        ['Overrides', 'density=spacious'],
      );
      provider.append(inherit, local);
      target.append(provider);
    },
  },
  (frame) => stackSource(frame, '', [['density', 'spacious']]),
);
