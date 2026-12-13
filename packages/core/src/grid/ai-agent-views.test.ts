import { describe, expect, it } from 'vitest';
import { agentPayloadAllowed, planAgentCommands } from './ai-agent-views.js';

describe('ai agent views', () => {
  it('blocks row values in schema-only mode', () => {
    expect(agentPayloadAllowed({ rows: [{ a: 1 }] }, 'schemaOnly')).toBe(false);
    expect(agentPayloadAllowed({ schema: [] }, 'schemaOnly')).toBe(true);
    expect(agentPayloadAllowed({ rows: [{ a: 1 }] }, 'full')).toBe(true);
  });
  it('splits allowed commands from ones needing clarification', () => {
    const r = planAgentCommands(
      [
        { op: 'hide', scope: 'view' },
        { op: 'sum', scope: 'data' },
      ],
      ['view'],
    );
    expect(r).toEqual({ allowed: ['hide'], clarify: ['sum'] });
  });
});
