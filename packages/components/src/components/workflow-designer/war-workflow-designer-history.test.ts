import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  flow,
  resolveUpdates,
  createDesigner,
  getHistory,
  getEvents,
} from './editing-test-setup.js';

afterEach(() => (document.body.innerHTML = ''));

describe('transactions', () => {
  it('records nested changes as one entry', async () => {
    const element = await createDesigner();
    const seen = getEvents(element, ['transaction-commit']);
    await element.transaction('Approval stage', async () => {
      await element.addStep('action');
      await element.transaction('inner', () => element.addStep('action'));
      expect(element.isInTransaction()).toBe(true);
      await expect(element.undo()).rejects.toThrow('transaction');
    });
    expect(element.getHistory().map((entry) => entry.label)).toEqual([
      'Approval stage',
    ]);
    expect(seen).toEqual([['transaction-commit', { label: 'Approval stage' }]]);
    await element.undo();
    expect(element.value).toEqual(flow);
  });

  it('rolls back all of it on a throw and records nothing', async () => {
    const element = await createDesigner();
    const seen = getEvents(element, ['transaction-rollback']);
    await expect(
      element.transaction('Fails', async () => {
        await element.addStep('action');
        throw new Error('midway');
      }),
    ).rejects.toThrow('midway');
    expect(element.value).toEqual(flow);
    expect(getHistory(element).depth.undo).toBe(0);
    expect(seen).toHaveLength(1);
  });

  it('records nothing without a net change and needs a begin', async () => {
    const element = await createDesigner();
    await element.transaction('Nothing', async () => {
      await element.addStep('action');
      await element.removeSteps(['action-1']);
    });
    expect(getHistory(element).depth.undo).toBe(0);
    await expect(element.commitTransaction()).rejects.toThrow('begin');
  });

  it('paints nothing until the commit', async () => {
    const element = await createDesigner();
    await element.beginTransaction('Later');
    await element.addStep('action');
    await resolveUpdates(element);
    expect(element.shadowRoot!.querySelectorAll('.outline-step')).toHaveLength(
      3,
    );
    await element.commitTransaction();
    await resolveUpdates(element);
    expect(element.shadowRoot!.querySelectorAll('.outline-step')).toHaveLength(
      4,
    );
  });
});

describe('history inspection', () => {
  it('describes each entry and hands out frozen copies', async () => {
    const element = await createDesigner();
    const changes = getEvents(element, ['history-change']);
    await element.updateStep('a', { label: 'Check' });
    await element.removeSteps(['e']);
    const [first, second] = element.getHistory();
    expect(first).toMatchObject({
      id: 'edit-1',
      label: 'Change step',
      type: 'update',
      affectedIds: ['a'],
      isApplied: true,
    });
    expect(second!.affectedIds).toEqual(['e', 'c2']);
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first!.affectedIds)).toBe(true);
    expect(first!.timestamp).toBeGreaterThan(0);
    await element.undo();
    expect(element.getHistory().map((entry) => entry.isApplied)).toEqual([
      true,
      false,
    ]);
    expect(element.getHistoryEntry('edit-2')!.label).toBe('Delete');
    await element.redo();
    expect(element.getHistory()[1]!.id).toBe('edit-2');
    expect(changes.map(([, detail]) => detail)).toEqual([
      { undo: 1, redo: 0 },
      { undo: 2, redo: 0 },
      { undo: 1, redo: 1 },
      { undo: 2, redo: 0 },
    ]);
  });

  it('takes the labels of describe, and keeps the default if it throws', async () => {
    const element = await createDesigner({
      history: { describe: (entry) => `Audit ${entry.type}` },
    });
    await element.addStep('action');
    expect(element.getHistory()[0]!.label).toBe('Audit add');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    element.options = {
      history: {
        describe: () => {
          throw new Error('no');
        },
      },
    };
    expect(element.getHistory()[0]!.label).toBe('Add step');
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('leaves the open transaction out', async () => {
    const element = await createDesigner();
    await element.beginTransaction('Open');
    await element.addStep('action');
    expect(element.getHistory()).toEqual([]);
    await element.commitTransaction();
    expect(element.getHistory()).toHaveLength(1);
  });
});
