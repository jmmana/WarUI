import { SLIDER_REFERENCE_STATES, type WarSlider } from '@warlockcode/warui';
import {
  actionButton,
  choice,
  preformatted,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
  themeRegion,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A11-F12',
    title: 'Visual regression and diagnostics',
    description:
      'Ships a referenceStates gallery for visual regression and accessibility checks plus an optional local-only diagnostics panel with timings, warnings, and deterministic seed replay.',
    expectedBehavior:
      'Selecting a reference state and theme renders the canonical combination alongside local diagnostics.',
    controls: [
      choice(
        'stateId',
        'Reference state',
        'default',
        SLIDER_REFERENCE_STATES.map((s) => s.id),
      ),
      choice('theme', 'Theme', 'light', ['light', 'dark', 'high-contrast']),
    ],
    render(target, { stateId, theme }) {
      const doc = target.ownerDocument;
      const spec =
        SLIDER_REFERENCE_STATES.find((s) => s.id === stateId) ??
        SLIDER_REFERENCE_STATES[0]!;
      const attrs: Array<[string, string | true]> = Object.entries(spec.attrs).map(
        ([k, v]) => [k, v === true ? true : String(v)],
      );
      attrs.push(['diagnostics-panel', true]);
      const el = slider(doc, '', attrs) as WarSlider;
      el.theme = String(theme) as 'light' | 'dark' | 'high-contrast';

      const diagPre = preformatted(doc);
      const replayBtn = actionButton(doc, 'Replay seed #42', () => {
        const res = el.replaySeed('seed-42');
        diagPre.textContent = JSON.stringify(res, null, 2);
      });

      const region = themeRegion(doc, String(theme), el);
      target.append(stack(doc, region, row(doc, replayBtn), diagPre));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Reference state'],
      ['min', '0'],
      ['max', '100'],
      ['value', '40'],
      ['theme', String(frame.theme)],
      ['diagnostics-panel', true],
    ]),
);
