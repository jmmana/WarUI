import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A06-F10',
  'Command and action registry',
  'Commands appear according to the current context.',
  {
    setup: ({ drop }) => {
      const commands = [
        { id: 'copy', label: 'Copy', when: () => true },
        { id: 'paste', label: 'Paste', when: () => hasClip },
      ];
      let hasClip = false;
      const rebuild = () => {
        drop.items = commands.filter((c) => c.when());
      };
      rebuild();
      drop.addEventListener('war-select', (event) => {
        if ((event as CustomEvent<{ id: string }>).detail.id === 'copy') {
          hasClip = true;
          rebuild();
        }
      });
    },
    code: "const commands = [\n  { id: 'copy', label: 'Copy', when: () => true },\n  { id: 'paste', label: 'Paste', when: () => hasClip },\n];\nlet hasClip = false;\nconst rebuild = () => { drop.items = commands.filter((c) => c.when()); };\nrebuild();\ndrop.addEventListener('war-select', (event) => {\n  if ((event as CustomEvent<{ id: string }>).detail.id === 'copy') { hasClip = true; rebuild(); }\n});",
  },
);
