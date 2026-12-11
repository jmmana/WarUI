import { describe, expect, it } from 'vitest';
import { warButtonCodemod, warButtonMigrate, warButtonMigrationMap, warButtonResolveDeprecatedProps } from './button-migration.js';
import { warButtonExportProject, warButtonExportStory, warButtonProjectZip } from './button-export.js';
import { warButtonChangelogRss, warButtonFilterChangelog, warButtonValidateChangelog, warButtonVersionPreview } from './button-changelog.js';

describe('BUTT-A14 offline tooling', () => {
  it('F14 maps four libraries and flags all unmapped/dynamic props', () => {
    expect(Object.keys(warButtonMigrationMap)).toHaveLength(4);
    for (const library of ['mui', 'antd', 'chakra', 'bootstrap'] as const) {
      const result = warButtonMigrate(library, '<Button size="small" disabled mystery="x" loading={busy}>Save</Button>');
      expect(result.code).toContain('size="sm" disabled');
      expect(result.notes.join()).toContain('unmapped mystery');
      expect(result.notes.join()).toContain('dynamic loading');
    }
    expect(warButtonMigrate('mui', '<Button variant="contained">Save</Button>').attributes.variant).toBe('solid');
    expect(warButtonMigrate('mui', '<broken>').code).toBe('');
    expect(warButtonMigrate('mui', 'x'.repeat(20001)).code).toBe('');
  });
  it('F15 resolves replacement precedence and deduplicates only development warnings', () => {
    const warnings: string[] = [];
    const session = new Set<string>();
    expect(warButtonResolveDeprecatedProps({ kind: 'outline' }, session, (message) => warnings.push(message))).toBe('outline');
    expect(warButtonResolveDeprecatedProps({ kind: 'outline', variant: 'solid' }, session, (message) => warnings.push(message))).toBe('solid');
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('v4');
    warButtonResolveDeprecatedProps({ kind: 'solid' }, new Set(), (message) => warnings.push(message), false);
    expect(warnings).toHaveLength(1);
  });
  it('F16 preserves text/comments, is idempotent and flags unsupported JSX', () => {
    const source = '<!-- retained -->\n<war-button kind="outline">Save</war-button>';
    const result = warButtonCodemod(source);
    expect(result.code).toBe(source.replace('kind=', 'variant='));
    expect(warButtonCodemod(result.code).diff).toBe('');
    expect(warButtonCodemod('<WarButton {...props} />').notes).not.toHaveLength(0);
    expect(warButtonCodemod('<war-button kind="solid" variant="outline"></war-button>').notes).not.toHaveLength(0);
  });
  const config = { label: 'Save <safely>', variant: 'solid', loading: true, disabled: false } as const;
  it('F17 emits safe story identifiers, exact controls and an activation assertion', () => {
    const story = warButtonExportStory(config, '12 / save');
    expect(story).toContain('export const _2___save');
    expect(story).toContain('Blocked button activated');
    expect(story).toContain('a11y: { disable: false }');
    expect(warButtonExportStory(config, 'Save', false)).not.toContain('play:');
  });
  it('F18 pins versions, preserves recipes and exports a ZIP central directory', () => {
    const files = warButtonExportProject(config, '1.2.3', { 'src/recipes/helper.js': 'export const x = 1;' });
    const manifest = JSON.parse(files['package.json'] ?? '{}') as { dependencies: Record<string, string> };
    expect(manifest.dependencies['@warlockcode/warui']).toBe('1.2.3');
    expect(files['src/Example.js']).toContain('textContent');
    expect(files['src/recipes/helper.js']).toBeDefined();
    expect(() => warButtonExportProject(config, 'latest')).toThrow();
    expect(() => warButtonExportProject(config, '1.2.3', { '../escape.js': '' })).toThrow();
    const zip = warButtonProjectZip(files);
    const view = new DataView(zip.buffer);
    expect(view.getUint32(0, true)).toBe(0x04034b50);
    expect(view.getUint32(zip.length - 22, true)).toBe(0x06054b50);
    expect(view.getUint16(zip.length - 12, true)).toBe(Object.keys(files).length);
    expect(() => warButtonProjectZip({ '../outside': '' })).toThrow();
  });
  it('F19 requires migration evidence, escapes RSS and refuses absent published builds', () => {
    const entry = { version: '1.0.0', date: '2026-12-11', type: 'breaking', summary: 'A & B', pullRequest: 'https://github.com/jmmana/warui/pull/1' } as const;
    expect(warButtonValidateChangelog([entry])).toContain('0: breaking change requires migration steps');
    expect(warButtonValidateChangelog([{ ...entry, migration: '/migration' }])).toEqual([]);
    expect(warButtonFilterChangelog([entry], 'fix')).toEqual([]);
    expect(warButtonChangelogRss([entry])).toContain('A &amp; B');
    expect(() => warButtonVersionPreview(document, {}, '1.0.0')).toThrow('No verified local build');
    expect(warButtonVersionPreview(document, { '1.0.0': '/versions/1.0.0.html' }, '1.0.0').getAttribute('sandbox')).toBe('allow-scripts');
  });
});
