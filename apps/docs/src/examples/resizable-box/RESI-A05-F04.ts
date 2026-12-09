import {
  warResizableBoxExample,
  press,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A05-F04',
  'Non-intrusive live dimension announcements (`announceResize`)',
  'Supports optional screen-reader dimension announcements (`announceResize`, default `false` to prevent chatty announcement floods during rapid drags) announcing final or stepped dimensions when enabled',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.addEventListener('war-announce', (e) =>
        log(
          'announced: ' +
            (e as CustomEvent<{ message: string }>).detail.message,
        ),
      );
      button('Resize with the keyboard', async () => {
        await press(s, 'se', 'ArrowRight', true);
      });
      button('Announcements off', () => {
        s.announce = false;
      });
    },
    code: "s.addEventListener('war-announce', (e) => log('announced: ' + (e as CustomEvent<{ message: string }>).detail.message));\nbutton('Resize with the keyboard', async () => { await press(s, 'se', 'ArrowRight', true); });\nbutton('Announcements off', () => { s.announce = false; });",
  },
);
