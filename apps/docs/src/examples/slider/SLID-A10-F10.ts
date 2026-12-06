import { registerWarSliderAs, type WarSlider } from '@warlockcode/warui';
import {
  choice,
  readout,
  row,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A10-F10',
    title: 'Portals and micro-frontends',
    description:
      'Renders floating popups into a chosen portal container with scoped styles and supports prefix-scoped custom element registration so micro-frontends never clash.',
    expectedBehavior:
      'Two prefixed instances operate independently and popovers render inside the target portal container.',
    controls: [
      choice('prefix', 'Tag prefix', 'team-a', ['team-a', 'team-b']),
      choice('container', 'Popup target', 'portal', ['portal', 'inline']),
    ],
    render(target, { prefix, container }) {
      const doc = target.ownerDocument;
      const tagA = registerWarSliderAs('team-a', { asPrefix: true });
      const tagB = registerWarSliderAs('team-b', { asPrefix: true });

      const portalTarget = doc.createElement('div');
      portalTarget.style.padding = 'var(--war-space-sm)';
      portalTarget.style.border =
        '1px dashed var(--war-color-border)';
      portalTarget.style.borderRadius = 'var(--war-radius-sm)';
      portalTarget.textContent = 'Portal container';

      const makeInstance = (tag: string, pfx: string, initial: string) => {
        const el = doc.createElement(tag) as WarSlider;
        el.setAttribute('label', `${pfx} slider`);
        el.setAttribute('tag-prefix', pfx);
        el.setAttribute('min', '0');
        el.setAttribute('max', '100');
        el.setAttribute('value', initial);
        el.setAttribute('floating', '');
        el.setAttribute('show-value', '');
        if (container === 'portal') {
          el.container = portalTarget;
        }
        return el;
      };

      const elA = makeInstance(tagA, 'team-a', '30');
      const elB = makeInstance(tagB, 'team-b', '70');
      const active = prefix === 'team-b' ? elB : elA;
      const out = readout(
        doc,
        `Active tag: <${active.tagName.toLowerCase()}> · portal=${container === 'portal'}`,
      );
      active.addEventListener('war-slider-popover-open', () => {
        out.textContent = `Opened <${active.tagName.toLowerCase()}> · portalRoot=${Boolean(active.getPortalRoot())}`;
      });
      active.addEventListener('war-slider-popover-close', () => {
        out.textContent = `Closed <${active.tagName.toLowerCase()}> · portalCleaned=${active.getPortalRoot() === null}`;
      });

      target.append(stack(doc, row(doc, elA, elB), portalTarget, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Micro-frontend slider'],
      ['tag-prefix', 'team-a'],
      ['floating', true],
      ['min', '0'],
      ['max', '100'],
      ['value', '30'],
    ]),
);
