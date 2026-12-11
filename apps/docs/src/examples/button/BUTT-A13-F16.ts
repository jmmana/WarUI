import { button, buttonExample, buttonSource, check } from '../../lib/button-example.js';
import { warButtonRunAxe, type WarButtonAxeEngine } from '../../../../../packages/components/src/components/button/button-verification.js';

export default buttonExample({
  featureId: 'BUTT-A13-F16', title: 'Local axe accessibility scan',
  description: 'Runs an injected, locally bundled axe-core engine. No remote script or telemetry is loaded.',
  expectedBehavior: 'Scan reports actual axe violations, or explicitly reports that the local engine is unavailable. Automated scans do not replace keyboard and AT testing.',
  controls: [check('missingLabel', 'Remove accessible label', false)],
  render(target, values) {
    const doc = target.ownerDocument;
    const region = doc.createElement('section'); region.setAttribute('aria-label', 'Scan target');
    region.append(button(doc, values.missingLabel ? '' : 'Save'));
    const scan = doc.createElement('button'); scan.textContent = 'Scan this example';
    const output = doc.createElement('output'); output.setAttribute('aria-live', 'polite');
    scan.addEventListener('click', () => {
      const engine = (doc.defaultView as unknown as { axe?: WarButtonAxeEngine } | null)?.axe;
      if (!engine) { output.textContent = 'Pending: bundle axe-core locally and expose window.axe to enable this scan.'; return; }
      void warButtonRunAxe(region, engine).then((result) => { output.textContent = JSON.stringify(result, null, 2); }, (error: unknown) => { output.textContent = String(error); });
    });
    target.append(region, scan, output);
  },
}, (frame) => buttonSource(frame, 'Save'));
