import { alertArea } from './alert-feature-example.js';

export const alertI18nExample = alertArea('A09', [
  {
    title: 'RTL mirroring',
    text: 'dir=rtl mirrors icon, close and actions.',
    message: 'تم الحفظ',
    setup: ({ alert, button }) => {
      alert.closable = true;
      alert.primaryAction = { id: 'ok', label: 'حسنا' };
      button('Toggle direction', () => {
        alert.dir = alert.dir === 'rtl' ? 'ltr' : 'rtl';
      });
    },
  },
  {
    title: 'Logical spacing',
    text: 'Accent and gaps follow the writing direction.',
    message: 'Logical edges.',
    setup: ({ alert, button }) => {
      alert.accent = true;
      button('Toggle direction', () => {
        alert.dir = alert.dir === 'rtl' ? 'ltr' : 'rtl';
      });
    },
  },
  {
    title: 'Translatable strings',
    text: 'Built-in labels follow lang.',
    message: 'Mensaje.',
    setup: ({ alert, button }) => {
      alert.dismissible = true;
      alert.maxVisibleActions = 1;
      alert.secondaryActions = [
        { id: 'a', label: 'Uno' },
        { id: 'b', label: 'Dos' },
      ];
      for (const lang of ['en', 'es'])
        button(lang, () => {
          alert.lang = lang;
        });
    },
  },
  {
    title: 'Bidi isolation',
    text: 'Mixed-direction text stays isolated.',
    message: 'File דוח.pdf was uploaded (3 of 3).',
  },
  {
    title: 'Number and date formatting',
    text: 'Intl formatting on request.',
    message: 'Formatted values.',
    setup: ({ alert, button }) => {
      for (const lang of ['en-US', 'de-DE'])
        button(lang, () => {
          alert.lang = lang;
          alert.heading = `${alert.formatNumber(1234567.8)} / ${alert.formatDate(new Date().toISOString())}`;
        });
    },
  },
  {
    title: 'Pluralisation',
    text: 'CLDR categories choose the form.',
    message: 'Inbox.',
    setup: ({ alert, button }) => {
      alert.countMessages = {
        zero: 'No messages',
        one: '# message',
        other: '# messages',
      };
      let n = 0;
      alert.count = n;
      button('Add', () => {
        alert.count = ++n;
      });
    },
  },
  {
    title: 'Mirrored directional icons',
    text: 'Directional icons flip in RTL.',
    message: 'Continue.',
    setup: ({ alert, button }) => {
      alert.icon = '➜';
      alert.directionalIcon = true;
      button('Toggle direction', () => {
        alert.dir = alert.dir === 'rtl' ? 'ltr' : 'rtl';
      });
    },
  },
  {
    title: 'Language propagation',
    text: 'lang on host and fragments.',
    message: 'The word is',
    setup: ({ alert, target }) => {
      alert.lang = 'en';
      const word = target.ownerDocument.createElement('span');
      word.lang = 'fr';
      word.textContent = ' bonjour';
      alert.append(word);
    },
  },
  {
    title: 'Hybrid direction pages',
    text: 'Each instance keeps its direction.',
    message: 'Left to right.',
    setup: ({ alert, add }) => {
      alert.dir = 'ltr';
      add('من اليمين إلى اليسار').dir = 'rtl';
    },
  },
  {
    title: 'Time-zone aware timestamps',
    text: 'The timestamp follows the zone.',
    message: 'Deployed.',
    setup: ({ alert, button }) => {
      alert.formatTimestamp = true;
      alert.timestamp = '2026-03-05T20:00:00Z';
      for (const zone of ['UTC', 'Asia/Tokyo', 'America/Bogota'])
        button(zone, () => {
          alert.timeZone = zone;
        });
    },
  },
  {
    title: 'IME composition safety',
    text: 'Closing waits until composition ends.',
    message: 'Type with an IME.',
    setup: ({ alert, button }) => {
      alert.closable = true;
      alert.formControls = [{ name: 'text', label: 'Text' }];
      button('Show', () => alert.show());
    },
  },
  {
    title: 'Cultural action order',
    text: 'Order follows locale or an override.',
    message: 'Confirm?',
    setup: ({ alert, button }) => {
      alert.primaryAction = { id: 'ok', label: 'OK' };
      alert.secondaryActions = [{ id: 'no', label: 'No' }];
      for (const order of ['auto', 'primary-first', 'primary-last'] as const)
        button(order, () => {
          alert.actionOrder = order;
        });
    },
  },
]);
