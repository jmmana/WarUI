import { avatar, avatarExample, avatarSource, row } from '../../lib/avatar-example.js';

type DemoAvatar = HTMLElement & {
  nameRules?: { particles?: string[]; prefixes?: string[]; splitHyphens?: boolean };
};

export default avatarExample(
  {
    featureId: 'AVAT-A04-F01',
    title: 'Name parsing rules',
    description:
      'Splits a name into initials with rules for particles (van, de), prefixes (Dr, Prof) and hyphens. The rules are configurable through the nameRules property; invalid rules fall back to the defaults.',
    expectedBehavior:
      'With the default rules "Dr. Ludwig van Beethoven" shows LB; turning rules off counts every word, and the hyphen rule makes "Anne-Marie" show AM.',
    controls: [
      {
        name: 'name',
        label: 'Name',
        type: 'text',
        default: 'Dr. Ludwig van Beethoven',
      },
      { name: 'splitHyphens', label: 'Split hyphens', type: 'checkbox', default: false },
      { name: 'noRules', label: 'Keep particles and prefixes', type: 'checkbox', default: false },
    ],
    render(target, { name, splitHyphens, noRules }) {
      const doc = target.ownerDocument;
      const element = avatar(doc, '', [['name', String(name)]]) as DemoAvatar;
      element.nameRules = {
        splitHyphens: Boolean(splitHyphens),
        ...(noRules ? { particles: [], prefixes: [] } : {}),
      };
      target.append(row(doc, element));
    },
  },
  (frame) => avatarSource(frame, '', [['name', 'Dr. Ludwig van Beethoven']]),
);
