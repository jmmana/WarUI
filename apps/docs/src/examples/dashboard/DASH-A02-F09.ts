import type { Example } from '../../lib/examples.js';
import {
  footerAlignments,
  renderPanel,
} from '../../lib/panel-demo.js';

const source = `<war-panel title="Sales" footer-text="Updated 2 min ago" footer-align="start"></war-panel>

<war-panel title="Orders" footer-align="space-between">
  <span slot="footer">Updated 2 min ago</span>
  <a slot="footer" href="/orders">View details</a>
</war-panel>
// No footer element renders without footerText or a footer slot.
// A footer slot takes precedence over footerText.`;

export default {
  featureId: 'DASH-A02-F09',
  title: 'Panel footer slot',
  description:
    'Two panels: one uses footerText, the other a custom footer slot with a link.',
  expectedBehavior:
    'The footer appears or disappears and the body height adjusts without shifting anything else. Alignment changes apply immediately. The link in the custom footer is focusable. The custom footer takes precedence over footerText; an empty footerText renders no footer.',
  status: 'experimental',
  controls: [
    { name: 'showFooter', label: 'showFooter', type: 'checkbox', default: true },
    {
      name: 'footerAlign',
      label: 'footerAlign',
      type: 'select',
      default: 'start',
      options: footerAlignments.map((v) => ({ value: v, label: v })),
    },
    {
      name: 'footerText',
      label: 'footerText',
      type: 'text',
      default: 'Updated 2 min ago',
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'footerText',
      type: 'string',
      description: 'Built-in footer text. An empty string is treated as absent.',
    },
    {
      kind: 'Slot',
      name: 'footer',
      description: 'Custom footer content. Takes precedence over footerText.',
    },
    {
      kind: 'Property',
      name: 'showFooter',
      type: 'boolean',
      description: 'Set to false to omit the footer. Default true.',
    },
    {
      kind: 'Property',
      name: 'footerAlign',
      type: "'start' | 'center' | 'end' | 'space-between'",
      description: 'Inline alignment of footer content. Default start.',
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
    const showFooter = values.showFooter === true;
    const footerAlign =
      footerAlignments.find((a) => a === values.footerAlign) ?? 'start';
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');

    const custom = doc.createDocumentFragment();
    const stamp = doc.createElement('span');
    stamp.textContent = 'Updated 2 min ago';
    const link = doc.createElement('a');
    link.href = '#view-details';
    link.textContent = 'View details';
    link.addEventListener('click', (event) => {
      event.preventDefault();
      status.textContent = "Link 'View details' activated";
    });
    custom.append(stamp, link);

    const row = doc.createElement('div');
    row.style.cssText =
      'display:flex;flex-wrap:wrap;gap:var(--war-space-md);align-items:flex-start;';
    const body = (text: string) => doc.createTextNode(text);
    row.append(
      renderPanel(doc, {
        id: 'text-footer',
        title: 'footerText',
        height: '10rem',
        body: body('Footer provided by footerText.'),
        showFooter,
        footerText: String(values.footerText),
        footerAlign,
      }),
      renderPanel(doc, {
        id: 'slot-footer',
        title: 'Footer slot',
        height: '10rem',
        body: body('Footer provided by the slot.'),
        showFooter,
        footerText: String(values.footerText),
        footerSlot: custom,
        footerAlign,
      }),
    );
    target.append(row, status);
  },
} satisfies Example;