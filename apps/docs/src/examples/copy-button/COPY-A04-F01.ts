import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A04-F01',
    title: 'Secure context and permission handling',
    description:
      'Detects insecure contexts and missing clipboard permissions and reports status clearly while keeping fallback options available.',
    expectedBehavior:
      'Inspect the live support report and click Copy under each simulated environment: secure, blocked permission, or unsupported.',
    controls: [
      choice('mode', 'Environment', 'live', [
        'live',
        'denied',
        'unsupported-no-fallback',
      ]),
    ],
    render(target, state) {
      const mode = String(state.mode);
      const attrs: [string, string | true][] = [
        ['value', 'https://ui.warlockcode.com/docs'],
      ];
      if (mode === 'unsupported-no-fallback') attrs.push(['fallback', 'none']);
      const el = copyButton(target, 'Copy link', attrs);
      if (mode === 'denied') {
        el.fallback = 'none';
        el.clipboard = {
          writeText: () =>
            Promise.reject(
              Object.assign(new Error('Permission denied'), {
                name: 'NotAllowedError',
              }),
            ),
        };
      } else if (mode === 'unsupported-no-fallback') {
        el.clipboard = {
          writeText: () => Promise.reject(new Error('Clipboard unavailable')),
        };
      }
      const report = target.ownerDocument.createElement('p');
      report.textContent = `supported = ${String(Boolean(el.supported))}`;
      target.append(report);
      if (typeof el.checkSupport === 'function') {
        void (
          el.checkSupport as () => Promise<{
            supported: boolean;
            secureContext: boolean;
            permission: string;
          }>
        )().then((info) => {
          report.textContent = `supported: ${info.supported} · secureContext: ${info.secureContext} · permission: ${info.permission}`;
        });
      }
    },
  },
  (frame) =>
    copyButtonSource(
      frame,
      'Copy link',
      [['value', 'https://ui.warlockcode.com/docs']],
      '// Check el.supported or await el.checkSupport() before copying',
    ),
);
