import { WarButtonIconRegistry } from '@warlockcode/warui/components/button/button-sprite.js';
import {
  button,
  buttonExample,
  buttonSource,
  choice,
} from '../../lib/button-example.js';
export default buttonExample(
  {
    featureId: 'BUTT-A11-F13',
    title: 'Shared SVG sprite registry',
    description:
      'A document-scoped, namespaced registry stores each icon once. SVG use references inherit the button colour; labels supply accessible names.',
    expectedBehavior:
      'Increasing the instance count adds use references while retaining one path definition. External sprites must be same-origin; rejected origins use the local definition.',
    controls: [choice('count', 'Buttons', '20', ['20', '200', '2000'])],
    render(target, { count }) {
      const doc = target.ownerDocument;
      const registry = WarButtonIconRegistry.forDocument(doc, 'button-demo');
      registry.registerIcons({
        add: { path: 'M2 11H11V2H13V11H22V13H13V22H11V13H2Z' },
      });
      for (let i = 0; i < (Number(count) || 20); i++) {
        const el = button(doc, `Add ${i + 1}`);
        const icon = registry.iconRef('add');
        icon.setAttribute('slot', 'start');
        el.append(icon);
        target.append(el);
      }
      const output = doc.createElement('output');
      output.textContent = `${count} references, ${doc.querySelectorAll('#button-demo-add path').length} path definition`;
      target.append(output);
    },
  },
  (frame) => buttonSource(frame, 'Add'),
);
