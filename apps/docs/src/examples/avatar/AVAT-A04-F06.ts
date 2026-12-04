import { avatar, avatarExample, avatarSource } from '../../lib/avatar-example.js';

function timestamp(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

export default avatarExample(
  {
    featureId: 'AVAT-A04-F06',
    title: 'Presence and last-seen text',
    description:
      'The optional last-seen timestamp appears as relative, locale-aware text in the avatar tooltip. Missing or invalid dates do not add tooltip text.',
    expectedBehavior:
      'Hover or focus the avatar to read the name and the relative last-seen time. Change the age or locale to see the formatted value update.',
    controls: [
      { name: 'minutes', label: 'Minutes ago', type: 'number', default: 5, min: 0, max: 1440 },
      { name: 'locale', label: 'Locale', type: 'select', default: 'en', options: ['en', 'es', 'fr'] },
      { name: 'missing', label: 'Missing timestamp', type: 'checkbox', default: false },
    ],
    render(target, { minutes, locale, missing }) {
      const props: Array<[string, string]> = [
        ['name', 'Ada Lovelace'],
        ['tooltip', ''],
        ['lang', String(locale)],
      ];
      if (!missing) props.push(['last-seen', timestamp(Number(minutes) || 0)]);
      target.append(avatar(target.ownerDocument, '', props));
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ada Lovelace'],
      ['tooltip', ''],
      ['last-seen', timestamp(5)],
    ]),
);
