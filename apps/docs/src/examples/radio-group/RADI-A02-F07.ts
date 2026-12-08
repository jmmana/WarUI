import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A02-F07', {
  title: 'Change events and cancelation',
  text: 'war-before-change can cancel a choice; war-change reports it.',
  setup({ element, show, watch }) {
    watch('war-change');
    element.addEventListener('war-before-change', (event) => {
      if ((event as CustomEvent<{ value: string }>).detail.value !== 'business')
        return;
      event.preventDefault();
      show('Business was cancelled');
    });
  },
});
