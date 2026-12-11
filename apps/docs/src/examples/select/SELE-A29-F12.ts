import { check, selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F12',
  'No eval or String-Compiled Code',
  'The component never calls eval or Function; templates are functions.',
  {
    attributes: [['label', 'No eval or String-Compiled Code']],
    options: ['One', 'Two', 'Three'],
    setup: (element, target) => {
      const ctor = customElements.get('war-select');
      const sources: string[] = [];
      for (
        let proto = ctor?.prototype as object | null;
        proto && proto !== HTMLElement.prototype;
        proto = Object.getPrototypeOf(proto) as object | null
      ) {
        for (const key of Object.getOwnPropertyNames(proto)) {
          const fn = Object.getOwnPropertyDescriptor(proto, key)
            ?.value as unknown;
          if (typeof fn === 'function') sources.push(String(fn));
        }
      }
      const offending = sources.filter((s) =>
        /\beval\s*\(|new\s+Function\s*\(/.test(s),
      );
      check(
        target,
        'no method uses eval or new Function',
        sources.length > 0 && offending.length === 0,
        `${sources.length} methods scanned`,
      );
    },
  },
);
