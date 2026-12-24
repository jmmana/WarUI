import type { Feature } from './datetime-feature.js';

/** Screen reader and focus demos (DATE-A16). */
export const a11yDemos: Record<string, Feature> = {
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
