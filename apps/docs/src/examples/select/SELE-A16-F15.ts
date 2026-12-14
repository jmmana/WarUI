import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A16-F15',
  title: 'Reserved helper space to prevent layout shift',
  description:
    'reserve-message keeps room for the hint and error line, so showing an error moves nothing.',
  attributes: [
    ['reserve-message', true],
    ['required', true],
  ],
  setup(element, target) {
    const button = target.ownerDocument.createElement('button');
    button.type = 'button';
    button.textContent = 'Toggle error';
    button.addEventListener('click', () => {
      Object.assign(element, { error: element.error ? '' : 'Pick a fruit' });
    });
    target.append(button);
  },
});
