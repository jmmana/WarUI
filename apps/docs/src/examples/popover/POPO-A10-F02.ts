import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A10-F02',
  'React integration',
  'Controlled and uncontrolled open state like the React wrapper props; strict mode double updates are safe.',
  {
    attributes: [['content', 'React popover']],
    setup: ({ pop, stage, el, button, log }) => {
      let state = false;
      let controlled = true;
      const out = el('output');
      stage.append(out);
      const sync = () => {
        if (controlled && pop.open !== state) pop.open = state;
        out.textContent = `state.open = ${state}, element.open = ${pop.open}`;
      };
      pop.addEventListener('war-open-change', (event) => {
        const next = (event as CustomEvent<{ open: boolean }>).detail.open;
        if (controlled) state = next;
        sync();
      });
      button('setState(open)', () => {
        state = !state;
        sync();
        sync(); // strict mode renders twice
      });
      const mode = button('controlled', () => {
        controlled = !controlled;
        mode.textContent = controlled ? 'controlled' : 'uncontrolled';
        sync();
      });
      sync();
    },
    code: "// <WarPopover open={open} onOpenChange={(e) => setOpen(e.detail.open)} ref={ref} />\\npop.open = state;\\npop.addEventListener('war-open-change', (e) => setState(e.detail.open));",
  },
);
