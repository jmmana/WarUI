import { barChartExample, note, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F25',
  title: 'Sonification hook (opt-in)',
  description: 'An opt-in hook turns focused values into sound.',
  expectedBehavior:
    'Focusing a bar calls `onSonify`; the tone rises with the value once sound is enabled.',
  code: "  setup: (chart, target) => {\n    let audio: AudioContext | undefined;\n    const log = note(target, 'Enable sound, then focus a bar');\n    button(target, 'Enable sound', () => (audio ??= new AudioContext()));\n    chart.accessibility = { sonification: { onSonify: ({ value, normalized }) => {\n      log(`value ${value}, normalized ${normalized.toFixed(2)}`);\n      if (!audio) return;\n      const tone = audio.createOscillator();\n      tone.frequency.value = 220 + 660 * normalized;\n      tone.connect(audio.destination);\n      tone.start();\n      tone.stop(audio.currentTime + 0.15);\n    } } };\n  },",
  props: {
    setup: (chart, target) => {
      let audio: AudioContext | undefined;
      const log = note(target, 'Enable sound, then focus a bar');
      button(target, 'Enable sound', () => (audio ??= new AudioContext()));
      chart.accessibility = {
        sonification: {
          onSonify: ({ value, normalized }) => {
            log(`value ${value}, normalized ${normalized.toFixed(2)}`);
            if (!audio) return;
            const tone = audio.createOscillator();
            tone.frequency.value = 220 + 660 * normalized;
            tone.connect(audio.destination);
            tone.start();
            tone.stop(audio.currentTime + 0.15);
          },
        },
      };
    },
  },
});
