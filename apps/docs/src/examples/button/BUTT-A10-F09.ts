import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn, setProps } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A10-F09',
  title: 'State data attributes as styling hooks',
  description:
    'The base part reflects data-state, data-loading, data-pressed, data-size, data-intent and data-variant.',
  expectedBehavior: 'The log lists the live attributes after each toggle.',
  markup: `<war-button intent="danger" size="lg">Delete</war-button><war-button>Toggle loading</war-button>`,
  setup(stage, log) {
    const [target, toggle] = buttonsIn(stage);
    const read = () => {
      const base = target?.shadowRoot?.querySelector('[part=base]');
      log(
        [...(base?.attributes ?? [])]
          .filter((a) => a.name.startsWith('data-'))
          .map((a) => `${a.name}=${a.value}`)
          .join(' '),
      );
    };
    toggle?.addEventListener('click', () => {
      setProps(target, {
        loading: !(target as HTMLElement & { loading: boolean }).loading,
      });
      setTimeout(read, 50);
    });
    setTimeout(read, 50);
  },
});
