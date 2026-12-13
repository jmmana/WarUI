import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A10-F10',
  "Scoped element registration",
  "Register the element under another prefix for micro-frontends.",
  {
    props: {},
    run: async ({ s }) => {
      const Player = customElements.get('war-audio-player') as unknown as { registerAs: (prefix: string) => string };
      const tag = Player.registerAs('acme');
      const scoped = document.createElement(tag);
      document.body.append(scoped);
    },
    code: "const Player = customElements.get('war-audio-player') as unknown as { registerAs: (prefix: string) => string };\nconst tag = Player.registerAs('acme');\nconst scoped = document.createElement(tag);\ndocument.body.append(scoped);",
  },
);
