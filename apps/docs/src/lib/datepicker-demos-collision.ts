import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const popup = (extra: Record<string, unknown> = {}) => ({
  display: 'popup',
  ...extra,
});

/** A bordered box that acts as the collision boundary, with the field in a corner. */
const boxed = (h: Harness, justify: string, align: string): HTMLElement => {
  const box = h.doc.createElement('div');
  box.style.cssText = `display:flex;width:100%;min-width:640px;height:520px;border:1px dashed;justify-content:${justify};align-items:${align}`;
  h.el.replaceWith(box);
  box.append(h.el);
  h.el.collisionBoundary = box;
  h.el.addEventListener('war-placement-change', (e) => {
    h.log(
      `placement ${(e as CustomEvent<{ placement: string }>).detail.placement}`,
    );
  });
  return box;
};

export const collisionDemos: Record<string, Feature> = {
  'DATE-A03-F15': {
    title: 'Collision flip',
    behaviour:
      'The field sits at the bottom of the box, so the calendar opens upward. Turn flip off to see it overflow.',
    props: popup(),
    setup: (h) => {
      boxed(h, 'flex-start', 'flex-end');
      h.button('Toggle flip', () => {
        h.el.flip = h.el.flip === false;
      });
      h.button('Open', () => {
        h.el.show();
      });
    },
  },
  'DATE-A03-F16': {
    title: 'Collision shift, boundary and padding',
    behaviour:
      'Near the right edge the two-month calendar slides inward and keeps the padding from the box.',
    props: popup({
      collisionPadding: 12,
      numberOfMonths: 2,
      panelOrientation: 'horizontal',
    }),
    setup: (h) => {
      boxed(h, 'flex-end', 'flex-start');
      h.button('Toggle shift', () => {
        h.el.shift = h.el.shift === false;
      });
      h.button('Limit shift', () => {
        h.el.limitShift = true;
      });
      h.button('Open', () => {
        h.el.show();
      });
    },
  },
  'DATE-A14-F25': {
    title: 'Collision handling with logical fallbacks',
    behaviour:
      'A right-to-left field in a corner: fallbacks are tried in order and reported as logical placements.',
    props: popup({
      fallbackPlacements: ['bottom-end', 'top-start', 'top-end'],
    }),
    setup: (h) => {
      boxed(h, 'flex-end', 'flex-end');
      h.el.setAttribute('dir', 'rtl');
      h.button('Open', () => {
        h.el.show();
      });
    },
  },
};
