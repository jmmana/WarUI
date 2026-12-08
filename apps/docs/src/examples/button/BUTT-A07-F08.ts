import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A07-F08',
  title: 'Controlled toggle group',
  description:
    'With controlled, clicks only request a change and the host decides.',
  expectedBehavior: 'The request is logged and the host applies it.',
  markup: `<war-button-group label="View" mode="single" value="Day" controlled><war-button>Day</war-button><war-button>Week</war-button><war-button>Month</war-button></war-button-group>`,
  setup(stage, log) {
    const group = stage.querySelector('war-button-group') as HTMLElement & {
      value?: unknown;
    };
    group.addEventListener('war-change-request', (event) => {
      const { value } = (event as CustomEvent<{ value: unknown }>).detail;
      group.value = value;
      log(`host applied ${String(value)}`);
    });
  },
});
