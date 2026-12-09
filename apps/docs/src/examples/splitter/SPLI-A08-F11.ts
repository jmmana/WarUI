import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A08-F11',
  'Scoped theming and inheritance',
  'Tokens set on a container reach only the splitters inside it.',
  {
    setup: ({ s, stage, log, button, el, make }) => {
      const box = el('div', '', {
        style:
          '--war-splitter-divider-color:seagreen;--war-color-surface:honeydew;color-scheme:light',
      });
      stage.append(box);
      const inside = make();
      box.append(inside);
      button('Compare', () =>
        log(
          `outside ${getComputedStyle(s.shadowRoot!.querySelector('[role=separator]')!).backgroundColor}, inside ${getComputedStyle(inside.shadowRoot!.querySelector('[role=separator]')!).backgroundColor}`,
        ),
      );
    },
    code: "const box = el('div', '', { style: '--war-splitter-divider-color:seagreen;--war-color-surface:honeydew;color-scheme:light' });\nstage.append(box);\nconst inside = make();\nbox.append(inside);\nbutton('Compare', () => log(`outside ${getComputedStyle(s.shadowRoot!.querySelector('[role=separator]')!).backgroundColor}, inside ${getComputedStyle(inside.shadowRoot!.querySelector('[role=separator]')!).backgroundColor}`));",
  },
);
