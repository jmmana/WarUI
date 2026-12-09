import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A05-F06', {
  title: 'Dirty, touched and pristine flags',
  text: 'The group reports whether it changed or was visited.',
  props: { defaultValue: 'free' },
  setup({ element, button }) {
    button('Read flags', () => ({
      dirty: element.dirty,
      touched: element.touched,
    }));
    button('Reset', () => {
      element.reset();
    });
  },
});
