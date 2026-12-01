import { describe, expect, it } from 'vitest';
import { PrefixModeModel, type PrefixModeChange } from './prefix-mode.js';

function setup() {
  const changes: PrefixModeChange[] = [];
  const announced: string[] = [];
  const model = new PrefixModeModel({
    onModeChange: (detail) => changes.push(detail),
    onAnnounce: (text) => announced.push(text),
  });
  return { model, changes, announced };
}

describe('PrefixModeModel', () => {
  it('starts in the default mode with its placeholder', () => {
    const { model } = setup();
    expect(model.activeMode).toBe('all');
    expect(model.placeholder).toBe('Search…');
  });

  it('enters command mode and strips the prefix and leading whitespace', () => {
    const { model } = setup();
    expect(model.update('>  toggle')).toEqual({
      mode: 'commands',
      term: 'toggle',
      prefix: '>',
    });
    expect(model.activeMode).toBe('commands');
    expect(model.placeholder).toBe('Type a command');
    expect(model.listboxLabel).toBe('Commands');
  });

  it('recognizes the prefix only at position 0', () => {
    const { model, changes } = setup();
    expect(model.update('a>b')).toEqual({ mode: 'all', term: 'a>b' });
    expect(model.update(' >b').mode).toBe('all');
    expect(changes).toEqual([]);
  });

  it('keeps the mode when a prefix is typed after existing text', () => {
    const { model, changes } = setup();
    model.update('>');
    model.update('> a>b');
    expect(model.activeMode).toBe('commands');
    expect(changes).toHaveLength(1);
  });

  it('treats a second prefix character as part of the term', () => {
    const { model } = setup();
    expect(model.update('>>')).toEqual({
      mode: 'commands',
      term: '>',
      prefix: '>',
    });
  });

  it('normalizes the full-width prefix', () => {
    const { model } = setup();
    expect(model.update('＞open').mode).toBe('commands');
    expect(model.parse('＞open').term).toBe('open');
  });

  it('fires onModeChange once per transition with previous and next', () => {
    const { model, changes } = setup();
    model.update('>');
    model.update('> t');
    model.update('> to');
    model.update('');
    expect(changes).toEqual([
      { previous: 'all', next: 'commands' },
      { previous: 'commands', next: 'all' },
    ]);
  });

  it('announces each mode change politely', () => {
    const { model, announced } = setup();
    model.update('>');
    model.update('> x');
    model.update('');
    expect(announced).toEqual(['Command mode', 'All results']);
  });

  it('supports a custom prefix character', () => {
    const model = new PrefixModeModel({
      modes: [{ id: 'all' }, { id: 'commands', prefix: '!', label: 'Cmds' }],
    });
    expect(model.update('!run').mode).toBe('commands');
    expect(model.update('>run').mode).toBe('all');
  });

  it('parse does not change state or fire events', () => {
    const { model, changes } = setup();
    model.parse('>x');
    expect(model.activeMode).toBe('all');
    expect(changes).toEqual([]);
  });
});