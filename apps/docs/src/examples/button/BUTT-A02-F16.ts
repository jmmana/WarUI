import type {
  WarButtonBreakpointMap,
  WarButtonContentAlign,
  WarButtonDensity,
  WarButtonShape,
} from '@warlockcode/warui';
import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'BUTT-A02-F16',
    title: 'Responsive layout props (fullWidth, shape, density, contentAlign)',
    description:
      'fullWidth, shape, density, contentAlign, and overflow all accept breakpoint maps that resolve independently in CSS.',
    expectedBehavior:
      'Mobile viewports show a full-width compact rounded button; desktop viewports transition smoothly to an inline comfortable pill button.',
    controls: [
      check('mobileFullWidth', 'base fullWidth', true),
      choice('mobileShape', 'base shape', 'rounded', [
        'default',
        'square',
        'rounded',
        'pill',
      ]),
      choice('desktopShape', 'md shape', 'pill', [
        'default',
        'square',
        'rounded',
        'pill',
      ]),
      choice('mobileDensity', 'base density', 'compact', [
        'compact',
        'comfortable',
        'spacious',
      ]),
    ],
    render(
      target,
      { mobileFullWidth, mobileShape, desktopShape, mobileDensity },
    ) {
      const doc = target.ownerDocument;
      const el = button(doc, 'Checkout now', [
        ['start-icon', 'check'],
      ]) as HTMLElement & {
        fullWidth: WarButtonBreakpointMap<boolean>;
        shape: WarButtonBreakpointMap<WarButtonShape>;
        density: WarButtonBreakpointMap<WarButtonDensity>;
        contentAlign: WarButtonBreakpointMap<WarButtonContentAlign>;
      };
      el.fullWidth = { base: mobileFullWidth === true, md: false };
      el.shape = {
        base: String(mobileShape) as WarButtonShape,
        md: String(desktopShape) as WarButtonShape,
      };
      el.density = {
        base: String(mobileDensity) as WarButtonDensity,
        lg: 'comfortable',
      };
      el.contentAlign = { base: 'space-between', md: 'center' };

      const end = doc.createElement('span');
      end.slot = 'end';
      end.textContent = '›';
      end.setAttribute('aria-hidden', 'true');
      el.append(end);
      target.append(el);
    },
  },
  (frame) =>
    buttonSource(frame, 'Checkout now', [
      ['full-width', '{"base":true,"md":false}'],
      ['shape', '{"base":"rounded","md":"pill"}'],
      ['density', '{"base":"compact","lg":"comfortable"}'],
    ]),
);
