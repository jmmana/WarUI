import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';
import {
  warButtonMigrate,
  warButtonResolveDeprecatedProps,
  warButtonCodemod,
  warButtonMigrationMap,
  type WarButtonMigrationLibrary,
} from '../../../../../packages/components/src/components/button/button-migration.js';
export default buttonExample(
  {
    featureId: 'BUTT-A14-F15',
    title: 'Deprecation lifecycle with sunset notices',
    description:
      'The deprecated kind prop resolves to variant, warns once per session in development and never in production.',
    expectedBehavior:
      'The first render logs one DEPRECATED_PROP warning; later renders and production mode stay silent; variant wins over kind.',
    controls: [
      check('development', 'Development mode', true),
      check('both', 'Also set variant', false),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const output = doc.createElement('output');
      output.setAttribute('aria-live', 'polite');
      const warned = new Set<string>();
      const log = doc.createElement('ol');
      const warn = (message: string) =>
        log.append(
          Object.assign(doc.createElement('li'), { textContent: message }),
        );
      let resolved: string | undefined;
      for (let i = 0; i < 3; i++)
        resolved = warButtonResolveDeprecatedProps(
          { kind: 'outline', variant: values.both ? 'solid' : undefined },
          warned,
          warn,
          Boolean(values.development),
        );
      const el = button(doc, 'Save');
      el.setAttribute('variant', resolved ?? 'solid');
      output.textContent = `Resolved variant: ${resolved}; warnings logged: ${log.children.length}`;
      target.append(el, log, output);
    },
  },
  (frame) =>
    buttonSource(frame, 'Save') +
    '\n// kind is deprecated since v2 and removed in v4; use variant',
);
