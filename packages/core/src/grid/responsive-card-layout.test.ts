import { describe, expect, it } from 'vitest';
import {
  gridBuildCard,
  gridCardLayoutExperimental,
  gridLayoutMode,
} from './responsive-card-layout.js';

const cols = [
  { field: 'name', header: 'Name', cardRole: 'title' as const },
  { field: 'team', header: 'Team', cardRole: 'subtitle' as const },
  { field: 'age', header: 'Age' },
  { field: 'id', header: 'Id', cardRole: 'hidden' as const },
];
describe('cards', () => {
  it('mode by breakpoint', () => {
    expect(gridLayoutMode(500, { mode: 'cards', breakpoint: 600 })).toBe(
      'cards',
    );
    expect(gridLayoutMode(800, { mode: 'cards', breakpoint: 600 })).toBe(
      'table',
    );
    expect(gridLayoutMode(100, undefined)).toBe('table');
  });
  it('roles and hidden', () => {
    const c = gridBuildCard({ name: 'Ana', team: 'A', age: 30, id: 9 }, cols);
    expect(c).toEqual({
      title: 'Ana',
      subtitle: 'A',
      fields: [{ label: 'Age', value: '30' }],
    });
  });
  it('is experimental', () => expect(gridCardLayoutExperimental).toBe(true));
});
