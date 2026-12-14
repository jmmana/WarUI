import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A09-F20',
  title: 'Lazy-loaded locale catalogs and dictionaries',
  expected:
    'Selecting a locale shows fallback strings and a loading indicator, then switches; a failure fires localeError and keeps the fallback.',
  controls: [
    choice('locale', 'locale', 'de', ['de', 'fr', 'es']),
    numberControl('latency', 'latency ms', 600, 0, 3000),
    check('fail', 'simulate loader failure', false),
  ],
  setup(e, v, log) {
    e.panels = ['hue', 'alpha'];
    const load = (messages: Record<string, string>) => async () => {
      await new Promise((r) => setTimeout(r, Number(v.latency)));
      if (v.fail) throw new Error('loader failed');
      return messages;
    };
    e.localeLoaders = {
      xde: load({
        hue: 'Farbton',
        alpha: 'Deckkraft',
        loading: 'Wird geladen',
      }),
      xfr: load({ hue: 'Teinte', alpha: 'Opacité', loading: 'Chargement' }),
      xes: load({ hue: 'Tono', alpha: 'Opacidad', loading: 'Cargando' }),
    };
    e.localizedReadout = ['loading', 'valuetext'];
    for (const name of ['localeLoading', 'localeLoad', 'localeError'])
      e.addEventListener(name, (ev) =>
        log(`${name} ${JSON.stringify((ev as CustomEvent).detail)}`),
      );
    void e.setLocale(`x${v.locale}`);
  },
});
