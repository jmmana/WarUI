import { avatar, avatarExample, avatarSource, choice, row } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A04-F02',
    title: 'Locale-aware initials',
    description:
      'Chooses the initial order by locale: names are read as "given family", and locales such as ja, zh, ko, vi and hu put the family initial first. Unknown locales keep the default order.',
    expectedBehavior:
      '"Min Kim" shows MK for en and unknown locales and KM for ko, ja and zh.',
    controls: [
      choice('locale', 'Locale', 'en', ['en', 'ko', 'ja', 'zh-Hans', 'hu', 'xx-unknown']),
    ],
    render(target, { locale }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          avatar(doc, '', [
            ['name', 'Min Kim'],
            ['initials-locale', String(locale)],
          ]),
          avatar(doc, '', [
            ['name', '山田 Taro'],
            ['initials-locale', String(locale)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Min Kim'],
      ['initials-locale', 'ko'],
    ]),
);
