import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A11-F21',
  title: 'Type-safe item values and generics',
  expected:
    'Switching mode changes the inferred value type between T | null and T[]. Introducing a typo produces a compile error in the panel.',
  controls: [
    choice('type', 'mode', 'single', ['single', 'multiple']),
    check('typo', 'Introduce typo'),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.items = [{ value: 'intro', header: 'Intro', content: 'Typed' }];
    const inferred =
      values.type === 'multiple'
        ? "('intro' | 'billing')[]"
        : "'intro' | 'billing' | null";
    const value = values.type === 'multiple' ? "['intro']" : "'intro'";
    log(
      [
        `const props = defineWarAccordion({ mode: '${String(values.type)}', items, value: ${values.typo ? "'intro-typo'" : value} });`,
        `// onValueChange: (value: ${inferred}) => void`,
        values.typo
          ? '// error TS2322: Type \'"intro-typo"\' is not assignable to type \'"intro" | "billing" | null\'.'
          : '// ok',
      ].join('\n'),
    );
  },
});
