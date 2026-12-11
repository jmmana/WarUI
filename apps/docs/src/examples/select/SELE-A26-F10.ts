import { selectMergeProps } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F10',
  'Prop getter composition and handler opt-out',
  'Handlers chain; a user handler can stop the internal one.',
  {
    attributes: [['label', 'Prop getter composition and handler opt-out']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const log: string[] = [];
        const m = selectMergeProps(
          { onClick: () => log.push('internal') },
          {
            onClick: (e: { preventInternal?: boolean }) => {
              log.push('user');
              e.preventInternal = true;
            },
          },
        );
        (m.onClick as (e: object) => void)({});
        return log.join(' > ');
      })(),
  },
);
