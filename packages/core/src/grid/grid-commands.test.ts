import { describe, expect, it } from 'vitest';
import { createCommandSurfaces, type SurfaceCommand } from './grid-commands.js';

interface Row {
  id: string;
  status: string;
}
const log: string[] = [];
const commands: SurfaceCommand<Row>[] = [
  {
    id: 'approve',
    label: 'Approve',
    icon: 'check',
    surfaces: ['rowColumn', 'cell', 'contextMenu'],
    when: (c) => c.row?.status === 'open',
    run: (c) => void log.push('approve ' + c.surface),
  },
  {
    id: 'open',
    label: 'Open',
    surfaces: ['contextMenu', 'chartTooltip'],
    run: (c) => void log.push('open ' + c.surface),
  },
  {
    id: 'bad',
    label: 'Bad',
    surfaces: ['cell'],
    when: () => {
      throw new Error('x');
    },
    run: () => undefined,
  },
];
describe('GRID-A22-F31 command surfaces', () => {
  it('shows a command only on enabled surfaces where the predicate passes', () => {
    const errors: string[] = [];
    const s = createCommandSurfaces<Row>({
      commands,
      onError: (id) => errors.push(id),
      labels: { approve: 'Aprobar' },
    });
    const open = { id: 'r1', status: 'open' };
    expect(
      s
        .forSurface({ surface: 'rowColumn', row: open })
        .inline.map((i) => i.label),
    ).toEqual(['Aprobar']);
    expect(
      s.forSurface({ surface: 'rowColumn', row: { id: 'r2', status: 'done' } })
        .inline,
    ).toEqual([]);
    expect(
      s
        .forSurface({ surface: 'contextMenu', row: open })
        .inline.map((i) => i.id),
    ).toEqual(['approve', 'open']);
    expect(
      s.forSurface({ surface: 'cell', row: open }).inline.map((i) => i.id),
    ).toEqual(['approve']);
    expect(errors).toEqual(['bad']);
  });
  it('passes the context to one handler, overflows long cells and ignores row-less tooltips', () => {
    const events: unknown[] = [];
    const s = createCommandSurfaces<Row>({
      commands,
      maxInline: 1,
      onCommandRun: (e) => events.push(e),
    });
    expect(
      s.run('approve', {
        surface: 'cell',
        row: { id: 'r1', status: 'open' },
        rowId: 'r1',
      }),
    ).toBe(true);
    expect(log).toEqual(['approve cell']);
    expect(events).toEqual([{ id: 'approve', surface: 'cell', rowId: 'r1' }]);
    expect(s.run('approve', { surface: 'chartTooltip' })).toBe(false);
    expect(s.forSurface({ surface: 'chartTooltip' }).inline).toEqual([]);
    const many = createCommandSurfaces<Row>({
      commands: [
        commands[1]!,
        { ...commands[1]!, id: 'o2', surfaces: ['cell'] },
        { ...commands[1]!, id: 'o3', surfaces: ['cell'] },
      ],
      maxInline: 1,
    });
    expect(
      many
        .forSurface({ surface: 'cell', row: { id: 'r', status: '' } })
        .overflow.map((i) => i.id),
    ).toEqual(['o3']);
  });
});
