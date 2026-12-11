import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A07-F21',
  title: 'Documented assistive-technology test matrix',
  description: 'See what is verified, with which AT, and when.',
  expectedBehavior:
    'The table lists scenarios against AT and browser pairs. Everything not verified by hand says untested.',
  controls: [
    choice('at', 'Filter by AT', 'all', [
      'all',
      'NVDA',
      'JAWS',
      'VoiceOver macOS',
      'VoiceOver iOS',
      'TalkBack',
    ]),
  ],
  code: "import { toastAtMatrix, filterMatrix } from '@warlockcode/warui';",
  run({ button, log, values }) {
    button('Show matrix', async () => {
      const { filterMatrix } = await import('@warlockcode/warui');
      const at = String(values.at);
      const rows = filterMatrix(
        at === 'all'
          ? {}
          : {
              at: at as
                | 'NVDA'
                | 'JAWS'
                | 'VoiceOver macOS'
                | 'VoiceOver iOS'
                | 'TalkBack',
            },
      );
      for (const row of rows) {
        log(`${row.scenarioId} (${row.featureId}): ${row.title}`);
        log(`  expected: ${row.expectedSpeech}`);
        for (const r of row.results)
          log(
            `  ${r.at} + ${r.browser}: ${r.status}${r.verified ? ` (verified ${r.verified})` : ''}`,
          );
      }
    });
  },
});
