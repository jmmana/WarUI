import { describe, expect, it } from 'vitest';
import { decideAiChatCommand } from './ai-chat-panel.js';

describe('decideAiChatCommand', () => {
  const sort = { op: 'sort', scope: 'view', mutates: false };
  const edit = { op: 'edit', scope: 'data', mutates: true };
  it('is disabled by default', () => {
    expect(decideAiChatCommand({ scopes: ['view'] }, sort).status).toBe(
      'disabled',
    );
  });
  it('refuses outside scopes', () => {
    expect(
      decideAiChatCommand({ enabled: true, scopes: ['view'] }, edit).status,
    ).toBe('refused');
  });
  it('asks to confirm mutations', () => {
    const o = { enabled: true, scopes: ['data'] };
    expect(decideAiChatCommand(o, edit).status).toBe('needs-confirmation');
    expect(decideAiChatCommand(o, edit, true).status).toBe('run');
    expect(
      decideAiChatCommand({ ...o, confirmMutations: false }, edit).status,
    ).toBe('run');
  });
});
