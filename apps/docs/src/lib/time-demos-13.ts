import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const now = () => 1710496800000; // 2024-03-15 10:00 UTC
const time = (extra: Record<string, unknown> = {}) => ({
  mode: 'time',
  valueType: 'plain-time',
  hourCycle: 'h23',
  format: 'HH:mm',
  defaultValue: '10:30',
  now,
  ...extra,
});
const log = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const options = (h: Harness, prop: string, values: readonly unknown[]) => {
  for (const value of values)
    h.button(`${prop} = ${String(value)}`, () => {
      (h.el as unknown as Record<string, unknown>)[prop] = value;
      h.log(`${prop} = ${String(value)}`);
    });
};

export const timeDemos13: Record<string, Feature> = {
  'TIME-A10-F02': {
    title: 'Clock Icon Toggle Button',
    behaviour:
      'A toggle button opens the popup; it can be named, hidden, or driven with toggle().',
    props: time({
      display: 'popup',
      showTriggerIcon: true,
      triggerAriaLabel: 'Choose appointment time',
    }),
    setup: (h) => {
      log(h, 'open-change');
      h.button('toggle()', () => h.el.toggle());
      h.button('Hide icon', () => {
        h.el.showTriggerIcon = false;
      });
      h.button('Show icon', () => {
        h.el.showTriggerIcon = true;
      });
    },
  },
  'TIME-A10-F04': {
    title: 'Popup Focus Management',
    behaviour:
      'Focus moves into the popup on open, stays inside while focusTrap is on, and returns to the trigger on close.',
    props: time({
      display: 'popup',
      timeView: 'list',
      listInterval: 60,
      focusTrap: true,
      restoreFocus: 'trigger',
      initialFocus: 'selection-start',
    }),
    setup: (h) => {
      log(h, 'open-change');
      options(h, 'restoreFocus', ['trigger', 'none']);
    },
  },
  'TIME-A10-F13': {
    title: 'Portal / Teleport Container',
    behaviour:
      'The popup renders in the top layer so clipped containers cannot cut it off; turn the portal off to keep it inline.',
    props: time({ display: 'popup', disablePortal: false }),
    setup: (h) => options(h, 'disablePortal', [false, true]),
  },
  'TIME-A10-F15': {
    title: 'Resize, Reflow and Anchor-Hidden Handling',
    behaviour:
      'The popup repositions on resize and closes when its field scrolls out of view.',
    props: time({
      display: 'popup',
      repositionOnResize: true,
      whenAnchorHidden: 'close',
    }),
    setup: (h) => {
      log(h, 'anchor-hidden', 'open-change');
      options(h, 'whenAnchorHidden', ['close', 'keep']);
    },
  },
  'TIME-A10-F17': {
    title: 'Use as Data Grid Cell Editor',
    behaviour:
      'Opens on edit start; Enter or Tab commit, Escape cancels, and each outcome is an event.',
    props: time({
      display: 'popup',
      timeView: 'list',
      listInterval: 60,
      editorMode: true,
      commitOnTab: true,
      escapeAction: 'cancel',
      openOnEditStart: true,
    }),
    setup: (h) => {
      log(h, 'editor-commit', 'editor-cancel');
      options(h, 'escapeAction', ['cancel', 'commit']);
    },
  },
  'TIME-A10-F18': {
    title: 'Z-Index Stacking and Layer Ordering',
    behaviour:
      'The popup sits above page content; layerZIndex pins its level when a host needs one.',
    props: time({ display: 'popup', layerZIndex: 1200 }),
    setup: (h) => options(h, 'layerZIndex', [1000, 1200, 2000]),
  },
  'TIME-A10-F19': {
    title: 'Positioning in Transformed, Scaled and Shadow DOM Contexts',
    behaviour:
      'fixed positioning keeps the popup aligned inside transformed ancestors; absolute follows the layout.',
    props: time({ display: 'popup', positionStrategy: 'fixed' }),
    setup: (h) => options(h, 'positionStrategy', ['fixed', 'absolute']),
  },
  'TIME-A10-F20': {
    title: 'Adaptive Presentation: Popover vs Bottom Sheet vs Modal',
    behaviour:
      'The popup is anchored on wide screens and a sheet or full screen on narrow ones.',
    props: time({
      display: 'popup',
      popupLayout: 'auto',
      responsiveBreakpoint: 480,
      mobilePresentation: 'sheet',
    }),
    setup: (h) => {
      options(h, 'popupLayout', ['auto', 'anchored', 'sheet']);
      options(h, 'mobilePresentation', ['sheet', 'fullscreen']);
    },
  },
};
