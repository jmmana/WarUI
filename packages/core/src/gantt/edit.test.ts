import { describe, expect, it } from 'vitest';
import {
  createWorkCalendar,
  indentTask,
  insertTask,
  outdentTask,
  removeTask,
  type GanttTask,
} from './index.js';

const calendar = createWorkCalendar();
const flat: GanttTask[] = [
  { id: 'p', name: 'P' },
  { id: 'a', name: 'A', parentId: 'p' },
  { id: 'b', name: 'B', parentId: 'p' },
  { id: 'c', name: 'C' },
];
const nested: GanttTask[] = [
  { id: 'p', name: 'P', children: [{ id: 'a', name: 'A' }] },
  { id: 'c', name: 'C' },
];
const shape = (tasks: readonly GanttTask[]) =>
  tasks.map((t) => `${t.id}:${t.parentId ?? ''}`).join(' ');

describe('outline editing', () => {
  it('inserts after a task and its children', () => {
    const next = insertTask(flat, calendar, { id: 'n', name: 'N' }, 'p');
    expect(shape(next)).toBe('p: a:p b:p n: c:');
    expect(next[0]).toBe(flat[0]);
  });

  it('indents, outdents and keeps untouched objects', () => {
    const indented = indentTask(flat, calendar, 'c')!;
    expect(shape(indented)).toBe('p: a:p b:p c:p');
    expect(shape(outdentTask(indented, calendar, 'a')!)).toBe('p: b:p c:p a:');
    expect(indentTask(flat, calendar, 'a')).toBeUndefined();
    expect(outdentTask(flat, calendar, 'c')).toBeUndefined();
  });

  it('keeps a nested list nested', () => {
    const next = indentTask(nested, calendar, 'c')!;
    expect(next).toHaveLength(1);
    expect(next[0]!.children!.map((t) => t.id)).toEqual(['a', 'c']);
    expect(outdentTask(next, calendar, 'c')!.map((t) => t.id)).toEqual([
      'p',
      'c',
    ]);
  });

  it('removes a task with its children', () => {
    const removed = removeTask(flat, calendar, 'p')!;
    expect(removed.ids).toEqual(['p', 'a', 'b']);
    expect(shape(removed.tasks)).toBe('c:');
    expect(removeTask(flat, calendar, 'nope')).toBeUndefined();
  });
});
