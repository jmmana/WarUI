import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F08',
  'Event order inspector',
  'Every event carries a growing sequence number.',
  {
    options: plain,

    setup: (el, target) => {
      const out = target.ownerDocument.createElement('pre');
      target.append(out);
      (
        el.on as (
          n: string,
          h: (e: CustomEvent<{ sequence?: number } | undefined>) => void,
        ) => void
      ).call(el, '*', (e) => {
        out.textContent =
          `${out.textContent}#${e.detail?.sequence ?? '-'} ${e.type}\n`
            .split('\n')
            .slice(-8)
            .join('\n');
      });
    },
  },
);
