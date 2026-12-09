import { alertArea } from './alert-feature-example.js';

export const alertThemingExample = alertArea('A08', [
  {
    title: 'Core design tokens',
    text: 'Custom properties restyle the alert.',
    message: 'Tokenised.',
    setup: ({ alert, button }) => {
      button('Apply tokens', () => {
        alert.style.setProperty('--war-alert-radius', '0');
        alert.style.setProperty('--war-alert-border-width', '4px');
      });
    },
  },
  {
    title: 'Light and dark schemes',
    text: 'Switch the color scheme.',
    message: 'Scheme aware.',
    setup: ({ alert, button }) => {
      for (const scheme of ['light', 'dark', 'system'] as const)
        button(scheme, () => {
          alert.colorScheme = scheme;
        });
    },
  },
  {
    title: 'High contrast',
    text: 'Swaps to system canvas colors.',
    message: 'Maximum contrast.',
    setup: ({ alert, button }) => {
      button('Toggle', () => {
        alert.highContrast = !alert.highContrast;
      });
    },
  },
  {
    title: 'Density presets',
    text: 'Three densities.',
    message: 'Dense or roomy.',
    setup: ({ alert, button }) => {
      for (const density of ['compact', 'comfortable', 'spacious'] as const)
        button(density, () => {
          alert.density = density;
        });
    },
  },
  {
    title: 'Shadow parts',
    text: '::part() reaches internal regions.',
    message: 'Styled through parts.',
    setup: ({ alert, target }) => {
      const style = target.appendChild(
        target.ownerDocument.createElement('style'),
      );
      style.textContent =
        'war-alert.parts::part(icon) { transform: scale(1.5); }';
      alert.className = 'parts';
      alert.closable = true;
    },
  },
  {
    title: 'Severity token mapping',
    text: 'Each severity takes its own tokens.',
    message: 'Custom error colors.',
    setup: ({ alert, button }) => {
      alert.severityTokens = {
        error: {
          background: 'var(--war-color-neutral)',
          foreground: 'var(--war-color-on-neutral)',
        },
      };
      button('Error', () => {
        alert.severity = 'error';
      });
      button('Info', () => {
        alert.severity = 'info';
      });
    },
  },
  {
    title: 'Motion tokens',
    text: 'Duration and easing come from tokens.',
    message: 'Slow fade.',
    setup: ({ alert, button }) => {
      alert.style.setProperty('--war-alert-duration', '800ms');
      alert.transitionDuration = 800;
      button('Toggle', () => alert.toggle());
    },
  },
  {
    title: 'Brand token packages',
    text: 'One call applies a brand.',
    message: 'Branded.',
    setup: ({ alert, button }) => {
      button('Apply brand', () =>
        alert.applyBrandTokens({
          radius: '1.5rem',
          padding: '1.5rem',
          'border-width': '3px',
        }),
      );
      button('Reset', () => alert.applyBrandTokens({}));
    },
  },
  {
    title: 'Semantic token layers',
    text: 'Semantic variables map onto component tokens.',
    message: 'Mapped tokens.',
    setup: ({ alert, button }) => {
      alert.style.setProperty('--brand-corner', '1rem');
      button('Map', () => {
        alert.tokenMap = { radius: '--brand-corner' };
      });
      button('Unmap', () => {
        alert.tokenMap = {};
      });
    },
  },
  {
    title: 'Runtime theme switching',
    text: 'Themes swap without rebuilding the DOM.',
    message: 'Switch me.',
    setup: ({ alert, button }) => {
      let round = false;
      button('Switch theme', () => {
        round = !round;
        alert.theme = { radius: round ? '2rem' : '0' };
      });
    },
  },
  {
    title: 'Token inspector',
    text: 'Lists every token with its value.',
    message: 'Inspect me.',
    setup: ({ alert, button, log }) => {
      alert.theme = { radius: '8px' };
      button('inspectTokens()', () => {
        for (const token of alert.inspectTokens())
          log(
            `${token.name}: ${token.value || '(default)'} - ${token.description}`,
          );
      });
    },
  },
  {
    title: 'Print tokens',
    text: 'Printing drops shadows and actions.',
    message: 'Print this page.',
    setup: ({ alert, target, button }) => {
      alert.elevation = 2;
      button('Print', () => target.ownerDocument.defaultView?.print());
    },
  },
]);
