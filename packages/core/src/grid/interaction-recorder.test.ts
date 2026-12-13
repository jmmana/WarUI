import { describe, expect, it } from 'vitest';
import { createGridInteractionRecorder } from './interaction-recorder.js';

describe('interaction recorder', () => {
  it('exports recorded steps', () => {
    const r = createGridInteractionRecorder();
    r.pointer('cell-1-a');
    r.keyboard('cell-1-a', 'Enter');
    const code = r.exportTest('edits');
    expect(code).toContain('tester.pointer("cell-1-a", "click")');
    expect(code).toContain('tester.keyboard("cell-1-a", "Enter")');
  });
});
