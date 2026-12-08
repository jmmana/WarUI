import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn, setProps } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A09-F11',
  title: 'Compact, capped and pluralised badge counts',
  description:
    'badge-format compact and badge-max shorten the visible text; labels.badgeCount pluralises the spoken text.',
  expectedBehavior:
    'Visible 1.5K or 99+, while the screen-reader text keeps the plural form.',
  markup: `<war-button badge="1500" badge-format="compact" locale="en">Messages</war-button><war-button badge="1500" badge-max="99">Alerts</war-button><war-button badge="1" locale="en">Mail</war-button>`,
  setup(stage, log) {
    const [compact, capped, single] = buttonsIn(stage);
    const labels = {
      badgeCount: { one: '{count} new message', other: '{count} new messages' },
    };
    for (const button of [compact, capped, single])
      setProps(button, { labels });
    log('Spoken text is pluralised by the locale rules.');
  },
});
