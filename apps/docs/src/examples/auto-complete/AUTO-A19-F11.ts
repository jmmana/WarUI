import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F11',
  'Swipe dismissal vs results scroll conflict resolution',
  'swipeFromContent whenScrolledToTop lets the results start a dismiss only at the top of the list.',
  [
    ['presentationMode', 'sheet'],
    ['swipeToDismiss', true],
    ['swipeHandle', 'sheet'],
    ['swipeFromContent', 'whenScrolledToTop'],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Barranquilla', 'Cali', 'Lima', 'Quito'];
    },
  },
);
