import { liveLanguage } from '../../lib/dashboard-language-example.js';
import { getMessageCategory } from '@warlockcode/warui/components/dashboard-layout/dashboard-language';
export default liveLanguage(
  'DASH-A22-F01',
  'Every text of the dashboard',
  'Pick a key to outline where its text is used; strings with no control show a badge.',
  {
    code: '{}',
    setup({ s, language, doc, select, toggle, panel }) {
      const table = doc.createElement('table');
      const badge = doc.createElement('strong');
      let category = 'all';
      let isAriaShown = true;
      let isOutlined = true;
      const show = (key: string, text: string) => {
        const root = s.shadowRoot!;
        for (const node of root.querySelectorAll<HTMLElement>('*'))
          node.style.removeProperty('outline');
        // A `{name}` of the template stands for whatever filled it.
        const pattern = new RegExp(
          `^${text
            .split(/\{\w+\}/)
            .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
            .join('.+')}$`,
        );
        const isHit = (node: Element) =>
          [
            node.getAttribute('aria-label'),
            node.getAttribute('aria-roledescription'),
            node.childElementCount ? null : node.textContent?.trim(),
          ].some((value) => value && pattern.test(value));
        const hits = [...root.querySelectorAll<HTMLElement>('*')].filter(isHit);
        if (isOutlined)
          for (const node of hits)
            node.style.setProperty('outline', '2px dashed currentcolor');
        badge.textContent = hits.length
          ? `${key}: ${hits.length} on screen`
          : `${key}: ${getMessageCategory(key)} only`;
      };
      const draw = () => {
        const rows = Object.entries(language.getMessages())
          .filter(
            ([key]) =>
              category === 'all' || getMessageCategory(key) === category,
          )
          .filter(([key]) => isAriaShown || getMessageCategory(key) !== 'aria')
          .map(([key, message]) => {
            const row = doc.createElement('tr');
            const head = doc.createElement('th');
            head.scope = 'row';
            const button = doc.createElement('button');
            button.type = 'button';
            button.textContent = key;
            const text =
              typeof message === 'string' ? message : JSON.stringify(message);
            button.addEventListener('click', () => show(key, text));
            head.append(button);
            const cell = doc.createElement('td');
            cell.textContent = text;
            row.append(head, cell);
            return row;
          });
        table.replaceChildren(...rows);
      };
      select(
        'Category',
        ['all', 'chrome', 'tooltip', 'announcement', 'aria'],
        'all',
        (value) => {
          category = value;
          draw();
        },
      );
      toggle('Show ARIA-only strings', true, (value) => {
        isAriaShown = value;
        draw();
      });
      toggle(
        'Highlight element for selected key',
        true,
        (value) => (isOutlined = value),
      );
      panel().append(badge, table);
      draw();
    },
  },
);
