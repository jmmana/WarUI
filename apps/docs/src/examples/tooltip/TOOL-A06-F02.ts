import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A06-F02',
    title: 'Light, dark, and brand',
    description: 'Use theme-following colors or select a fixed color pair.',
    expectedBehavior:
      'Change the variant or swap the example theme. Auto follows the surrounding palette. Dark and light keep their named color pairs.',
    controls: [
      choice('variant', 'Variant', 'auto', ['auto', 'dark', 'light', 'brand']),
      check('dark', 'Dark example theme'),
    ],
    render(target, { variant, dark }) {
      const { stage, button, tip } = demo(target);
      stage.style.colorScheme = dark === true ? 'dark' : 'light';
      stage.style.setProperty('--war-color-surface', 'Canvas');
      stage.style.setProperty('--war-color-on-surface', 'CanvasText');
      stage.style.background = 'Canvas';
      stage.style.color = 'CanvasText';
      tip(button('Account settings'), {
        variant:
          variant === 'dark' || variant === 'light' || variant === 'brand'
            ? variant
            : 'auto',
        content: 'Choose the settings that apply to your account.',
        open: true,
      });
    },
  },
  '<button type="button">Account settings</button>',
  [
    ['variant', 'brand'],
    ['content', 'Choose the settings that apply to your account.'],
  ],
);
