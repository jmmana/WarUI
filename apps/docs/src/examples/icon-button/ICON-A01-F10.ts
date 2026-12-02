import {
  check,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  number,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A01-F10',
    title: 'Lazy-loaded icons',
    description:
      'Async icon sets resolve on demand: with lazy the icon loads when the button becomes visible, a placeholder shows meanwhile, results are cached and failures fall back and emit an error.',
    expectedBehavior:
      'After the delay the icon replaces the placeholder; a second button with the same icon appears instantly from the cache.',
    controls: [
      number('delay', 'Delay (ms)', 600, 0, 3000),
      check('fail', 'Fail to load'),
    ],
    async render(target, { delay, fail }) {
      const { registerWarIconSet, clearWarIconCache } =
        await import('@warlockcode/warui');
      clearWarIconCache();
      registerWarIconSet('docs-remote', {
        resolve: (name) =>
          new Promise<string | undefined>((resolve, reject) =>
            setTimeout(
              () =>
                fail
                  ? reject(new Error('offline'))
                  : resolve(
                      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 17a4 4 0 0 1 1-7.9A6 6 0 0 1 18 11a3 3 0 0 1 0 6z"/><title>${name}</title></svg>`,
                    ),
              Number(delay),
            ),
          ),
      });
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['icon', 'cloud'],
        ['icon-set', 'docs-remote'],
        ['lazy', true],
      ];
      const first = iconButton(doc, 'Cloud', attrs);
      const log = readout(doc, 'Loading...');
      first.addEventListener('war-icon-button-error', (event) => {
        log.textContent = `Error: ${(event as CustomEvent<{ reason: string }>).detail.reason}`;
      });
      target.append(row(doc, first), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Cloud'],
      ['icon', 'cloud'],
      ['icon-set', 'remote'],
      ['lazy', true],
    ]),
);
