import type { Example } from '../../lib/examples.js';
import {
  bodyOverflowModes,
  bodyPaddings,
  renderPanel,
} from '../../lib/panel-demo.js';

const source = `<war-panel title="Log viewer" body-overflow="auto" body-padding="md" body-class="log">
  <div slot="body">...long content...</div>
  <span slot="footer">Header and footer stay fixed</span>
</war-panel>
// bodyOverflow: 'auto' | 'scroll' | 'hidden'
// bodyPadding: 'none' | 'sm' | 'md' | 'lg'
// The body is tabindex=0 only when it overflows and has no focusable children.`;

export default {
  featureId: 'DASH-A02-F08',
  title: 'Panel body slot and overflow behaviour',
  description:
    'A small panel holds long text. The body overflow mode and padding scale are configurable.',
  expectedBehavior:
    'The body scrolls or clips according to the mode while the header and footer stay fixed. With auto, scrollbars appear only when the content exceeds the body. A scrolling body is keyboard-focusable only when it overflows and has no focusable children. Padding changes apply immediately.',
  status: 'experimental',
  controls: [
    {
      name: 'bodyOverflow',
      label: 'bodyOverflow',
      type: 'select',
      default: 'auto',
      options: bodyOverflowModes.map((v) => ({ value: v, label: v })),
    },
    {
      name: 'bodyPadding',
      label: 'bodyPadding',
      type: 'select',
      default: 'md',
      options: bodyPaddings.map((v) => ({ value: v, label: v })),
    },
    {
      name: 'lines',
      label: 'Content lines',
      type: 'number',
      default: 12,
      min: 0,
      max: 100,
    },
  ],
  api: [
    {
      kind: 'Slot',
      name: 'body',
      description: 'Main panel content. Fills the height between header and footer.',
    },
    {
      kind: 'Property',
      name: 'bodyOverflow',
      type: "'auto' | 'scroll' | 'hidden'",
      description: 'Overflow mode of the body. Default auto.',
    },
    {
      kind: 'Property',
      name: 'bodyPadding',
      type: "'none' | 'sm' | 'md' | 'lg'",
      description: 'Body padding from the spacing tokens. Default md.',
    },
    {
      kind: 'Property',
      name: 'bodyClass',
      type: 'string',
      description: 'Class applied to the body element.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const count = Math.max(0, Math.floor(Number(values.lines)));
    const body = doc.createElement('div');
    for (let n = 1; n <= count; n++) {
      const line = doc.createElement('p');
      line.style.margin = '0';
      line.textContent = `Line ${n}: log entry text for the scrolling body.`;
      body.append(line);
    }
    target.append(
      renderPanel(doc, {
        id: 'log-viewer',
        title: 'Log viewer',
        height: '12rem',
        body,
        bodyOverflow:
          bodyOverflowModes.find((m) => m === values.bodyOverflow) ?? 'auto',
        bodyPadding:
          bodyPaddings.find((p) => p === values.bodyPadding) ?? 'md',
        bodyClass: 'war-demo-body',
        footerText: 'Header and footer stay fixed',
      }),
    );
  },
} satisfies Example;