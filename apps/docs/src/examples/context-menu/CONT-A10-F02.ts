import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A10-F02',
  'React 18 and 19 component',
  'onSelect style callbacks fire once per choice, also when a StrictMode double mount adds the listener twice and cleans up one.',
  {
    attributes: [],
    setup: ({ menu, area, stage, el, button, log }) => {
      let count = 0;
      const out = el('output', 'onSelect calls: 0');
      stage.append(out);
      const mount = () => {
        const handler = () => {
          count += 1;
          out.textContent = `onSelect calls: ${count}`;
        };
        menu.addEventListener('war-select', handler);
        return () => menu.removeEventListener('war-select', handler);
      };
      // StrictMode: mount, cleanup, mount again
      const cleanup = mount();
      cleanup();
      mount();
      button(
        'open and choose Copy',
        () => void menu.openAt(100, 200).then(() => menu.activateItem('copy')),
      );
    },
    code: "useEffect(() => {\\n  menu.addEventListener('war-select', onSelect);\\n  return () => menu.removeEventListener('war-select', onSelect); // StrictMode safe\\n}, []);",
  },
);
