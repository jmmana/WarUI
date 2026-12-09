import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A10-F10',
  'Portals and micro-frontends',
  'registerAs defines a second tag that works on its own.',
  {
    attributes: [['label', 'war- copy']],
    setup: async ({ stage, log, el }) => {
      const { WarListBox } = await import('@warlockcode/warui');
      const tag = WarListBox.registerAs(
        `acme${Math.random().toString(36).slice(2, 7)}`,
      );
      const other = el(tag, '', { label: `${tag} copy` });
      other.innerHTML = '<option>One</option><option>Two</option>';
      stage.append(other);
      log(`registered ${tag}`);
    },
    code: "const { WarListBox } = await import('@warlockcode/warui');\nconst tag = WarListBox.registerAs(`acme${Math.random().toString(36).slice(2, 7)}`);\nconst other = el(tag, '', { label: `${tag} copy` });\nother.innerHTML = '<option>One</option><option>Two</option>';\nstage.append(other);\nlog(`registered ${tag}`);",
  },
);
