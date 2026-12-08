import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A06-F06',
  'State attributes for styling',
  'data-state and aria-current let CSS follow the state.',
  {
    setup: ({ d, stage, log, button, el }) => {
      stage.append(
        el(
          'style',
          'war-anchor[data-state="active"]{outline:2px dashed;outline-offset:4px}',
        ),
      );
      button('Read data-state', () => log(d.dataset.state));
    },
    code: "stage.append(el('style', 'war-anchor[data-state=\"active\"]{outline:2px dashed;outline-offset:4px}'));\nbutton('Read data-state', () => log(d.dataset.state));",
  },
);
