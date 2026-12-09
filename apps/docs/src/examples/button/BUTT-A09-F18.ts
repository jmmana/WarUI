import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn, onEvent, setProps } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A09-F18',
  title: 'Localised copy feedback',
  description:
    'copy-text writes to the clipboard and feeds back with the copied or copy failed strings.',
  expectedBehavior:
    'The label announces the localised feedback and war-copy fires.',
  markup: `<war-button copy-text="npm install @warlockcode/warui" locale="es">Copiar</war-button>`,
  setup(stage, log) {
    const [button] = buttonsIn(stage);
    setProps(button, {
      labels: { copied: 'Copiado', copyFailed: 'No se pudo copiar' },
    });
    onEvent(button, 'war-copy', log, () => 'copy event fired');
    onEvent(
      button,
      'war-copyerror',
      log,
      (detail) => `copyerror ${JSON.stringify(detail)}`,
    );
  },
});
