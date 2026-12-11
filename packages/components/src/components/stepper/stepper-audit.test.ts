import { describe, expect, it, vi } from 'vitest';
import {
  warStepperAuditHooks,
  warStepperRunAudit,
  warStepperWcagCriteria,
} from './stepper-audit.js';

describe('STEP-A08-F21 audit evidence', () => {
  it('covers all 55 current A/AA criteria without obsolete Parsing', () => {
    expect(new Set(warStepperWcagCriteria).size).toBe(55);
    expect(warStepperWcagCriteria).toContain('2.4.11');
    expect(warStepperWcagCriteria).not.toContain('4.1.1');
  });
  it('adds and removes hooks without changing part names', () => {
    const root = document.createElement('div');
    root.innerHTML = '<button part="header active">Plan</button>';
    warStepperAuditHooks(root, true);
    expect(root.firstElementChild?.getAttribute('data-war-a11y-test')).toBe(
      'header active',
    );
    warStepperAuditHooks(root, false);
    expect(root.firstElementChild?.hasAttribute('data-war-a11y-test')).toBe(
      false,
    );
  });
  it('preserves checker findings and manual-review uncertainty', async () => {
    const violations = [
      {
        id: 'button-name',
        description: 'Name missing',
        helpUrl: 'https://example.test/rule',
        nodes: [{ target: ['button'], html: '<button></button>' }],
      },
    ];
    const run = vi.fn().mockResolvedValue({ violations, incomplete: [] });
    const root = document.createElement('div');
    const report = await warStepperRunAudit(root, { version: 'test', run });
    expect(report.violations).toEqual(violations);
    expect(report.manualVerification).toBe('required');
    expect(run).toHaveBeenCalledWith(
      root,
      expect.objectContaining({
        runOnly: expect.objectContaining({ type: 'tag' }),
      }),
    );
  });
  it('does not convert checker failures into passing reports', async () => {
    await expect(
      warStepperRunAudit(document.createElement('div'), {
        version: 'test',
        run: async () => {
          throw new Error('checker unavailable');
        },
      }),
    ).rejects.toThrow('checker unavailable');
  });
});
