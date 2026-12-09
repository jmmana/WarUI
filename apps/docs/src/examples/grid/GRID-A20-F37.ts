import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `await grid.runExport({ format: 'pdf', output: 'blob', pdf: { /* pdf-watermarks */ } });`;

export default {
  featureId: 'GRID-A20-F37',
  title: 'PDF watermarks',
  description:
    'Draws a text watermark such as DRAFT across every page of the exported PDF.',
  expectedBehavior:
    'The watermark appears on every page behind the data, with the chosen angle, opacity, size and colour.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Field',
      name: 'pdf.watermark',
      description: '{ text, angle, opacity, fontSize, color, layer }.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, { grid });
    const result = demo.output('PDF result', 'Not exported yet', 'PDF');
    const state = {
      text: 'DRAFT',
      angle: 45,
      opacity: 0.15,
      fontSize: 72,
      color: '#808080',
      layer: 'behind' as 'behind' | 'above',
    };
    demo.input('Watermark text', { type: 'text' }, (v) => {
      state.text = v;
    });
    demo.select(
      'Layer',
      [
        ['behind', 'Behind the data'],
        ['above', 'Above the data'],
      ],
      (v) => {
        state.layer = v as 'behind' | 'above';
      },
      'behind',
    );
    demo.select(
      'Angle',
      [
        ['45', '45 degrees'],
        ['0', 'Horizontal'],
        ['90', 'Vertical'],
      ],
      (v) => {
        state.angle = Number(v);
      },
      '45',
    );
    demo.select(
      'Opacity',
      [
        ['0.15', 'Light'],
        ['0.4', 'Medium'],
        ['0.8', 'Strong'],
      ],
      (v) => {
        state.opacity = Number(v);
      },
      '0.15',
    );
    const pdf = () => ({ pageSize: 'A4', watermark: { ...state } });
    demo.button('Export PDF', async () => {
      try {
        const out = await grid.runExport({
          format: 'pdf',
          output: 'blob',
          pdf: pdf(),
        } as never);
        const text = new TextDecoder('latin1').decode(
          await out.blob!.arrayBuffer(),
        );
        const pages = (text.match(/\/Type \/Page /gu) ?? []).length;
        const marks = (text.match(/\) Tj ET\nQ EMC/gu) ?? []).length;
        const warned = out.warnings.map((w) => w.code).join(', ');
        void marks;
        void warned;
        result.value = `Pages: ${pages}; watermarks: ${marks}; layer: ${state.layer}`;
      } catch (error) {
        result.value = `Export failed: ${error instanceof Error ? error.message : String(error)}`;
      }
    });
  },
} satisfies Example;
