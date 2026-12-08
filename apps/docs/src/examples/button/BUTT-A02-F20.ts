import type {
  WarButtonConfigDefaults,
  WarButtonDensity,
  WarButtonNamedSize,
  WarButtonShape,
} from '@warlockcode/warui';
import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'BUTT-A02-F20',
    title: 'Global size, density and shape defaults via WarConfigProvider',
    description:
      'Nest <war-config-provider> elements to cascade size, density, shape, and hitArea defaults per property without remounting buttons.',
    expectedBehavior:
      'Buttons follow their nearest provider; explicit button props override provider defaults, and removing the inner provider falls back to the outer provider.',
    controls: [
      choice('outerDensity', 'Outer density', 'comfortable', [
        'compact',
        'comfortable',
        'spacious',
      ]),
      choice('outerSize', 'Outer size', 'md', ['xs', 'sm', 'md', 'lg', 'xl']),
      choice('innerDensity', 'Inner density', 'compact', [
        'compact',
        'comfortable',
        'spacious',
      ]),
      choice('innerShape', 'Inner shape', 'pill', [
        'default',
        'square',
        'rounded',
        'pill',
      ]),
      check('useInner', 'Mount inner provider', true),
    ],
    render(
      target,
      { outerDensity, outerSize, innerDensity, innerShape, useInner },
    ) {
      const doc = target.ownerDocument;
      const outer = doc.createElement('war-config-provider') as HTMLElement & {
        button: WarButtonConfigDefaults;
      };
      outer.button = {
        density: String(outerDensity) as WarButtonDensity,
        size: String(outerSize) as WarButtonNamedSize,
      };
      outer.style.display = 'grid';
      outer.style.gap = 'var(--war-space-sm)';
      outer.style.padding = 'var(--war-space-sm)';
      outer.style.border = '1px dashed var(--war-color-border)';

      const outerBtn = button(doc, 'Outer provider button');
      outer.append(outerBtn);

      const container: HTMLElement = useInner
        ? (doc.createElement('war-config-provider') as HTMLElement & {
            button: WarButtonConfigDefaults;
          })
        : doc.createElement('div');

      if (useInner) {
        (
          container as HTMLElement & { button: WarButtonConfigDefaults }
        ).button = {
          density: String(innerDensity) as WarButtonDensity,
          shape: String(innerShape) as WarButtonShape,
        };
      }
      container.style.display = 'flex';
      container.style.flexWrap = 'wrap';
      container.style.gap = 'var(--war-space-sm)';
      container.style.padding = 'var(--war-space-sm)';
      container.style.border = '1px solid var(--war-color-border)';

      container.append(
        button(doc, 'Inherits inner'),
        button(doc, 'Explicit size=lg', [
          ['size', 'lg'],
          ['variant', 'tonal'],
        ]),
      );

      outer.append(container);
      target.append(outer);
    },
  },
  (frame) =>
    `<war-config-provider density="compact" shape="pill">\n  ${buttonSource(frame, 'Save')}\n</war-config-provider>`,
);
