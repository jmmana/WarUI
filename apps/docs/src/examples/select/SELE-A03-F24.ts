import { selectDemo } from '../../lib/select-demo-kit.js';

const topics = [
  'Accessibility',
  'Design',
  'Testing',
  'Performance',
  'Security',
  'Docs',
];

export default selectDemo(
  'SELE-A03-F24',
  'Localised and RTL Tag Display',
  'Remove, overflow and summary texts follow the locale and direction.',
  {
    attributes: [
      ['label', 'Topics'],
      ['multiple', true],
    ],
    options: topics,
    props: { value: topics, maxTags: 2 },
    actions: {
      español: (el) => {
        el.dir = 'ltr';
        el.locale = 'es';
        el.messages = {
          remove: 'Quitar {label}',
          more: '+{count} más',
          moreSelected: '{count} seleccionados más',
        };
      },
      العربية: (el) => {
        el.dir = 'rtl';
        el.locale = 'ar-EG';
        el.messages = { remove: 'إزالة {label}', more: '+{count}' };
      },
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
