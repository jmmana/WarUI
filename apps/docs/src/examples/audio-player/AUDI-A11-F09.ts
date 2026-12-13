import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A11-F09',
  "Warning before leaving a live recording",
  "The page asks for confirmation while a live stream is playing.",
  {
    props: { warnOnUnloadWhileLive: true },
    run: async ({ s, u }) => {
      const leave = () => {
        const event = new Event('beforeunload', { cancelable: true });
        window.dispatchEvent(event);
        return event.defaultPrevented;
      };
      s.srcObject = { id: 'mic' } as unknown as MediaStream;
      await u();
      await s.play();
      s.warnOnUnloadWhileLive = false;
    },
    code: "const leave = () => {\n  const event = new Event('beforeunload', { cancelable: true });\n  window.dispatchEvent(event);\n  return event.defaultPrevented;\n};\ns.srcObject = { id: 'mic' } as unknown as MediaStream;\nawait u();\nawait s.play();\ns.warnOnUnloadWhileLive = false;",
  },
);
