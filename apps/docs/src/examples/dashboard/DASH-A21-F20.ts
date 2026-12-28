import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F20',
  'CSS cascade layers',
  'With cssLayer the built-in styles live in war.reset, war.base, war.theme and war.state, so any unlayered rule added to the shadow root wins over them whatever its specificity. It is off by default.',
  {
    code: "el.cssLayer = true;\n\nconst mine = new CSSStyleSheet();\nmine.replaceSync('div section { border-width: 4px }');\nel.shadowRoot.adoptedStyleSheets = [mine, ...el.shadowRoot.adoptedStyleSheets];",
    async setup({ s, doc, log, toggle }) {
      await s.updateComplete;
      const view = doc.defaultView!;
      const mine = new view.CSSStyleSheet();
      // Less specific than the library rule `.tile`, and first in the order.
      mine.replaceSync('div section { border-width: 4px; }');
      const report = () => {
        const tile = s.shadowRoot!.querySelector('.tile')!;
        log('border width ' + view.getComputedStyle(tile).borderTopWidth);
      };
      s.shadowRoot!.adoptedStyleSheets = [
        mine,
        ...s.shadowRoot!.adoptedStyleSheets,
      ];
      toggle('cssLayer', false, (on) => {
        s.cssLayer = on;
        setTimeout(report, 100);
      });
      report();
    },
  },
);
