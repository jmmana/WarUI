import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A10-F07',
  'Server-side rendering and hydration',
  'The server output is the plain element with its attributes; the client upgrades it with the same state and no mismatch.',
  {
    attributes: [
      ['selectable', ''],
      ['default-value', 'open'],
      ['placeholder', 'SSR'],
    ],
    setup: ({ drop, stage, el, button, log }) => {
      const html =
        '<war-dropdown selectable default-value="open" placeholder="SSR"></war-dropdown>';
      const holder = el('div');
      holder.innerHTML = html; // the server markup: attributes only
      const hydrated = holder.firstElementChild as typeof drop;
      hydrated.items = drop.items.map((i) => ({ ...i }));
      stage.append(holder);
      void hydrated.updateComplete.then(() =>
        log(
          `server markup: ${html}\nhydrated value = ${hydrated.value}, label = ${hydrated.selectedLabel}`,
        ),
      );
    },
    code: '// server: render the tag with its attributes only\n// client: assign items after the element upgrades; value comes from default-value',
  },
);
