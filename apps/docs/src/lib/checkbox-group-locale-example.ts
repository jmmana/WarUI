import {
  checkboxGroupArea,
  type CheckboxGroupDemo,
  type CheckboxGroupDemoContext,
} from './checkbox-group-demo.js';

type Setup = (context: CheckboxGroupDemoContext) => void | Promise<void>;
const demo = (
  title: string,
  description: string,
  api: string,
  setup: Setup,
): CheckboxGroupDemo => ({ title, description, api, setup });

const demos = [
  demo(
    'Right-to-left',
    'Layout and horizontal arrow keys mirror.',
    'dir',
    ({ group, button }) => {
      group.dir = 'rtl';
      group.roving = true;
      group.orientation = 'horizontal';
      button('Toggle direction', () => {
        group.dir = group.dir === 'rtl' ? 'ltr' : 'rtl';
      });
    },
  ),
  demo(
    'Translatable strings',
    'Override any built-in message.',
    'messages',
    ({ group }) => {
      group.showSelectAll = true;
      group.messages = { checkboxGroupSelectAll: 'Tout sélectionner' };
    },
  ),
  demo(
    'Number formatting',
    'Counts follow a locale that can differ from the page.',
    'numberLocale, numberOptions',
    ({ group, button }) => {
      group.counts = true;
      group.numberLocale = 'de';
      button('Compact notation', () => {
        group.numberOptions = { notation: 'compact' };
      });
    },
  ),
  demo(
    'Dates and calendars',
    'Option dates use the locale, time zone and calendar.',
    'dateFormat, timeZone, calendar',
    ({ group, button }) => {
      group.options = [
        { value: 'a', label: 'Release', date: '2030-03-05T12:00:00Z' },
      ];
      group.timeZone = 'UTC';
      button('Hijri calendar', () => {
        group.calendar = 'islamic-umalqura';
        group.numberLocale = 'ar-SA';
      });
      button('Relative', () => void (group.dateFormat = 'relative'));
    },
  ),
  demo(
    'Bidirectional text',
    'Mixed-direction labels are isolated and truncated in the middle.',
    'truncate',
    ({ group, button }) => {
      group.options = [
        { value: 'a', label: 'تنبيهات WarUI Enterprise 2030' },
        { value: 'b', label: 'Quarterly security and compliance digest' },
      ];
      button('Truncate', () => void (group.truncate = 18));
    },
  ),
  demo(
    'Numbering systems',
    'Display native digits while data stays numeric.',
    'numberingSystem',
    ({ group, button }) => {
      group.counts = true;
      for (const system of ['arab', 'deva', 'latn'])
        button(system, () => void (group.numberingSystem = system));
    },
  ),
  demo(
    'Plural messages',
    'Count labels use the plural category of the locale.',
    'messages (plural)',
    ({ group }) => {
      group.counts = true;
      group.lang = 'pl';
      group.messages = {
        checkboxGroupResults: {
          type: 'plural',
          argument: 'count',
          variants: {
            one: '# wynik',
            few: '# wyniki',
            many: '# wyników',
            other: '# wyniku',
          },
        },
      };
    },
  ),
  demo(
    'Run-time locale switch',
    'Language changes keep selection and focus.',
    'lang',
    ({ group, button }) => {
      group.showSelectAll = true;
      group.counts = true;
      for (const lang of ['en', 'es'])
        button(lang, () => void (group.lang = lang));
    },
  ),
  demo(
    'Currency and units',
    'Amounts use the locale form of a currency or unit.',
    'currency, unit',
    ({ group, button }) => {
      group.options = [{ value: 'a', label: 'Delivery', amount: 12.5 }];
      group.numberLocale = 'de';
      button('Euros', () => {
        group.currency = 'EUR';
      });
      button('Kilometres', () => {
        group.currency = '';
        group.unit = 'kilometer';
      });
    },
  ),
  demo(
    'Locale-aware sorting',
    'Labels sort by the rules of the group language.',
    'sort',
    ({ group, button }) => {
      group.lang = 'sv';
      group.options = ['Öl', 'Apelsin', 'Zebra'];
      for (const sort of ['none', 'asc', 'desc'] as const)
        button(sort, () => void (group.sort = sort));
    },
  ),
  demo(
    'Pseudo-locale',
    'Lengthened, mirrored text exposes clipping.',
    'pseudoLocale',
    ({ group, button }) => {
      group.showSelectAll = true;
      button('Toggle pseudo-locale', () => {
        group.pseudoLocale = !group.pseudoLocale;
      });
    },
  ),
  demo(
    'Vertical and complex scripts',
    'Vertical writing and taller line heights.',
    'writing',
    ({ group }) => {
      group.lang = 'ja';
      group.options = ['お知らせ', 'セキュリティ'];
      group.writing = 'vertical';
    },
  ),
];

export const checkboxGroupLocaleExample = checkboxGroupArea('A07', demos);
