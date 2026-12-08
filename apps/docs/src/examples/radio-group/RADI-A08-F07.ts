import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A08-F07', {
  title: 'Brand theming kit',
  text: 'Two brand colours become tokens with a contrast check.',
  props: { variant: 'segmented', value: 'team' },
  async setup({ element, button }) {
    const { createRadioGroupTheme } = await import('@warlockcode/warui');
    const hex = (digits: string) => `#${digits}`;
    button('Apply brand', () => {
      const theme = createRadioGroupTheme({
        primary: hex('1a237e'),
        onPrimary: hex('ffffff'),
      });
      for (const [name, value] of Object.entries(theme.tokens))
        element.style.setProperty(name, value);
      return theme;
    });
  },
});
