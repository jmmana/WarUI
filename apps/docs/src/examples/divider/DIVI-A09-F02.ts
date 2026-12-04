import {
  choice,
  mountDivider,
  panel,
  reliabilityExample,
  slider,
} from '../../lib/divider-reliability-example.js';

export default reliabilityExample(
  'DIVI-A09-F02',
  'Large data sets',
  'Choose a data size and a method. The divider draws at most max-points entries and reports what is summarised.',
  'maxPoints / sampling',
  'Summaries are available as text in a status region that states how many entries are shown and how accurate the method is.',
  [
    slider('size', 'Entries', 100000, 0, 1000000),
    choice('method', 'Method', 'aggregate', ['window', 'sample', 'aggregate']),
  ],
  (target, { size, method }) => {
    const view = mountDivider(target, {
      items: Array.from({ length: Number(size) }, (_, at) => `Part ${at + 1}`),
      maxPoints: 20,
      sampling: String(method),
    });
    const output = panel(target, 'Summary');
    void view.updateComplete.then(() => {
      const { total, shown, hidden, summarized, accuracy } = view.limitInfo;
      output.value = `${shown} of ${total} shown, ${hidden} hidden, summarised: ${summarized}\n${accuracy}`;
    });
  },
  '<war-divider max-points="20" sampling="aggregate"></war-divider>\n<script>document.querySelector("war-divider").items = bigList;</script>',
);
