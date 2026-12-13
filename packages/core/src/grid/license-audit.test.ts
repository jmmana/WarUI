import { describe, expect, it } from 'vitest';
import { auditGridLicenses, auditGridNetworkCalls } from './license-audit.js';

describe('license audit', () => {
  it('flags non-permissive licenses', () => {
    const r = auditGridLicenses([
      { name: 'a', license: 'MIT' },
      { name: 'b', license: 'GPL-3.0' },
    ]);
    expect(r.ok).toBe(false);
    expect(r.violations[0]?.name).toBe('b');
    expect(r.byLicense.MIT).toBe(1);
  });
  it('detects unexpected network calls', () => {
    expect(
      auditGridNetworkCalls(['https://a.test/x', 'https://b.test'], ['a.test']),
    ).toEqual(['https://b.test']);
    expect(auditGridNetworkCalls([])).toEqual([]);
  });
});
