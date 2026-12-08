import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A03-F16',
  'Cancellable Tag Removal',
  'Removing Basil asks for confirmation by vetoing the first attempt.',
  {
    attributes: [multi],
    options: plain,
    props: { value: ['Basil'] },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    setup: (el) => {
      let armed = false;
      el.addEventListener('war-before-remove', (event) => {
        if (!armed) event.preventDefault();
        armed = !armed;
      });
    },
  },
);
