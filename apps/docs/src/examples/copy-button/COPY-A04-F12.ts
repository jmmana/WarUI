import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A04-F12',
    title: 'Analytics-free hooks',
    description:
      'Reports plain, privacy-safe interaction payloads to the host via war-copy-interaction while sending zero telemetry on its own.',
    expectedBehavior:
      'Click Copy (and toggle Sensitive or Soft-disabled) to inspect the plain JSON payload — notice that copied text is never included and length is omitted when sensitive.',
    controls: [
      toggle('sensitive', 'Sensitive value', true),
      toggle('softDisabled', 'Soft-disabled', false),
    ],
    render(target, state) {
      const attrs: [string, string | true][] = [
        ['value', 'secret_never_sent_to_analytics'],
      ];
      if (state.sensitive) attrs.push(['sensitive', true]);
      if (state.softDisabled) attrs.push(['soft-disabled', true]);
      const el = copyButton(target, 'Copy with interaction hook', attrs);
      const pre = target.ownerDocument.createElement('pre');
      pre.textContent = 'Interaction payloads appear here.';
      el.addEventListener('war-copy-interaction', (event) => {
        pre.textContent = JSON.stringify(
          (event as CustomEvent).detail,
          null,
          2,
        );
      });
      target.append(pre);
    },
  },
  (frame) =>
    copyButtonSource(
      frame,
      'Copy with interaction hook',
      [
        ['value', 'secret_never_sent_to_analytics'],
        ['sensitive', true],
      ],
      "// el.addEventListener('war-copy-interaction', (e) => hostMetrics.track(e.detail));",
    ),
);
