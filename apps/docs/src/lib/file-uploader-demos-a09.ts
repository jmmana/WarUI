import type { Demo } from './file-uploader-example.js';
import { formatBytes, plural } from '@warlockcode/warui';
import { number, sample, select } from './file-uploader-samples.js';

const files = (): File[] => [
  sample('report.pdf', 1_536_000, 'application/pdf'),
  sample('photo.png', 48_000, 'image/png'),
];
const addFiles: Demo['actions'] = [
  {
    label: 'Add files',
    run: ({ el }) => {
      el.addFiles(files());
    },
  },
];
const ES = {
  fileBrowse: 'Elegir archivos',
  fileDrop: 'o suéltalos aquí',
  fileClear: 'Quitar todos',
  fileDone: 'Listo',
};
const LOCALES = ['en', 'es', 'de', 'ar', 'hi'] as const;

export const demosA09: Record<string, Demo> = {
  'FILEU-A09-F01': {
    controls: [select('dir', 'Direction', ['ltr', 'rtl', 'auto'])],
    props: (v) => ({ dir: String(v.dir) }),
    setup: ({ el }) => {
      el.addFiles(files());
      el.updateItem(el.items[0]?.id ?? '', {
        status: 'uploading',
        progress: 40,
      });
    },
  },
  'FILEU-A09-F02': {
    controls: [select('lang', 'Language', ['en', 'es', 'custom'])],
    props: (v) =>
      v.lang === 'es'
        ? { messages: ES }
        : v.lang === 'custom'
          ? {
              messages: {
                fileBrowse: 'Pick files',
                fileDrop: 'or drag them over',
              },
            }
          : {},
    actions: [
      ...addFiles,
      {
        label: 'setMessages({ fileClear })',
        run: ({ el }) => {
          el.setMessages({ fileClear: 'Empty list' });
        },
      },
    ],
  },
  'FILEU-A09-F03': {
    controls: [
      select('locale', 'Locale', LOCALES),
      select('units', 'Units', ['si', 'binary']),
    ],
    props: (v) => ({ locale: String(v.locale), sizeUnits: v.units as 'si' }),
    actions: addFiles,
  },
  'FILEU-A09-F04': {
    controls: [
      select('format', 'Format', ['short', 'medium', 'long', 'relative']),
      select('zone', 'Time zone', ['UTC', 'America/Mexico_City', 'Asia/Tokyo']),
    ],
    props: (v) => ({
      showDates: true,
      dateFormat: v.format as 'short',
      timeZone: String(v.zone),
    }),
    actions: [
      {
        label: 'Add files',
        run: ({ el }) => {
          el.addFiles([
            new File(['x'], 'today.txt', {
              lastModified: Date.now() - 3 * 3_600_000,
            }),
            new File(['x'], 'old.txt', {
              lastModified: Date.UTC(2024, 0, 15, 12),
            }),
          ]);
        },
      },
    ],
  },
  'FILEU-A09-F05': {
    controls: [
      select('name', 'Name', [
        'invoice-2024.pdf',
        'فاتورة-2024.pdf',
        'report ‏(final).docx',
        'עברית-english-12.txt',
      ]),
    ],
    props: () => ({ truncate: 'middle', maxNameLength: 18 }),
    actions: [
      {
        label: 'Add file',
        run: ({ el, v }) => {
          el.addFiles([sample(String(v.name))]);
        },
      },
    ],
  },
  'FILEU-A09-F06': {
    controls: [
      select('name', 'Name', [
        'café-menu-del-día-especial-fin-de-semana.txt',
        '日本語のとても長いファイル名のサンプル.txt',
        '😀-emoji-name.txt',
      ]),
    ],
    props: () => ({ normalizeName: true, maxNameLength: 24 }),
    actions: [
      {
        label: 'Add file',
        run: ({ el, v }) => {
          el.addFiles([sample(String(v.name))]);
        },
      },
    ],
  },
  'FILEU-A09-F07': {
    controls: [
      number('count', 'Count', 3, 0, 120),
      select('locale', 'Language', ['en', 'ru', 'ar', 'ja']),
    ],
    setup: ({ el, v, log }) => {
      const forms: Record<string, Record<string, string>> = {
        en: { one: '{count} file selected', other: '{count} files selected' },
        ru: {
          one: '{count} файл',
          few: '{count} файла',
          many: '{count} файлов',
          other: '{count} файла',
        },
        ar: {
          zero: 'لا ملفات',
          one: 'ملف واحد',
          two: 'ملفان',
          few: '{count} ملفات',
          many: '{count} ملفًا',
          other: '{count} ملف',
        },
        ja: { other: '{count} 個のファイル' },
      };
      const text = plural(
        Number(v.count),
        forms[String(v.locale)] ?? {},
        String(v.locale),
      );
      el.setMessages({ fileList: text });
      log(text);
    },
    actions: addFiles,
  },
  'FILEU-A09-F08': {
    controls: [select('system', 'Digits', ['latn', 'arab', 'deva', 'thai'])],
    props: (v) => ({ locale: 'en', numberingSystem: String(v.system) }),
    actions: addFiles,
    setup: ({ log, v }) => {
      log(
        `1536000 B -> ${formatBytes(1_536_000, { locale: 'en', numberingSystem: String(v.system) })} (value stays 1536000)`,
      );
    },
  },
  'FILEU-A09-F09': {
    controls: [select('locale', 'Locale', LOCALES)],
    props: (v) => ({
      locale: String(v.locale),
      dir: v.locale === 'ar' ? 'rtl' : 'ltr',
      ...(v.locale === 'es' ? { messages: ES } : {}),
    }),
    actions: [
      ...addFiles,
      {
        label: 'Uploads continue after switching',
        run: ({ el }) => {
          el.updateItem(el.items[0]?.id ?? '', {
            status: 'uploading',
            progress: 50,
          });
        },
      },
    ],
    events: ['files-add'],
  },
  'FILEU-A09-F10': {
    controls: [select('lang', 'Language', ['en', 'es'])],
    props: (v) => ({
      accept: '.pdf,image/*',
      showTypes: true,
      typeNames:
        v.lang === 'es'
          ? { '.pdf': 'Documento PDF', 'image/*': 'Imágenes' }
          : { '.pdf': 'PDF document', 'image/*': 'Images' },
    }),
  },
  'FILEU-A09-F11': {
    controls: [select('mode', 'Pseudo mode', ['on', 'off'])],
    props: (v) => ({ pseudoLocale: v.mode === 'on' }),
    actions: addFiles,
  },
  'FILEU-A09-F12': {
    controls: [select('region', 'Region', ['EU', 'US', 'MX'])],
    props: (v) => {
      const rules = {
        EU: {
          maxSize: 5_000_000,
          hint: 'EU: files up to 5 MB. Personal data needs consent.',
        },
        US: { maxSize: 25_000_000, hint: 'US: files up to 25 MB.' },
        MX: {
          maxSize: 10_000_000,
          hint: 'MX: archivos hasta 10 MB; el nombre no puede tener acentos.',
          namePattern: '^[\\x00-\\x7F]+$',
        },
      }[v.region as 'EU'];
      return rules;
    },
    actions: [
      {
        label: 'Add 8 MB "señal.pdf"',
        run: ({ el }) => {
          el.addFiles([sample('señal.pdf', 8_000_000)]);
        },
      },
    ],
  },
};
