import {
  warResizableBoxExample,
  drag,
  press,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A04-F12',
  'Consistent event payloads across pointer, touch & keyboard resize paths',
  'Ensures `war-resize-start`, `war-resize`, and `war-resize-end` emit consistent, well-formed `detail` objects (`width`, `height`, `handle`) whether resizing is initiated by mouse drag, touch drag, keyb',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.addEventListener('war-resize', (e) =>
        log(
          'war-resize ' +
            Object.keys((e as CustomEvent<object>).detail).join(',') +
            ' source=' +
            (e as CustomEvent<{ source: string }>).detail.source,
        ),
      );
      button('Mouse', () => drag(s, 'se', 10, 10, 'mouse'));
      button('Touch', () => drag(s, 'se', 10, 10, 'touch'));
      button('Keyboard', () => press(s, 'se', 'ArrowRight'));
      button('API', () => {
        s.setSize(300, 150);
      });
    },
    code: "s.addEventListener('war-resize', (e) => log('war-resize ' + Object.keys((e as CustomEvent<object>).detail).join(',') + ' source=' + (e as CustomEvent<{ source: string }>).detail.source));\nbutton('Mouse', () => drag(s, 'se', 10, 10, 'mouse'));\nbutton('Touch', () => drag(s, 'se', 10, 10, 'touch'));\nbutton('Keyboard', () => press(s, 'se', 'ArrowRight'));\nbutton('API', () => { s.setSize(300, 150); });",
  },
);
