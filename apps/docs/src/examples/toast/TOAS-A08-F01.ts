import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A08-F01',
  title: 'Localizable built-in strings',
  description: 'Replace built-in labels with your own text.',
  expectedBehavior:
    'Choosing a preset changes the region label and every close button name.',
  code: "region.messages = { toastClose: 'Cerrar', toastRegion: 'Avisos' };",
  run({ toast, region, button, log }) {
    const presets: Record<string, Record<string, string>> = {
      English: {},
      Spanish: { toastClose: 'Cerrar', toastRegion: 'Avisos' },
      German: { toastClose: 'Schließen', toastRegion: 'Hinweise' },
    };
    for (const [name, messages] of Object.entries(presets))
      button(name, () => {
        Object.assign(region, { messages });
        toast('Preset: ' + name, { duration: 8000 });
        setTimeout(() => {
          log(
            `${name}: region="${region.shadowRoot!.querySelector('[part=region]')!.getAttribute('aria-label')}" close="${region.shadowRoot!.querySelector('[part=close]')?.getAttribute('aria-label')}"`,
          );
        }, 80);
      });
  },
});
