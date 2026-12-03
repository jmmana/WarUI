import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A01-F01',
    title: 'Icon by name from a registry',
    description:
      'The icon attribute picks an icon by name from the built-in set (or "set:name" for a registered set). Unknown names show a fallback icon and emit war-icon-button-error.',
    expectedBehavior:
      'Choosing a name swaps the icon; an unknown name shows the dashed fallback icon and the log reports not-found.',
    controls: [
      choice('icon', 'Icon', 'heart', [
        'heart',
        'star',
        'search',
        'menu',
        'close',
        'unknown-name',
      ]),
    ],
    render(target, { icon }) {
      const doc = target.ownerDocument;
      const button = iconButton(doc, 'Favourite', [['icon', String(icon)]]);
      const log = readout(doc, 'Icon state: ready');
      button.addEventListener('war-icon-button-error', (event) => {
        log.textContent = `Error: ${(event as CustomEvent<{ reason: string }>).detail.reason}`;
      });
      target.append(row(doc, button), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Favourite'],
      ['icon', 'heart'],
    ]),
);
