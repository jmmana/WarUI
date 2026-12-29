import { liveLanguage } from '../../lib/dashboard-language-example.js';

export default liveLanguage(
  'DASH-A22-F14',
  'Arrows follow the screen',
  'In rtl, the left arrow moves a grabbed panel left and its column number grows.',
  {
    code: "{ keyboardArrowMapping: 'visual' }",
    options: () => ({ dir: 'rtl' }),
    setup({ s, language, select, watch, panel }) {
      const where = panel();
      select('dir', ['rtl', 'ltr'], 'rtl', (value) =>
        language.setDir(value as 'rtl'),
      );
      select('Arrow mapping', ['visual', 'logical'], 'visual', (value) =>
        language.setOptions({ keyboardArrowMapping: value as 'logical' }),
      );
      s.addEventListener('war-layout-change', (event) => {
        const { layout, id } = (
          event as CustomEvent<{
            layout: { id: string; x: number }[];
            id?: string;
          }>
        ).detail;
        const panel = layout.find((p) => p.id === id);
        const box = s
          .shadowRoot!.querySelector(`.tile[data-id="${id}"]`)
          ?.getBoundingClientRect();
        if (panel)
          where.textContent = `logical column ${panel.x + 1}, physical x ${Math.round(box?.left ?? 0)}`;
      });
      watch('war-drag-end');
    },
  },
);
