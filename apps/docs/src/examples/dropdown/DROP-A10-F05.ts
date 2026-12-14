import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A10-F05',
  'Blazor integration',
  'Model values and render fragments bind without manual interop: the model panel shows the same label as the trigger.',
  {
    attributes: [
      ['selectable', ''],
      ['placeholder', 'Blazor'],
    ],
    setup: ({ drop, stage, el, button, log }) => {
      drop.itemTemplate = (item) => `@(item.Label) (${item.id})`;
      const out = el('output', 'Model.Selected = null');
      stage.append(out);
      drop.addEventListener('war-change', () => {
        void drop.updateComplete.then(() => {
          out.textContent = `Model.Selected = ${drop.value}, trigger = ${drop.selectedLabel}`;
        });
      });
      button('@bind-Value = "new"', () => {
        drop.value = 'new';
      });
    },
    code: "drop.itemTemplate = (item) => `@(item.Label) (${item.id})`; // RenderFragment<TItem>\ndrop.addEventListener('war-change', () => model.Selected = drop.value); // EventCallback",
  },
);
