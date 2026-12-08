import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A02-F10',
  'Press, hover and focus feedback',
  'Hover, press and keyboard focus give visible feedback, exposed in data-state.',
  {
    setup: ({ s, log }) => {
      for (const type of [
        'war-input-start',
        'war-input-end',
        'war-focus-change',
      ])
        s.addEventListener(type, () =>
          log(
            `${type} state=${s.shadowRoot!.querySelector<HTMLElement>('.base')!.dataset['state']}`,
          ),
        );
    },
    code: "for (const type of ['war-input-start', 'war-input-end', 'war-focus-change']) s.addEventListener(type, () => log(`${type} state=${s.shadowRoot!.querySelector<HTMLElement>('.base')!.dataset['state']}`));",
  },
);
