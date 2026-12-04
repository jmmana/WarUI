import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

const modes: Readonly<Record<string, readonly [string, string]>> = {
  'en-US / ltr': ['en-US', 'ltr'],
  'ar-SA / rtl': ['ar-SA', 'rtl'],
  'es-ES / ltr': ['es-ES', 'ltr'],
};

export default ratingExample(
  'RATI-A07-F03',
  'Runtime lang and dir switching',
  'Changing lang and dir on an ancestor updates direction and labels at once while the selected value stays.',
  [choice('mode', 'lang / dir', 'ar-SA / rtl', Object.keys(modes))],
  [['default-value', '4']],
  {
    configure: () => [['default-value', '4']],
    wire: (element, out, values) => {
      const [lang, dir] = modes[String(values.mode)] ?? modes['en-US / ltr']!;
      const parent = element.parentElement;
      parent?.setAttribute('lang', lang);
      parent?.setAttribute('dir', dir);
      const show = () =>
        out(`lang=${lang} dir=${dir} value=${(element as HTMLElement & { value: number }).value}`);
      element.addEventListener('war-change', show);
      show();
    },
  },
);
