import { warMasonryExample, summary } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A08-F04',
  'Blazor component and JS interop',
  'WarMasonry renders its items as ChildContent and maps LayoutAsync, AppendItemsAsync, RemoveItemAsync and ReorderAsync to the element methods through JS interop. Each button runs the element method the C# method calls.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      const calls: Record<string, () => unknown> = {
        LayoutAsync: () => s.layout(),
        AppendItemsAsync: () =>
          s.appendItems([
            { id: `c${Date.now()}`, title: 'From C#', height: 90 },
          ]),
        RemoveItemAsync: () => s.removeItem('1'),
        ReorderAsync: () => s.reorder(0, 2),
      };
      for (const [csharp, run] of Object.entries(calls))
        button(csharp, () => {
          run();
          s.layout();
          log(`${csharp} -> ${summary(s)}`);
        });
    },
    code: "await s.updateComplete;\ns.layout();\nconst calls = { LayoutAsync: () => s.layout(), AppendItemsAsync: () => s.appendItems([{ id: 'c' + Date.now(), title: 'From C#', height: 90 }]), RemoveItemAsync: () => s.removeItem('1'), ReorderAsync: () => s.reorder(0, 2) };\nfor (const [csharp, run] of Object.entries(calls)) button(csharp, () => { run(); s.layout(); log(csharp + ' -> ' + summary(s)); });",
  },
);
