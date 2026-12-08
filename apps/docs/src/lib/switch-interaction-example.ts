import type { Example } from './examples.js';
import {
  actionButton,
  check,
  liveSwitch,
  switchExample,
  switchSource,
  type LiveSwitch,
} from './switch-example.js';
import type { Attribute } from './element-example.js';

interface Feature {
  title: string;
  text: string;
  attrs: readonly Attribute[];
  controls?: Example['controls'];
  setup?: (el: LiveSwitch, target: HTMLElement) => void;
}

const log = (
  target: HTMLElement,
  el: HTMLElement,
  type: string,
): HTMLElement => {
  const out = target.ownerDocument.createElement('pre');
  el.addEventListener(type, (event) => {
    out.textContent += `${event.type}\n`;
  });
  target.append(out);
  return out;
};

const features: Feature[] = [
  {
    title: 'Click and label toggle',
    text: 'Click the track or the label text to flip the switch.',
    attrs: [],
  },
  {
    title: 'Keyboard operation',
    text: 'Space, Enter and optionally the arrow keys operate the switch.',
    attrs: [['keymap', 'space,enter,arrows']],
    controls: [check('enterToggles', 'Enter toggles', true)],
    setup: (el, _t) => {
      el.enterToggles = true;
    },
  },
  {
    title: 'Drag the thumb',
    text: 'Drag the thumb across the track to set the state.',
    attrs: [['draggable', true]],
  },
  {
    title: 'Swipe and flick',
    text: 'A fast flick flips the switch in the direction of the gesture.',
    attrs: [['flick-velocity', '0.5']],
  },
  {
    title: 'Press and hold to confirm',
    text: 'Hold the switch for the configured duration; a ring fills while holding.',
    attrs: [
      ['hold-to-toggle', true],
      ['hold-duration', '800'],
    ],
  },
  {
    title: 'Debounce and lock after toggle',
    text: 'Extra clicks inside the debounce or lock window are ignored.',
    attrs: [
      ['debounce', '300'],
      ['lock', '600'],
    ],
  },
  {
    title: 'Async change with pending state',
    text: 'beforeChange resolves after a delay; the switch shows a pending state meanwhile.',
    attrs: [],
    setup: (el) => {
      el.beforeChange = () =>
        new Promise<boolean>((resolve) => setTimeout(() => resolve(true), 800));
    },
  },
  {
    title: 'Hover, press and focus feedback',
    text: 'Hover and press the switch to see state feedback; focus with the keyboard.',
    attrs: [['states', true]],
  },
  {
    title: 'Haptic and sound feedback',
    text: 'Toggling emits a feedback event and vibrates or plays a tick when supported.',
    attrs: [
      ['haptics', true],
      ['sound', true],
    ],
    setup: (el, t) => {
      log(t, el, 'war-feedback');
    },
  },
  {
    title: 'Toggle by shortcut',
    text: 'Press Alt+S anywhere on the page to toggle the switch.',
    attrs: [['shortcut', 'alt+s']],
  },
  {
    title: 'Interaction events and cancelation',
    text: 'beforechange fires first and can be canceled; change follows.',
    attrs: [],
    controls: [check('cancel', 'Cancel beforechange', false)],
    setup: (el, t) => {
      log(t, el, 'war-beforechange');
      log(t, el, 'war-change');
      el.addEventListener('war-beforechange', (event) => {
        if (el.hasAttribute('data-cancel')) event.preventDefault();
      });
      actionButton(t, 'Toggle cancelation', () => {
        el.toggleAttribute('data-cancel');
      });
    },
  },
  {
    title: 'Touch targets and mis-tap protection',
    text: 'A 48 px touch target enlarges the hit area; a drag that moves does not tap.',
    attrs: [
      ['touch-target', '48'],
      ['draggable', true],
    ],
  },
];

export function switchInteractionExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const feature = features[index];
  if (
    !feature ||
    featureId !== `SWIT-A02-F${String(index + 1).padStart(2, '0')}`
  )
    throw new Error(`Unknown switch interaction feature: ${featureId}`);
  return switchExample(
    {
      featureId,
      title: feature.title,
      description: feature.text,
      expectedBehavior: feature.text,
      controls: feature.controls ?? [],
      render(target) {
        liveSwitch(target, 'Notifications', feature.attrs, (el) =>
          feature.setup?.(el, target),
        );
      },
    },
    (frame) => switchSource(frame, 'Notifications', feature.attrs),
  );
}
