import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A03-F03',
  'Tabs inside panes',
  'A pane can host war-tabs, which keeps its own selection while the pane resizes.',
  {
    setup: ({ s, log, button, el }) => {
      const tabs = el('war-tabs', '', {
        'data-title': 'Panels',
        value: 'log',
      }) as HTMLElement & { value: string };
      for (const name of ['log', 'problems'])
        tabs.append(
          el('war-tab', name, { slot: 'tab', value: name }),
          el('war-tab-panel', `The ${name} panel`, { value: name }),
        );
      s.lastElementChild!.replaceWith(tabs);
      button('Select problems', () => {
        tabs.value = 'problems';
        log(`tab ${tabs.value}`);
      });
      button('Resize', async () => {
        s.nudge(0, 60);
        await s.updateComplete;
        log(`tab still ${tabs.value}`);
      });
    },
    code: "const tabs = el('war-tabs', '', { 'data-title': 'Panels', value: 'log' }) as HTMLElement & { value: string };\nfor (const name of ['log', 'problems']) tabs.append(el('war-tab', name, { slot: 'tab', value: name }), el('war-tab-panel', `The ${name} panel`, { value: name }));\ns.lastElementChild!.replaceWith(tabs);\nbutton('Select problems', () => { tabs.value = 'problems'; log(`tab ${tabs.value}`); });\nbutton('Resize', async () => { s.nudge(0, 60); await s.updateComplete; log(`tab still ${tabs.value}`); });",
  },
);
