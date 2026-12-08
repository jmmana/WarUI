import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A05-F02',
    title: 'Keyboard map',
    description:
      'Every action has a key; keymap lists native keys and configured shortcuts.',
    expectedBehavior: 'Each key press is logged and the panel lists the keys.',
    controls: [
      {
        name: 'shortcuts',
        label: 'Alt+arrow shortcuts',
        type: 'checkbox',
        default: true,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [['total', '95']]);
      if (values.shortcuts) pager.shortcuts = '';
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      const log = target.ownerDocument.createElement('p');
      target.append(log);
      pager.addEventListener('keydown', (event: Event) => {
        log.textContent = `key: ${(event as KeyboardEvent).key}`;
      });
      void pager.updateComplete.then(() => {
        note.textContent = (pager.keymap as { key: string; action: string }[])
          .map((k) => `${k.key} = ${k.action}`)
          .join(', ');
      });
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['shortcuts', ''],
    ]),
);
