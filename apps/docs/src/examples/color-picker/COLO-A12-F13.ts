import {
  hydratePreview,
  renderToStaticPreview,
  type HydrateStrategy,
} from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A12-F13',
  title: 'Mismatch-free hydration and progressive upgrade',
  expected:
    'Previews upgrade by the chosen strategy once per instance; a first click is replayed and mismatches recover with a warning.',
  controls: [
    choice('strategy', 'hydrate', 'interaction', [
      'eager',
      'visible',
      'interaction',
      'idle',
    ]),
    check('force', 'force mismatch'),
  ],
  setup(e, v, log) {
    e.panels = ['area'];
    const preview = e.ownerDocument.createElement('div');
    preview.innerHTML = renderToStaticPreview({ value: 'hsl(210, 70%, 50%)' });
    const node = preview.querySelector<HTMLElement>('.war-cp-static');
    if (!node) return;
    e.after(node);
    hydratePreview(node, {
      strategy: v.strategy as HydrateStrategy,
      expectedValue: v.force ? 'hsl(10, 70%, 50%)' : undefined,
      onMismatch: (d) =>
        log(`mismatch: server ${d.server}, client ${d.client}`),
      onHydrated: (d) => log(`hydrated ${d.id}`),
    });
  },
});
