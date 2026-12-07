import type { WarTextArea } from '@warlockcode/warui';
import {
  actions,
  check,
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A11-F03',
    title: 'Incremental updates and animation',
    description:
      'Applies incremental patches while reusing the inner textarea element, supports optional motion-respecting highlights, and suspends work when paused.',
    expectedBehavior:
      'Triggering updates appends text incrementally; pausing buffers patches until resumed.',
    controls: [
      choice('rate', 'Feed rate', 'manual', ['manual', 'burst']),
      check('animate', 'Animate updates', true),
    ],
    render(target, { rate, animate }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Live feed'],
        ['value', 'Stream started'],
        ['animate', animate ? 'true' : 'false'],
      ]) as WarTextArea;

      const info = readout(doc, 'Ready for incremental patches');
      let count = 0;
      const pushPatch = () => {
        count += 1;
        el.applyIncrementalUpdate({ append: `\n[${count}] event` });
        info.textContent = `paused=${String(el.paused)} | animated=${String(el.animated && !el.isMotionReduced)} | len=${el.value.length}`;
      };

      const bar = actions(doc, [
        {
          label: rate === 'burst' ? 'Push 5 patches' : 'Push patch',
          onClick: () => {
            const times = rate === 'burst' ? 5 : 1;
            for (let i = 0; i < times; i += 1) pushPatch();
          },
        },
        {
          label: 'Pause',
          onClick: () => {
            el.pause();
            info.textContent = 'Paused: incoming patches are coalesced.';
          },
        },
        {
          label: 'Resume',
          onClick: () => {
            el.resume();
            info.textContent = `Resumed: flushed value length=${el.value.length}`;
          },
        },
      ]);

      target.append(stack(doc, el, bar, info));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Live feed'],
      ['animate', 'true'],
    ]),
);
