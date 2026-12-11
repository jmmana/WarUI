import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A07-F11',
  'Language and direction detection from content',
  'detectLanguage tags every card with a language guessed from its script.',
  {
    attributes: [['detect-language', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      s.querySelectorAll('article')[0].textContent = 'こんにちは';
      s.querySelectorAll('article')[1].textContent = 'Привет';
      s.layout();
      log(
        [...s.querySelectorAll('article')]
          .slice(0, 3)
          .map((a) => a.getAttribute('lang') ?? '-')
          .join(', '),
      );
    },
    code: "await s.updateComplete;\ns.layout();\ns.querySelectorAll('article')[0].textContent = '\u3053\u3093\u306b\u3061\u306f';\ns.querySelectorAll('article')[1].textContent = '\u041f\u0440\u0438\u0432\u0435\u0442';\ns.layout();\nlog([...s.querySelectorAll('article')].slice(0, 3).map((a) => a.getAttribute('lang') ?? '-').join(', '));",
  },
);
