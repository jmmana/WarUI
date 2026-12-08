import { alertArea } from './alert-feature-example.js';

export const alertLayoutExample = alertArea('A05', [
  {
    title: 'Inline placement',
    text: 'Inline alerts stack in the document flow.',
    message: 'First inline alert.',
    setup: ({ alert, add }) => {
      add('Second inline alert.', { severity: 'success' });
    },
  },
  {
    title: 'Full-width banner',
    text: 'The banner attaches full width to its target.',
    message: 'Maintenance tonight.',
    setup: ({ alert, target }) => {
      const box = target.appendChild(
        target.ownerDocument.createElement('section'),
      );
      alert.bannerTarget = box;
      alert.placement = 'banner';
    },
  },
  {
    title: 'Toast placement',
    text: 'The toast floats at the chosen corner.',
    message: 'Saved.',
    setup: ({ alert, button }) => {
      alert.open = false;
      for (const position of ['top-end', 'bottom-start', 'bottom'] as const)
        button(position, () => {
          alert.placement = 'toast';
          alert.position = position;
          alert.offset = 16;
          alert.autoClose = true;
          alert.show();
        });
    },
  },
  {
    title: 'Sticky and fixed positioning',
    text: 'Scroll the box: the sticky alert stays on top.',
    message: 'I stay visible.',
    setup: ({ alert, target }) => {
      const box = target.appendChild(target.ownerDocument.createElement('div'));
      box.style.cssText = 'height:10rem;overflow:auto';
      alert.sticky = true;
      box.append(alert);
      const filler = box.appendChild(target.ownerDocument.createElement('div'));
      filler.style.height = '30rem';
    },
  },
  {
    title: 'Stacking multiple alerts',
    text: 'Toasts stack with a gap and reflow on close.',
    message: 'First toast.',
    setup: ({ alert, button, add }) => {
      alert.open = false;
      button('Add toast', () => {
        add('Stacked toast.', {
          placement: 'toast',
          stack: 'demo',
          offset: 16,
          closable: true,
          autoClose: true,
        });
      });
    },
  },
  {
    title: 'Collision avoidance',
    text: 'The toast moves below the fixed header.',
    message: 'Out of the way.',
    setup: ({ alert, target }) => {
      const bar = target.appendChild(
        target.ownerDocument.createElement('header'),
      );
      bar.id = 'demo-obstacle';
      bar.textContent = 'Fixed header';
      bar.style.cssText = 'position:fixed;top:0;left:0;right:0;height:3rem';
      alert.avoidCollisions = '#demo-obstacle';
      alert.placement = 'toast';
      alert.autoClose = true;
    },
  },
  {
    title: 'Responsive placement',
    text: 'Narrow screens use a banner, wide ones a toast.',
    message: 'Resize the window.',
    setup: ({ alert }) => {
      alert.placementBreakpoints = { 0: 'banner', 900: 'toast' };
    },
  },
  {
    title: 'Portal and host targeting',
    text: 'The alert moves into another host and back.',
    message: 'I can travel.',
    setup: ({ alert, target, button }) => {
      const host = target.appendChild(
        target.ownerDocument.createElement('fieldset'),
      );
      host.append('Portal host');
      alert.portalHost = host;
      button('Toggle portal', () => {
        alert.portal = !alert.portal;
      });
    },
  },
  {
    title: 'Maximum width and measure',
    text: 'The text wraps at 40 characters per line.',
    message:
      'A long explanation that wraps instead of stretching across the whole container of the page.',
    setup: ({ alert }) => {
      alert.measure = 40;
    },
  },
  {
    title: 'Alignment',
    text: 'Content follows start, center or end.',
    message: 'Aligned content.',
    setup: ({ alert, button }) => {
      alert.primaryAction = { id: 'ok', label: 'OK' };
      for (const align of ['start', 'center', 'end'] as const)
        button(align, () => {
          alert.align = align;
        });
    },
  },
  {
    title: 'Safe-area insets',
    text: 'Padding adds the device safe-area values.',
    message: 'Clear of the notch.',
    setup: ({ alert }) => {
      alert.safeArea = true;
      alert.safeAreaPadding = 8;
    },
  },
  {
    title: 'Contextual placement',
    text: 'The alert sits next to its anchor.',
    message: 'Attached to the button.',
    setup: ({ alert, target }) => {
      alert.open = false;
      const anchor = target.appendChild(
        target.ownerDocument.createElement('war-button'),
      );
      anchor.textContent = 'Anchor';
      anchor.addEventListener('click', () => {
        alert.anchor = anchor;
        alert.offset = 8;
        alert.placement = 'contextual';
        alert.autoClose = true;
        alert.show();
      });
    },
  },
]);
