import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A08-F06',
  'State attributes for styling',
  'data-state and custom states let CSS react to dirty, invalid and dragging.',
  {
    setup: ({ s, stage, log, button, el }) => {
      button('Show state', () => {
        const base = s.shadowRoot!.querySelector<HTMLElement>('.base')!;
        log(`data-state=${base.dataset['state']}`);
      });
      const style = el(
        'style',
        'war-range-slider:state(dirty){outline:2px dashed}',
      );
      stage.append(style);
      button('Make dirty', () => s.setRange(10, 90));
    },
    code: "button('Show state', () => { const base = s.shadowRoot!.querySelector<HTMLElement>('.base')!; log(`data-state=${base.dataset['state']}`); });\nconst style = el('style', 'war-range-slider:state(dirty){outline:2px dashed}');\nstage.append(style);\nbutton('Make dirty', () => s.setRange(10, 90));",
  },
);
