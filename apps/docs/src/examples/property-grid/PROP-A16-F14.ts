import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F14',
  title: 'Jump to a point in the history',
  description:
    'goTo(index) undoes or redoes until that many steps are applied, as one change: one war-value-change with the net change of each property and one war-history-change with reason jump. It returns false out of range or when already there.',
  expectedBehavior:
    'Make 8 edits, then click an entry or type a number and press Go. The log gets one line per jump.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: propertyGridSources(
    'grid.history = { showPanel: true };\nawait grid.goTo(3);',
  ),
  async render(target, values) {
    const lines: string[] = [];
    let show: (text: string) => void = () => {};
    const log = (line: string) => {
      lines.push(line);
      show(lines.join('\n'));
    };
    const grid = await renderPropertyGrid(
      target,
      { history: { showPanel: true }, value: { width: 0, height: 0 } },
      {
        'war-value-change': (event) => {
          const { records } = (event as CustomEvent<{ records: unknown[] }>)
            .detail;
          if (grid.getHistoryLength() === 8)
            log(`change with ${records.length} record(s)`);
        },
        'war-history-change': (event) => {
          const { reason, index } = (
            event as CustomEvent<{ reason: string; index: number }>
          ).detail;
          if (reason === 'jump') log(`jump to ${index}`);
        },
      },
    );
    addButton(target, 'Make 8 edits', async () => {
      for (let i = 1; i <= 8; i++)
        await grid.setValue(i % 2 ? 'width' : 'height', i * 10, {
          record: true,
        });
    });
    const input = target.ownerDocument.createElement('input');
    input.type = 'number';
    input.value = '0';
    input.setAttribute('aria-label', 'History index');
    target.append(input);
    addButton(target, 'Go', () => grid.goTo(Number(input.value)));
    show = addPanel(target, 'Events', true);
  },
};

export default example;
