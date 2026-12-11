import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A10-F19',
  title: 'Message interpolation, plurals and locale number formatting',
  description:
    "Message templates support named placeholders and plural categories derived from the platform's plural rules. Numbers in resize value text are formatted with the locale's numbering system, for example Arabic-Indic digits where the locale uses them. This makes announcements such as 'Close (3 unsaved changes)' grammatical in every language.",
  expected:
    "The close label changes its plural form as the count changes, including Arabic's six plural categories. aria-valuetext shows the size in the chosen numbering system.",
});
