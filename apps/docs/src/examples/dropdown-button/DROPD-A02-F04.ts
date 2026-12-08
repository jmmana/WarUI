import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A02-F04',
  'Action with loading state',
  'While the primary action runs, the button shows it is busy and ignores clicks.',
  {
    setup: ({ d, button }) => {
      d.split = true;
      d.loadingLabel = 'Saving…';
      d.primaryAction = () => new Promise((done) => setTimeout(done, 1500));
      button('Run the primary action', () => d.runPrimary());
    },
    code: "d.split = true;\nd.loadingLabel = 'Saving…';\nd.primaryAction = () => new Promise((done) => setTimeout(done, 1500));\nbutton('Run the primary action', () => d.runPrimary());",
  },
);
