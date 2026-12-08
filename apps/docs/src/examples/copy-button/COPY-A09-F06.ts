import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A09-F06',
    title: 'Lazy loading of features',
    description:
      'Loads rare optional features on demand with a polite loading placeholder and graceful fallback if loading fails.',
    expectedBehavior:
      'Click Load feature: valid features transition idle -> loading -> loaded; unknown or offline features fall back cleanly without breaking copy.',
    controls: [
      toggle('lazy', 'Lazy mode', true),
      choice('feature', 'Feature', 'export', ['export', 'formatter', 'offline-unknown']),
    ],
    render(target, state) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [['value', 'lazy-copy-value']];
      if (state.lazy) attrs.push(['lazy', true]);
      const el = copyButton(target, 'Copy', attrs);

      const loadBtn = doc.createElement('button');
      loadBtn.type = 'button';
      loadBtn.textContent = `Load "${state.feature}" feature`;
      const log = doc.createElement('output');
      log.setAttribute('role', 'status');
      log.textContent = 'Feature not loaded yet.';

      loadBtn.addEventListener('click', async () => {
        const res = await (
          el as unknown as {
            loadFeature: (
              name: string,
            ) => Promise<{ loaded: boolean; fallback: boolean }>;
          }
        ).loadFeature(String(state.feature));
        log.textContent = res.loaded
          ? `Feature "${state.feature}" loaded.`
          : `Feature "${state.feature}" fell back to basic mode.`;
      });

      target.append(doc.createElement('br'), loadBtn, ' ', log);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy', [
      ['value', 'lazy-copy-value'],
      ['lazy', true],
    ]),
);
