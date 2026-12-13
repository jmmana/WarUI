import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

const people = [
  { id: 'ada', name: 'Ada Lovelace', kind: 'person', team: 'Core', img: '' },
  { id: 'grace', name: 'Grace Hopper', kind: 'person', team: 'Core', img: '' },
  { id: 'build', name: 'build.sh', kind: 'file', team: 'Tools', img: '' },
  { id: 'lint', name: 'lint', kind: 'command', team: 'Tools', img: '' },
];
export default warAutocompleteExample(
  'AUTO-A05-F20',
  'Error Template with Retry',
  'errorTemplate gets the error and a retry function.',
  [['debounce', '0']],
  {
    setup: (f) => {
      f.textField = 'name';
      f.valueField = 'id';
      f.options = people;
      f.options = [];
      let failed = false;
      f.dataSource = async () => {
        if (!failed) {
          failed = true;
          throw new Error('offline');
        }
        return ['Recovered'];
      };
      f.errorTemplate = (e, retry) => {
        const b = document.createElement('button');
        b.textContent = `${(e as Error).message}: retry`;
        b.addEventListener('click', retry);
        return b;
      };
    },
  },
);
