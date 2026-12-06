import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A08-F12',
    title: 'Testing utilities per framework',
    description:
      'Provides warCopyTestUtils (setCopyButtonData, readCopyButton, interactCopyButton) so tests interact with <war-copy-button> via public accessible queries without coupling to internal shadow DOM markup.',
    expectedBehavior:
      'Running a test helper performs the action on the live button and logs the resulting accessible state.',
    controls: [
      choice('helper', 'Helper action', 'setData', [
        'setData',
        'read',
        'interact-copy',
        'interact-reset',
      ]),
    ],
    api: [
      {
        kind: 'function',
        name: 'warCopyTestUtils, setCopyButtonData(), readCopyButton(), interactCopyButton()',
        description:
          'Framework-agnostic headless testing utilities using accessible queries.',
      },
    ],
    async render(target, state) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const el = copyButton(target, 'Copy in test harness', [
        ['value', 'test-fixture-value'],
      ]) as unknown as InstanceType<typeof m.WarCopyButton>;

      const log = doc.createElement('pre');
      const runBtn = doc.createElement('button');
      runBtn.type = 'button';
      runBtn.textContent = `Run ${String(state.helper)}`;

      const execute = async () => {
        const helper = String(state.helper);
        if (helper === 'setData') {
          await m.warCopyTestUtils.setData(el, {
            value: 'updated-by-setData',
            size: 'lg',
          });
        } else if (helper === 'interact-copy') {
          await m.warCopyTestUtils.interact(el, 'copy');
        } else if (helper === 'interact-reset') {
          await m.warCopyTestUtils.interact(el, 'reset');
        }
        const snapshot = m.warCopyTestUtils.read(el);
        log.textContent = `${helper} -> ${JSON.stringify(snapshot, null, 2)}`;
      };

      runBtn.addEventListener('click', () => {
        void execute();
      });

      target.append(doc.createElement('br'), runBtn, log);
      await el.updateComplete;
      log.textContent = `read -> ${JSON.stringify(m.warCopyTestUtils.read(el), null, 2)}`;
    },
  },
  (frame) =>
    frame === 'html'
      ? `import { warCopyTestUtils } from '@warlockcode/warui';\nawait warCopyTestUtils.setData(el, { value: 'updated' });\nconst state = warCopyTestUtils.read(el);`
      : copyButtonSource(frame, 'Copy in test harness', [
          ['value', 'test-fixture-value'],
        ]),
);
