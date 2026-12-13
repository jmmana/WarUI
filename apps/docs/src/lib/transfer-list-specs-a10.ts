import {
  transferGenerate,
  transferPeople,
  transferWords,
  type TransferElement,
} from './transfer-list-kit.js';
import type { TransferSpec } from './transfer-list-specs.js';

void [transferGenerate, transferPeople, transferWords];
export type { TransferElement };

export const transferSpecsA10: Record<string, TransferSpec> = {
  'TRAN-A10-F01': [
    'Default Theme Powered by Design Tokens',
    'Hovering a token row in the inspector outlines every sub-element that uses it. Switching to resolved values shows the computed value for the current theme. Nothing is styled by hard-coded literals.',
    {
      props: {
        tokens: { accent: 'var(--war-color-primary)', radius: '0.75rem' },
      },
    },
  ],
  'TRAN-A10-F02': [
    'Light and Dark Themes with System Preference',
    'Changing the theme instantly recolors lists, buttons, scrollbars, checkboxes and focus rings. Selection, scroll position and keyboard focus are unchanged. In auto mode, toggling the simulated OS preference switches the theme live.',
    { props: { theme: 'auto' } },
  ],
  'TRAN-A10-F03': [
    'High-Contrast Theme and Forced-Colors Support',
    'In high contrast, selected items show a border plus a check icon and the focus ring is at least 3px. With forced-colors emulated, the component uses system colors (Highlight, HighlightText, ButtonText, GrayText) and every state remains dist',
    {
      props: {
        theme: 'high-contrast',
        defaultSelectedKeys: { source: ['read'] },
        isItemDisabled: (i: unknown) => i === 'audit',
      },
    },
  ],
  'TRAN-A10-F04': [
    'Instance-Scoped Token Overrides',
    'Adjusting controls changes only the right instance, live. The source code panel updates to show the equivalent CSS or option code. Reset restores the defaults.',
    {
      props: {
        tokens: {
          accent: 'var(--war-color-secondary)',
          radius: '0.25rem',
          paneWidth: '16rem',
        },
      },
    },
  ],
  'TRAN-A10-F05': [
    'Size Scale (sm / md / lg)',
    'Switching size rescales item height, font, icons, checkboxes and move buttons. Alignment guides confirm the list matches neighbouring controls at each size.',
    { props: { size: 'sm', showMoveAll: true } },
  ],
  'TRAN-A10-F06': [
    'Density Scale (compact / comfortable / spacious)',
    'Changing density alters row padding and gaps. The visible row count updates while font size stays constant. Size and density combine predictably across all 9 combinations.',
    { props: { size: 'lg', density: 'spacious' } },
  ],
  'TRAN-A10-F07': [
    'Part-Based Styling via ::part',
    'The overlay labels every part. Choosing a part highlights it. CSS typed into the editor that targets ::part() applies live to the component.',
    {
      props: {
        classNames: { item: 'demo-item', button: 'demo-button' },
        showMoveAll: true,
      },
    },
  ],
  'TRAN-A10-F08': [
    'Class Slots for Framework Wrappers',
    'Classes appear on the matching elements and update live. In function mode, selected items gain the class returned for selected:true.',
    {
      props: {
        classNames: {
          item: (s: { selected: boolean }) => (s.selected ? 'demo-picked' : ''),
          root: 'demo-root',
        },
        defaultSelectedKeys: { source: ['read'] },
      },
    },
  ],
  'TRAN-A10-F09': [
    'State Styling Hooks via Data Attributes',
    'While dragging, the target panel gains data-drop-target and custom CSS highlights it. Emptying a list sets data-empty on that panel.',
    {
      props: {
        defaultSelectedKeys: { source: ['read'] },
        isItemDisabled: (i: unknown) => i === 'audit',
      },
    },
  ],
  'TRAN-A10-F10': [
    'Unstyled Mode',
    'In unstyled mode the component is plain but fully operable by keyboard and mouse. Applying the user CSS shows that a complete restyle is possible.',
    { props: { unstyled: true } },
  ],
  'TRAN-A10-F11': [
    'Headless Mode with State and Prop Getters',
    'All layouts support selection, keyboard navigation and moving items. The prop inspector shows the ARIA attributes being applied.',
    { props: { showMoveAll: true } },
  ],
  'TRAN-A10-F12': [
    'Tailwind Integration',
    'Utility classes style each part. Data-attribute variants style selected and focused states. Toggling dark mode applies dark: utilities.',
    {
      props: {
        classNames: { item: 'data-[selected]:font-bold', panel: 'group' },
      },
    },
  ],
  'TRAN-A10-F13': [
    'CSS-in-JS Integration and Typed Token Object',
    'Styles defined in JS reference token variables. Switching theme updates the visuals without regenerating styles.',
    {
      props: {
        tokens: {
          surface: 'var(--war-color-surface)',
          accent: 'var(--war-color-primary)',
          focusRingWidth: '4px',
        },
      },
    },
  ],
  'TRAN-A10-F14': [
    'Transfer Animation Tokens',
    'Moved items animate from their old position to their new one. Stagger offsets multi-item moves. A duration of 0 moves items instantly. The transfer event fires before the animation starts.',
    {
      props: {
        animation: 'slide',
        animationDuration: 250,
        animationStagger: 40,
      },
    },
  ],
  'TRAN-A10-F15': [
    'Reduced Motion Support',
    'With reduced motion active, items appear in the target with no translation, either instantly or with a crossfade of 100ms or less.',
    { props: { animation: 'fade', reducedMotion: 'auto' } },
  ],
  'TRAN-A10-F16': [
    'RTL and Logical-Property Theming',
    'Switching to RTL swaps panel order visually, mirrors arrow icons and moves accent borders to the inline-start edge. Keyboard arrow semantics follow the visual direction.',
    { props: { dir: 'rtl', showMoveAll: true } },
  ],
  'TRAN-A10-F17': [
    'Themeable Icon Slots',
    'Swapping the icon set updates every button. Icons stay sized and colored by tokens. Text-only mode shows labelled buttons with no icons.',
    {
      props: {
        showMoveAll: true,
        searchable: true,
        icons: {
          moveRight: '⇒',
          moveLeft: '⇐',
          moveAllRight: '⇛',
          moveAllLeft: '⇚',
          search: '⌕',
          check: '✓',
        },
      },
    },
  ],
  'TRAN-A10-F18': [
    'Theme Scoping and Nesting',
    'Each list resolves its theme from the nearest scope. The resolution path panel shows which scope supplied the theme.',
    { props: { theme: 'inherit' } },
  ],
  'TRAN-A10-F19': [
    'Docs Theme Builder with Export',
    'Edits reflect instantly in the preview. Export produces valid output that, when applied, renders identically to the preview. The URL encodes the theme so it can be shared.',
    {
      props: {
        tokens: {
          accent: 'var(--war-color-primary)',
          motionDuration: '200ms',
          radius: '0.5rem',
        },
      },
    },
  ],
  'TRAN-A10-F20': [
    'Theme Preview Matrix and Contrast Checker',
    'Each cell renders a forced state. The contrast panel lists token pairs with ratios and pass/fail. Clicking a failure jumps to that token editor.',
    { props: { forceState: 'focus', theme: 'high-contrast' } },
  ],
};
