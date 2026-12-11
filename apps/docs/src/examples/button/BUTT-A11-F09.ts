import {
  warButtonLite,
  warButtonLiteCss,
} from '@warlockcode/warui/components/button/button-lite.js';
import {
  button,
  buttonExample,
  buttonSource,
  choice,
} from '../../lib/button-example.js';
export default buttonExample(
  {
    featureId: 'BUTT-A11-F09',
    title: 'Native Lite buttons for dense cells',
    description:
      'A stateless native subset: no loading, ripple, icon loader or wrapper. The stylesheet uses the same public button tokens. Timings describe this browser only, not a reference-device certification.',
    expectedBehavior:
      'Each instance contains one native button and one text node. The measured creation time and element count update when the count changes.',
    controls: [choice('count', 'Count', '1000', ['1000', '5000', '10000'])],
    render(target, { count }) {
      const doc = target.ownerDocument;
      const sheet = doc.createElement('style');
      sheet.textContent = warButtonLiteCss;
      const output = doc.createElement('output');
      output.setAttribute('aria-live', 'off');
      const panel = doc.createElement('div');
      const started = performance.now();
      for (let index = 0; index < Number(count); index++)
        panel.append(warButtonLite(doc, { label: `Action ${index + 1}` }));
      output.textContent = `${panel.children.length} elements; creation ${(performance.now() - started).toFixed(2)} ms`;
      target.append(button(doc, 'Reference WarButton'), sheet, output, panel);
    },
  },
  (frame) => buttonSource(frame, 'Action'),
);
