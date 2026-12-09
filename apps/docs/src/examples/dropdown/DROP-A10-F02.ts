import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A10-F02',
  'React integration',
  'Controlled and uncontrolled open state, like the React wrapper props: the state panel follows the dropdown and strict-mode double calls are safe.',
  {
    attributes: [['placeholder', 'React']],
    setup: ({ drop, stage, el, button, log }) => {
      let state = false; // React state
      let controlled = true;
      const panel = el('output', 'state.open = false');
      stage.append(panel);
      const sync = () => {
        if (controlled && drop.open !== state) drop.open = state;
        panel.textContent = `state.open = ${state}, element.open = ${drop.open}`;
      };
      drop.addEventListener('war-open-change', (event) => {
        // onOpenChange: the wrapper asks the parent to update its state
        const next = (event as CustomEvent<{ open: boolean }>).detail.open;
        if (controlled) state = next;
        sync();
      });
      button('setState(open)', () => {
        state = !state;
        state = state; // strict mode runs the update twice: same result
        sync();
      });
      const mode = button('controlled', () => {
        controlled = !controlled;
        mode.textContent = controlled ? 'controlled' : 'uncontrolled';
        sync();
      });
      sync();
    },
    code: "// <WarDropdown open={open} onOpenChange={(e) => setOpen(e.detail.open)} ref={ref} />\ndrop.open = state;\ndrop.addEventListener('war-open-change', (e) => setState(e.detail.open));",
  },
);
