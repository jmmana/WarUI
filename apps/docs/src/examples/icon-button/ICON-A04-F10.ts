import {
  check,
  iconButton,
  iconButtonExample as example,
  iconButtonSource as source,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default example(
  {
    featureId: 'ICON-A04-F10',
    title: 'Events and imperative API',
    description:
      'Events fire in order click, toggle, use; focus() and click() are safe before the element is mounted and click() ignores disabled or busy buttons.',
    expectedBehavior: 'The log lists the events in order.',
    controls: [check('toggle', 'Toggle button', true)],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      const order: string[] = [];
      const btn = iconButton(doc, 'Like', [
        ['icon', 'heart'],
        ...(v.toggle ? ([['toggle', true]] as const) : []),
      ]);
      for (const name of ['click', 'toggle', 'use'])
        btn.addEventListener(`war-icon-button-${name}`, () => {
          order.push(name);
          log.textContent = order.slice(-3).join(' > ');
        });
      const api = doc.createElement('button');
      api.textContent = 'click()';
      api.addEventListener('click', () => {
        order.length = 0;
        btn.click();
      });
      target.append(row(doc, btn, api), log);
    },
  },
  (frame) =>
    source(frame, '', [
      ['label', 'Like'],
      ['icon', 'heart'],
      ['toggle', true],
    ]),
);
