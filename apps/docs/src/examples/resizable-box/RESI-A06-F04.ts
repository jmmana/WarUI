import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A06-F04',
  'Granular CSS Shadow Parts (`::part()`) for external styling',
  'Exposes documented CSS Shadow Parts (`container`, `content`, `handle`, `handle-e`, `handle-s`, `handle-se`, `badge`) so external stylesheets can customize specific internal regions via standard `::par',
  {
    setup: async (demo) => {
      const { s, log, button, stage, doc } = demo;
      const style = doc.createElement('style');
      style.textContent =
        'war-resizable-box.parts::part(container){border-style:dashed}war-resizable-box.parts::part(handle){background:rgb(250 204 21 / .4)}war-resizable-box.parts::part(content){font-style:italic}';
      stage.append(style);
      button('Style the parts', () => {
        s.classList.toggle('parts');
        log('container, content and handle styled from the page');
      });
    },
    code: "const style = doc.createElement('style');\nstyle.textContent = 'war-resizable-box.parts::part(container){border-style:dashed}war-resizable-box.parts::part(handle){background:rgb(250 204 21 / .4)}war-resizable-box.parts::part(content){font-style:italic}';\nstage.append(style);\nbutton('Style the parts', () => { s.classList.toggle('parts'); log('container, content and handle styled from the page'); });",
  },
);
