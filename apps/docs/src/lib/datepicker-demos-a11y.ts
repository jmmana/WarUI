import type { Feature } from './datetime-feature.js';

/** Screen reader and focus demos (DATE-A16). */
export const a11yDemos: Record<string, Feature> = {
  'DATE-A16-F01': {
    title: 'Accessible name and description',
    behaviour:
      'The field is named by aria-label when set, else by label, and reads the description, the format and the app\'s own text. "read it" logs what a screen reader gets.',
    props: {
      label: 'Departure date',
      description: 'Past dates are not allowed',
      showFormatHint: true,
      formatHint: 'DD/MM/YYYY',
    },
    setup: (h) => {
      const picker = h.el;
      h.button('aria-label', () => {
        if (picker.hasAttribute('aria-label'))
          picker.removeAttribute('aria-label');
        else picker.setAttribute('aria-label', 'Outbound flight date');
      });
      h.button('required', () => {
        picker.required = !picker.required;
      });
      h.button('read it', () => {
        const input = picker.shadowRoot?.querySelector('input');
        const ids = input?.getAttribute('aria-describedby')?.split(' ') ?? [];
        const text = ids.map((id) =>
          picker.shadowRoot?.getElementById(id)?.textContent.trim(),
        );
        h.log(
          `name: ${input?.getAttribute('aria-label')} | description: ${text.join(', ')} | required: ${input?.getAttribute('aria-required') ?? 'false'}`,
        );
      });
    },
    script: [
      "picker.setAttribute('aria-label', 'Outbound flight date');",
      "picker.setAttribute('aria-describedby', 'my-rule'); // an element of your page",
    ].join('\n'),
  },
  'DATE-A16-F02': {
    title: 'Calendar trigger semantics',
    behaviour:
      'The button says what it does and the chosen date, and exposes expanded and controls. "read it" logs them.',
    props: {
      label: 'Departure date',
      defaultValue: '2024-06-14',
      display: 'popup',
    },
    setup: (h) => {
      const picker = h.el;
      h.button('custom name', () => {
        picker.triggerAriaLabel = picker.triggerAriaLabel
          ? undefined
          : 'Pick a travel day';
      });
      h.button('clear', () => picker.clear());
      h.button('read it', () => {
        const trigger = picker.shadowRoot?.querySelector('[part=trigger]');
        h.log(
          `${trigger?.getAttribute('aria-label')} | haspopup ${trigger?.getAttribute('aria-haspopup')} | expanded ${trigger?.getAttribute('aria-expanded')}`,
        );
      });
    },
    script: "picker.triggerAriaLabel = 'Pick a travel day';",
  },
  'DATE-A16-F03': {
    title: 'Calendar dialog role and labelling',
    behaviour:
      'Open it, then "read it": the dialog is named by the label and the month, and the page behind is inert. Escape closes it.',
    props: { label: 'Departure date', display: 'popup', modalPopup: true },
    setup: (h) => {
      const picker = h.el;
      h.button('Open and read it', () => {
        picker.show();
        setTimeout(() => {
          const dialog = picker.shadowRoot?.querySelector('[part=popup]');
          const ids = dialog?.getAttribute('aria-labelledby')?.split(' ') ?? [];
          const name = ids.map((id) =>
            picker.shadowRoot?.getElementById(id)?.textContent.trim(),
          );
          h.log(
            `dialog name: ${name.join(' ')} | aria-modal ${dialog?.getAttribute('aria-modal')}`,
          );
        }, 300);
      });
    },
    script: 'picker.modalPopup = true;',
  },
  'DATE-A16-F05': {
    title: 'Day cell accessible names',
    behaviour:
      'Every day is named with its full date in the word order of the locale. A formatter can add to it. Move through the days and read the log.',
    props: {
      display: 'inline',
      defaultValue: '2024-06-14',
    },
    setup: (h) => {
      const picker = h.el;
      picker.addEventListener('focusin', (event) => {
        const cell = event.composedPath()[0] as Element;
        const name = cell.getAttribute('aria-label');
        if (cell.hasAttribute('data-day') && name) h.log(name);
      });
      for (const locale of ['en-US', 'es-ES'])
        h.button(locale, () => {
          picker.locale = locale;
        });
      h.button('holiday formatter', () => {
        picker.dayLabelFormatter = picker.dayLabelFormatter
          ? undefined
          : ({ iso, label }) =>
              iso === '2024-06-21' ? `${label}, public holiday` : label;
      });
    },
    script: [
      "picker.locale = 'es-ES';",
      'picker.dayLabelFormatter = ({ iso, label }) =>',
      "  iso === '2024-06-21' ? `${label}, public holiday` : label;",
    ].join('\n'),
  },
  'DATE-A16-F12': {
    title: 'Month and year announcements',
    behaviour:
      'Change the month. The log shows what is announced, once, after the header has been still for the debounce time.',
    setup: (h) => {
      const picker = h.el;
      picker.onAnnounce = ({ type, message }) => {
        h.log(`${type}: ${message}`);
        return message;
      };
      h.button('debounce 300 ms', () => {
        picker.announcementDebounceMs =
          picker.announcementDebounceMs === undefined ? 300 : undefined;
      });
      h.button('announce view changes', () => {
        picker.announceViewChanges = picker.announceViewChanges === false;
        h.log(`announceViewChanges: ${picker.announceViewChanges}`);
      });
    },
    script: [
      'picker.announcementDebounceMs = 300;',
      'picker.announceViewChanges = false; // the heading still changes',
    ].join('\n'),
  },
  'DATE-A16-F19': {
    title: 'Accessible header navigation',
    behaviour:
      'The buttons are named with the month they lead to. At min or max they stay reachable and say why nothing happens.',
    props: {
      navTargetLabels: true,
      disabledFocusPolicy: 'focusable',
      min: '2024-02-01',
      max: '2024-04-30',
    },
    setup: (h) => {
      const picker = h.el;
      picker.onAnnounce = ({ message }) => {
        h.log(message);
        return message;
      };
      h.button('custom labels', () => {
        picker.prevLabel = picker.prevLabel ? undefined : 'Go back a month';
        picker.nextLabel = picker.nextLabel ? undefined : 'Go forward a month';
      });
      h.button('read names', () => {
        for (const part of ['previous', 'next']) {
          const button = picker.shadowRoot?.querySelector(`[part=${part}]`);
          h.log(
            `${button?.getAttribute('aria-label')}${button?.getAttribute('aria-disabled') ? ' (disabled)' : ''}`,
          );
        }
      });
    },
    script: 'picker.navTargetLabels = true;',
  },
  'DATE-A16-F25': {
    title: 'Customizable announcer',
    behaviour:
      'Pick a day: the log shows the message and its type. Then rewrite it, drop it or send it to your own announcer. sendAnnouncement() says a message of yours.',
    props: { announce: true },
    setup: (h) => {
      const picker = h.el;
      const set = (mode: string) => {
        picker.onAnnounce = ({ type, message }) => {
          h.log(`${type}: ${message} (${mode})`);
          if (mode === 'rewrite') return `Calendar: ${message}`;
          return mode === 'suppress' ? null : undefined;
        };
      };
      set('passthrough');
      for (const mode of ['passthrough', 'rewrite', 'suppress'])
        h.button(mode, () => set(mode));
      h.button('external announcer', () => {
        picker.announcer = picker.announcer
          ? undefined
          : { announce: ({ message }) => h.log(`app announcer: ${message}`) };
      });
      h.button(
        'sendAnnouncement()',
        () => void picker.sendAnnouncement('Five nights selected'),
      );
    },
    script: [
      'picker.onAnnounce = ({ type, message }) => `Calendar: ${message}`;',
      '// picker.announcer = { announce: (a) => appAnnouncer.say(a.message) };',
      "picker.sendAnnouncement('Five nights selected');",
    ].join('\n'),
  },
};
