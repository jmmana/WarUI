import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A02-F11',
    title: 'Compact toolbar density',
    description:
      'The density attribute reduces padding for dense toolbars; compact buttons stay clickable.',
    expectedBehavior: 'Compact buttons sit closer together than default ones.',
    controls: [choice('density', 'Density', 'compact', ['default', 'compact'])],
    render(target, { density }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          ...['heart', 'star', 'search'].map((icon) =>
            iconButton(doc, `Icon ${icon}`, [
              ['icon', icon],
              ['density', String(density)],
            ]),
          ),
        ),
      );
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Favourite'],
      ['icon', 'heart'],
      ['density', 'compact'],
    ]),
);
