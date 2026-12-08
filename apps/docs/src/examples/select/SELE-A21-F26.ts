import { selectDemo } from '../../lib/select-demo-kit.js';

const carriers = ['DHL', 'Express', 'Post'];

export default selectDemo(
  'SELE-A21-F26',
  'Option state API',
  'Disable or hide a carrier from code and read the merged state.',
  {
    options: carriers,
    actions: {
      outage: (el) =>
        (
          el.setOptionDisabled as (v: unknown, d: boolean, r: string) => void
        ).call(el, 'DHL', true, 'Outage'),
      hide: (el) =>
        (el.setOptionHidden as (v: unknown, h: boolean) => void).call(
          el,
          'DHL',
          true,
        ),
      restore: (el) => {
        (el.setOptionDisabled as (v: unknown, d: boolean) => void).call(
          el,
          'DHL',
          false,
        );
        (el.setOptionHidden as (v: unknown, h: boolean) => void).call(
          el,
          'DHL',
          false,
        );
      },
    },
    events: ['war-option-state-change'],
    state: (el) =>
      `DHL: ${JSON.stringify((el.getOptionState as (v: unknown) => unknown).call(el, 'DHL'))}`,
  },
);
