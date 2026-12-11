import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A10-F07',
  'Server-side rendering and hydration',
  'The server output is the plain element with its attributes; the client upgrades it with the same state and no mismatch.',
  {
    attributes: [],
    setup: ({ pop, stage, el, button, log }) => {
      const markup =
        '<war-popover heading="SSR" content="Rendered by the server" open></war-popover>';
      const holder = el('div');
      holder.innerHTML = markup;
      stage.append(holder);
      const hydrated = holder.firstElementChild as typeof pop;
      void hydrated.updateComplete.then(() =>
        log(
          `server markup: ${markup}\nhydrated heading = ${hydrated.heading}, open = ${hydrated.open}`,
        ),
      );
    },
    code: '// server: render the tag with its attributes only\\n// client: the element upgrades and reads heading, content and open',
  },
);
