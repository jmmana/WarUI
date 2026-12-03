import {
  action,
  badge,
  badgeExample,
  badgeSource,
  choice,
  output,
  row,
} from '../../lib/badge-example.js';
import type { WarBadge } from '@warlockcode/warui';

export default badgeExample(
  {
    featureId: 'BADG-A04-F11',
    title: 'Events and imperative API',
    description:
      'The badge emits war-click, war-change and war-dismiss with typed payloads, plus war-interaction for the host. war-click and war-dismiss are cancelable and fire before the change; a throwing handler never breaks the badge. The imperative methods are increment(), decrement(), reset(), clear(), dismiss() and restore().',
    expectedBehavior:
      'Running an action prints the events it caused, in order. Clicking the badge reports war-click then war-interaction.',
    controls: [
      choice('method', 'Method', 'increment', [
        'increment',
        'decrement',
        'reset',
        'clear',
        'dismiss',
        'restore',
      ]),
    ],
    render(target, { method }) {
      const doc = target.ownerDocument;
      const status = output(doc, 'Events: none yet');
      const seen: string[] = [];
      const item = badge(doc, '', [
        ['value', '3'],
        ['clickable', true],
        ['dismissible', true],
        ['variant', 'primary'],
        ['label', 'items'],
      ]) as WarBadge;
      for (const name of ['click', 'change', 'dismiss', 'interaction'])
        item.addEventListener(`war-${name}`, (event) => {
          const detail = JSON.stringify((event as CustomEvent).detail);
          seen.push(`${name} ${detail}`);
          status.textContent = `Events: ${seen.slice(-3).join(' → ')}`;
        });
      target.append(
        row(
          doc,
          item,
          action(doc, `Run ${String(method)}()`, () => {
            seen.length = 0;
            (item as unknown as Record<string, () => unknown>)[String(method)]?.call(
              item,
            );
          }),
        ),
        status,
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['value', '3'],
      ['clickable', true],
      ['dismissible', true],
      ['label', 'items'],
    ]),
);
