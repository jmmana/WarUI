import { check, selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A30-F27',
  'State change stream and inspector',
  'Changes arrive as events that an inspector can list.',
  {
    attributes: [['label', 'State change stream and inspector']],
    options: ['One', 'Two', 'Three'],
    setup: (element, target) => {
      const stream: string[] = [];
      for (const name of ['war-open', 'war-change', 'war-close'])
        element.addEventListener(name, () => stream.push(name));
      element.show();
      element.setValue('Two');
      element.hide();
      void new Promise((resolve) => setTimeout(resolve, 60)).then(() => {
        check(
          target,
          'open, change and close are streamed in order',
          stream.join() === 'war-open,war-change,war-close',
          stream.join(),
        );
      });
    },
  },
);
