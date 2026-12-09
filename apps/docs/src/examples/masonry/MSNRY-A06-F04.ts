import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A06-F04',
  'CSS shadow-DOM parts and custom properties',
  'Exposes stable ::part selectors and custom properties so that consumers can style internal elements without piercing encapsulation or relying on fragile class names.',
  {
    setup: async (demo) => {
      const { s, button, stage, doc } = demo;
      await s.updateComplete;
      s.replaceChildren();
      s.items = [
        { id: 1, title: 'Styled from outside', height: 90 },
        { id: 2, title: '::part(item)', height: 110 },
        { id: 3, title: '::part(container)', height: 70 },
      ];
      const style = doc.createElement('style');
      style.textContent =
        'war-masonry.parts::part(item){border-style:dashed;border-width:2px}war-masonry.parts::part(container){outline:1px dotted gray}';
      stage.append(style);
      button('Apply ::part rules', () => s.classList.toggle('parts'));
    },
    code: "await s.updateComplete;\ns.replaceChildren();\ns.items = [{ id: 1, title: 'Styled from outside', height: 90 }, { id: 2, title: '::part(item)', height: 110 }, { id: 3, title: '::part(container)', height: 70 }];\nconst style = doc.createElement('style');\nstyle.textContent = 'war-masonry.parts::part(item){border-style:dashed;border-width:2px}war-masonry.parts::part(container){outline:1px dotted gray}';\nstage.append(style);\nbutton('Apply ::part rules', () => s.classList.toggle('parts'));",
  },
);
