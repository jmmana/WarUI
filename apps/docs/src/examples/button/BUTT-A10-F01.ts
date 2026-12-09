import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A10-F01',
  title: 'Colour design tokens for button surfaces, text and borders',
  description:
    '--war-button-background, --war-button-foreground and --war-button-border recolour the button with no selector overrides.',
  expectedBehavior: 'Both buttons are recoloured through tokens only.',
  markup: `<war-button style="--war-button-background: var(--war-color-neutral-container); --war-button-foreground: var(--war-color-on-surface)">Tokens</war-button><war-button disabled>Disabled</war-button>`,
});
