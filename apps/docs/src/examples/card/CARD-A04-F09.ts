import { cardExample, choice } from '../../lib/card-example.js';

const aligns = ['', 'start', 'center', 'end'];

export default cardExample({
  featureId: 'CARD-A04-F09',
  title: 'Content alignment within regions',
  expectedBehavior:
    'Header, body, footer and actions move to the chosen alignment independently; start and end follow the writing direction.',
  controls: [
    choice('align', 'align', 'center', aligns),
    choice('header-align', 'headerAlign', '', aligns),
    choice('content-align', 'contentAlign', '', aligns),
    choice('footer-align', 'footerAlign', '', aligns),
    choice('actions-align', 'actionsAlign', '', aligns),
  ],
  attributes: { heading: 'Spring sale', subtitle: 'Ends Sunday' },
  markup:
    '<p>Up to 40 percent off selected trail gear.</p><span slot="footer">Free returns</span><button slot="actions">Shop now</button>',
});
