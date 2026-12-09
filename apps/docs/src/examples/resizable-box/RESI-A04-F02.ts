import {
  warResizableBoxExample,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A04-F02',
  'Quick size presets (`presets` / `applyPreset()`)',
  'Allows defining named dimension presets (such as `Compact`, `Standard`, `Wide`) or applying a preset programmatically/interactively so users can jump between standard sizes effortlessly.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.presets = [
        { name: 'Small', width: 240, height: 120 },
        { name: 'Medium', width: 400, height: 220 },
        { name: 'Wide', width: '90%', height: 160 },
      ];
      for (const p of s.presets)
        button(p.name, () => {
          s.applyPreset(p.name);
          log(`${p.name}: ${size(s)}`);
        });
    },
    code: "s.presets = [{ name: 'Small', width: 240, height: 120 }, { name: 'Medium', width: 400, height: 220 }, { name: 'Wide', width: '90%', height: 160 }];\nfor (const p of s.presets) button(p.name, () => { s.applyPreset(p.name); log(`${p.name}: ${size(s)}`); });",
  },
);
