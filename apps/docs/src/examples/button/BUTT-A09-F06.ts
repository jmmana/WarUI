import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn, pending, setProps } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A09-F06',
  title: 'Built-in localisable string set',
  description:
    'Every generated string has a stable key and an English default; labels.loading replaces one.',
  expectedBehavior:
    'Both buttons announce through the catalogue; the second uses its own wording.',
  markup: `<war-button>Save</war-button><war-button>Export</war-button>`,
  setup(stage, log) {
    const [save, exportButton] = buttonsIn(stage);
    setProps(save, { onActivate: pending(800) });
    setProps(exportButton, {
      onActivate: pending(800),
      labels: { loading: 'Exporting' },
    });
    for (const button of [save, exportButton])
      button?.addEventListener('click', () => {
        setTimeout(() => {
          log(
            `Announced: ${stage.ownerDocument.querySelector('[data-war-button-live=polite]')?.textContent ?? ''}`,
          );
        }, 50);
      });
  },
});
