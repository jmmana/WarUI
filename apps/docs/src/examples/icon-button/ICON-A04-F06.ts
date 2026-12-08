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
    featureId: 'ICON-A04-F06',
    title: 'Form field adornments',
    description:
      'adornment places the button inside an input at the inline end; the input reserves room with its own padding.',
    expectedBehavior: 'The clear button sits inside the field.',
    controls: [check('adornment', 'Adornment', true)],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      const wrap = doc.createElement('div');
      wrap.style.cssText = 'position:relative;display:inline-block';
      const input = doc.createElement('input');
      input.value = 'Search text';
      input.style.paddingInlineEnd = '2.5rem';
      const clear = iconButton(doc, 'Clear', [
        ['icon', 'close'],
        ['appearance', 'soft'],
        ...(v.adornment ? ([['adornment', true]] as const) : []),
      ]);
      clear.addEventListener('war-icon-button-click', () => {
        input.value = '';
      });
      wrap.append(input, clear);
      target.append(wrap);
    },
  },
  (frame) =>
    source(frame, '', [
      ['label', 'Clear'],
      ['icon', 'close'],
      ['adornment', true],
    ]),
);
