import { describe, expect, it } from 'vitest';
import { createGridFilterCommands } from './filter-commands.js';

describe('filter commands', () => {
  it('runs against the active grid via name or shortcut', () => {
    const ran: string[] = [];
    const c = createGridFilterCommands();
    c.register('clear', (g) => ran.push(`clear:${g}`), 'Ctrl+Shift+F');
    expect(c.execute('clear')).toBe(false);
    c.setActiveGrid('orders');
    expect(c.handleShortcut('Ctrl+Shift+F')).toBe(true);
    expect(c.execute('missing')).toBe(false);
    expect(ran).toEqual(['clear:orders']);
  });
});
