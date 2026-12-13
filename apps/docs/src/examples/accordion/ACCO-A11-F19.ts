import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A11-F19',
  title: 'Cancelable lifecycle events',
  expected:
    'When dirty, collapsing asks for confirmation. Cancelling keeps the panel open and logs "prevented". Confirming continues. The timeline shows before and change events in order. Silent API calls skip the before event.',
  controls: [
    check('dirty', 'Panel is dirty', true),
    choice('confirm', 'Confirm mode', 'sync', ['sync', 'async']),
  ],
  attributes: () => [['expand-mode', 'multiple']],
  markup: () =>
    '<war-accordion-item value="editor" header="Editable panel" default-open><p slot="panel"><input aria-label="Draft" value="draft text"></p></war-accordion-item>',
  setup(accordion, values, log, button) {
    const lines: string[] = [];
    const write = (line: string) => {
      lines.push(line);
      log(lines.slice(-8).join('\n'));
    };
    accordion.on('before-collapse', (event) => {
      write(`before ${event.detail.value}`);
      if (!values.dirty) return;
      if (values.confirm === 'sync') {
        if (
          !accordion.ownerDocument.defaultView?.confirm?.('Discard changes?')
        ) {
          event.preventDefault();
          write('prevented');
        }
      } else {
        event.detail.waitUntil(
          new Promise((resolve, reject) =>
            setTimeout(
              () =>
                Math.random() > 0.5
                  ? resolve(true)
                  : reject(new Error('declined')),
              800,
            ),
          ),
        );
      }
    });
    accordion.on('expanded-change', (event) =>
      write(`change ${event.detail.value} -> ${String(event.detail.expanded)}`),
    );
    button('Collapse (confirm)', () => void accordion.close('editor'));
    button(
      'Collapse silently',
      () => void accordion.close('editor', { silent: true }),
    );
  },
});
