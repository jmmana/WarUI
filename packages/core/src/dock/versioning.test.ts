import { describe, expect, it } from 'vitest';
import type { DockLayout } from './layout.js';
import {
  compareAppVersions,
  getVersionInfo,
  SCHEMA_VERSION,
  stampVersion,
} from './versioning.js';

const root = { type: 'tabs', id: 'g', panes: [] };

describe('F14 versioned layout schema', () => {
  it('stampVersion writes the current SCHEMA_VERSION and appVersion only when set', () => {
    const layout: DockLayout = { root, schemaVersion: 0, appVersion: 'stale' };
    const plain = stampVersion(layout);
    expect(plain.schemaVersion).toBe(SCHEMA_VERSION);
    expect('appVersion' in plain).toBe(false);
    const withApp = stampVersion(layout, { appVersion: '3.0.0' });
    expect(withApp.appVersion).toBe('3.0.0');
    expect(layout.schemaVersion).toBe(0);
  });

  it('treats a snapshot without schemaVersion as legacy version 1', () => {
    const info = getVersionInfo({ root });
    expect(info).toMatchObject({
      schemaVersion: 1,
      legacy: true,
      status: 'compatible',
    });
  });

  it('reports a current snapshot as compatible', () => {
    const info = getVersionInfo({ schemaVersion: SCHEMA_VERSION, root });
    expect(info).toMatchObject({ status: 'compatible', legacy: false, warnings: [] });
  });

  it('rejects a string or otherwise invalid schemaVersion', () => {
    for (const value of ['1', 0, 1.5, null, Number.NaN]) {
      const info = getVersionInfo({ schemaVersion: value, root });
      expect(info.status).toBe('unsupported');
      expect(info.schemaVersion).toBeNull();
    }
  });

  it('rejects non-object snapshots', () => {
    for (const value of [null, 42, 'x', []]) {
      expect(getVersionInfo(value).status).toBe('unsupported');
    }
  });

  it('rejects future schema versions unless told otherwise', () => {
    const snapshot = { schemaVersion: SCHEMA_VERSION + 1, root };
    expect(getVersionInfo(snapshot).status).toBe('unsupported');
    const lenient = getVersionInfo(snapshot, { rejectFutureVersions: false });
    expect(lenient.status).toBe('compatible');
    expect(lenient.warnings).toContain('future-schema-version');
  });

  it('compares appVersion with documented rules', () => {
    expect(compareAppVersions(1, 2)).toBe(-1);
    expect(compareAppVersions(2, 2)).toBe(0);
    expect(compareAppVersions('10.0.0', '9.0.0')).toBe(1);
    expect(compareAppVersions('2.9.0', '3.0.0')).toBe(-1);
    expect(compareAppVersions(1, '1')).toBeUndefined();
  });

  it('classifies against the configured appVersion', () => {
    const at = (appVersion?: string | number) =>
      getVersionInfo(
        appVersion === undefined ? { root } : { root, appVersion },
        { appVersion: '3.0.0' },
      ).status;
    expect(at('3.0.0')).toBe('compatible');
    expect(at('2.0.0')).toBe('needs-migration');
    expect(at()).toBe('needs-migration');
    expect(at(3)).toBe('needs-migration');
    expect(at('4.0.0')).toBe('unsupported');
  });

  it('ignores a snapshot appVersion when none is configured, with a warning', () => {
    const info = getVersionInfo({ root, appVersion: '1.0.0' });
    expect(info.status).toBe('compatible');
    expect(info.warnings).toEqual(['app-version-unconfigured']);
  });

  it('warns about an invalid appVersion and treats it as absent', () => {
    const info = getVersionInfo({ root, appVersion: {} }, { appVersion: '1' });
    expect(info.appVersion).toBeUndefined();
    expect(info.warnings).toContain('invalid-app-version');
    expect(info.status).toBe('needs-migration');
  });
});