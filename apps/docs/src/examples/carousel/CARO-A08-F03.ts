import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A08-F03',
  'Granular CSS Shadow Parts (::part()) styling',
  'Arrows, bullets, track and slides are exposed as shadow parts.',
  {
    setup: ({ s, stage, log, button, el }) => {
      const style = el(
        'style',
        `.parts-${stage.className}::part(arrow) { border: 3px dashed tomato; } .parts-${stage.className}::part(bullet) { outline: 1px solid tomato; }`,
      );
      stage.append(style);
      button('Style the parts', () => {
        s.classList.add(`parts-${stage.className}`);
        log(
          getComputedStyle(s.shadowRoot!.querySelector('.arrow')!)
            .borderTopStyle,
        );
      });
      button('Remove', () => s.classList.remove(`parts-${stage.className}`));
      button('List parts', () =>
        log(
          [
            ...new Set(
              [...s.shadowRoot!.querySelectorAll('[part]')].flatMap((n) =>
                n.getAttribute('part')!.split(' '),
              ),
            ),
          ].join(', '),
        ),
      );
    },
    code: "const style = el('style', `.parts-${stage.className}::part(arrow) { border: 3px dashed tomato; } .parts-${stage.className}::part(bullet) { outline: 1px solid tomato; }`);\nstage.append(style);\nbutton('Style the parts', () => { s.classList.add(`parts-${stage.className}`); log(getComputedStyle(s.shadowRoot!.querySelector('.arrow')!).borderTopStyle); });\nbutton('Remove', () => s.classList.remove(`parts-${stage.className}`));\nbutton('List parts', () => log([...new Set([...s.shadowRoot!.querySelectorAll('[part]')].flatMap((n) => n.getAttribute('part')!.split(' ')))].join(', ')));",
  },
);
