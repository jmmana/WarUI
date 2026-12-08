import { inForm, type Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const popup = (extra: Record<string, unknown> = {}) => ({
  display: 'popup',
  viewDate: 1710460800000,
  openOnInputClick: true,
  ...extra,
});
const log = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail ?? {})}`);
    });
};
const openButton = (h: Harness) => {
  h.button('Open', () => h.el.show());
};

export const popupDemos: Record<string, Feature> = {
  'DATE-A16-F04': {
    title: 'Keyboard open shortcuts',
    behaviour: 'In the input, Alt+Down opens and Escape closes.',
    props: popup(),
  },
  'DATE-A16-F06': {
    title: 'Outside click with an ignore list',
    behaviour: 'Clicking the "helper" box keeps the popup open.',
    props: popup({ outsideIgnore: '[data-helper]' }),
    setup: (h) => {
      const helper = h.doc.createElement('p');
      helper.dataset.helper = '';
      helper.textContent = 'helper (ignored)';
      h.toolbar.append(helper);
      openButton(h);
    },
  },
  'DATE-A16-F07': {
    title: 'Escape and the draft',
    behaviour:
      'In confirm mode, Escape discards the unconfirmed day. keepOnEscape stops it.',
    props: popup({ commitMode: 'confirm' }),
    setup: (h) => {
      h.button('Toggle keep on Escape', () => {
        h.el.keepOnEscape = !h.el.keepOnEscape;
      });
    },
  },
  'DATE-A16-F08': {
    title: 'Tab out closes',
    behaviour: 'Tab past the popup: it closes by itself.',
    props: popup({ closeOnTabOut: true }),
    setup: openButton,
  },
  'DATE-A16-F09': {
    title: 'Focus return',
    behaviour: 'After Escape, focus returns to the field unless turned off.',
    props: popup(),
    setup: (h) => {
      h.button('Toggle focus return', () => {
        h.el.noReturnFocus = !h.el.noReturnFocus;
      });
    },
  },
  'DATE-A16-F10': {
    title: 'Placement and offset',
    behaviour: 'Choose the side and the gap, then open.',
    props: popup({ popupOffset: 16 }),
    setup: (h) => {
      for (const placement of [
        'bottom-start',
        'bottom-end',
        'top-start',
      ] as const)
        h.button(placement, () => {
          h.el.placement = placement;
          h.el.show();
        });
    },
  },
  'DATE-A16-F11': {
    title: 'Flips on collision',
    behaviour: 'Near the bottom of the window the popup opens upward.',
    props: popup(),
    setup: (h) => {
      h.button('Move to window bottom', () => {
        h.el.scrollIntoView({ block: 'end' });
        h.el.show();
      });
    },
  },
  'DATE-A16-F12': {
    title: 'Shift into the viewport',
    behaviour: 'A field at the right edge keeps its popup fully visible.',
    props: popup(),
    setup: (h) => {
      h.el.style.cssText = 'display:block;width:8rem;margin-left:auto';
      openButton(h);
    },
  },
  'DATE-A16-F13': {
    title: 'Popup or inline',
    behaviour: 'Switch between a floating popup and an inline calendar.',
    props: popup(),
    setup: (h) => {
      h.button('Toggle inline', () => {
        h.el.display = h.el.display === 'popup' ? 'inline' : 'popup';
      });
    },
  },
  'DATE-A16-F14': {
    title: 'Overlay stacking',
    behaviour:
      'The popup sits in the browser top layer, above any z-index, here over a 9999 box.',
    props: popup(),
    setup: (h) => {
      const box = h.doc.createElement('div');
      box.textContent = 'z-index: 9999';
      box.style.cssText = 'position:relative;z-index:9999;padding:1rem';
      h.el.after(box);
      openButton(h);
    },
  },
  'DATE-A16-F15': {
    title: 'Scroll policy',
    behaviour: 'Reposition, close or block scrolling while open.',
    props: popup({ scrollPolicy: 'close' }),
    setup: (h) => {
      for (const policy of ['reposition', 'close', 'block'] as const)
        h.button(policy, () => {
          h.el.scrollPolicy = policy;
        });
      openButton(h);
    },
  },
  'DATE-A16-F16': {
    title: 'Anchor moves and resizes',
    behaviour: 'Open, then grow the content above: the popup follows.',
    props: popup(),
    setup: (h) => {
      openButton(h);
      h.button('Push field down', () => {
        h.el.style.cssText = 'display:block;margin-top:4rem';
        h.el.reposition();
      });
    },
  },
  'DATE-A16-F17': {
    title: 'Open animations',
    behaviour: 'Fade, scale or slide; none with reduced motion.',
    props: popup({ popupAnimation: 'scale' }),
    setup: (h) => {
      for (const animation of ['fade', 'scale', 'slide'] as const)
        h.button(animation, () => {
          h.el.popupAnimation = animation;
          h.el.show();
        });
    },
  },
  'DATE-A16-F18': {
    title: 'Controlled and uncontrolled open',
    behaviour: 'Set open yourself and follow it with open-change.',
    props: popup(),
    setup: (h) => {
      log(h, 'open-change');
      h.button('open = true', () => {
        h.el.open = true;
      });
      h.button('open = false', () => {
        h.el.open = false;
      });
    },
  },
  'DATE-A16-F19': {
    title: 'Inside a dialog',
    behaviour: 'Escape closes the calendar first and leaves the dialog open.',
    props: popup(),
    setup: (h) => {
      const dialog = h.doc.createElement('dialog');
      h.el.replaceWith(dialog);
      dialog.append(h.el);
      h.button('Open dialog', () => {
        dialog.setAttribute('open', '');
      });
    },
  },
  'DATE-A16-F20': {
    title: 'Sub-panel inside the popup',
    behaviour: 'Press the header to open the month and year wheel inside.',
    props: popup({ headerWheel: true }),
    setup: openButton,
  },
  'DATE-A16-F21': {
    title: 'Modal popup and initial focus',
    behaviour: 'A modal popup dims the page and focuses the selected day.',
    props: popup({ modalPopup: true }),
    setup: openButton,
  },
  'DATE-A16-F22': {
    title: 'Imperative methods',
    behaviour: 'show, hide, toggle and reposition.',
    props: popup(),
    setup: (h) => {
      h.button('show', () => h.el.show());
      h.button('hide', () => h.el.hide());
      h.button('toggle', () => h.el.toggle());
      h.button('reposition', () => h.el.reposition());
    },
    script: 'picker.show(); picker.reposition(); picker.hide();',
  },
  'DATE-A16-F23': {
    title: 'Cancelable lifecycle events',
    behaviour: 'Turn the guard on: before-open is cancelled.',
    props: popup(),
    setup: (h) => {
      let locked = false;
      h.el.addEventListener('war-before-open', (e) => {
        if (!locked) return;
        e.preventDefault();
        h.log('open refused');
      });
      h.button('Toggle guard', () => {
        locked = !locked;
      });
      openButton(h);
    },
  },
  'DATE-A16-F24': {
    title: 'Static embedded mode',
    behaviour: 'The calendar is always visible and submits with its form.',
    props: popup({ display: 'inline', showInput: false }),
    setup: (h) => {
      inForm(h);
    },
  },
  'DATE-A16-F25': {
    title: 'Dropdown or bottom sheet',
    behaviour: 'The mobile variant uses a modal sheet instead of a dropdown.',
    props: popup({ variant: 'mobile' }),
    setup: (h) => {
      h.button('Switch variant', () => {
        h.el.hide();
        h.el.variant = h.el.variant === 'mobile' ? 'desktop' : 'mobile';
      });
      openButton(h);
    },
  },
  'DATE-A16-F26': {
    title: 'Right-to-left placement',
    behaviour: 'In an RTL page the popup aligns to the right edge.',
    props: popup({ locale: 'ar-EG', localizedUi: true }),
    setup: (h) => {
      h.el.dir = 'rtl';
      h.el.style.cssText = 'display:block';
      openButton(h);
    },
  },
};
