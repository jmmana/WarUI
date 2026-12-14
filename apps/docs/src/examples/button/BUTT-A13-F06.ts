import type { WarButton } from '@warlockcode/warui';
import { toolingExample } from '../../lib/tooling-example.js';

export default toolingExample({
  featureId: 'BUTT-A13-F06',
  title: 'Loading-Flow Test Helper',
  description:
    'clickWarButtonAndAwaitIdle clicks, checks aria-busy, tries a second click, then waits for idle and checks focus.',
  tag: 'war-button',
  markup: '<war-button auto-loading>Save</war-button>',
  code: 'const flow = await clickWarButtonAndAwaitIdle(button);',
  setup: (element) => {
    (element as WarButton).onActivate = () =>
      new Promise((resolve) => setTimeout(resolve, 400));
  },
  actions: [
    [
      'clickWarButtonAndAwaitIdle()',
      async (element) => {
        const { clickWarButtonAndAwaitIdle } =
          await import('@warlockcode/warui');
        return JSON.stringify(
          await clickWarButtonAndAwaitIdle(element as WarButton),
        );
      },
    ],
  ],
});
