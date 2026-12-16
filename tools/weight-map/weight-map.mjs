// Weight map: which source files and members cost the most in a component's first load.
//   node tools/weight-map/weight-map.mjs <component> [--json] [--top N]
// File sizes come from the bundler's rendered module sizes; member sizes are an ESTIMATE.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  buildFirstLoad,
  gzipChunks,
  gzipSizeOf,
  listEntries,
} from '../bundle-budget/measure.mjs';
import { measureFileMembers, scaleToShare } from './estimate.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const srcDir = `${root}packages/components/src/`;

/** Classifies a module path as own, shared, lit, core, themes or other. */
export function resolveCategory(path, component) {
  if (path.includes('/node_modules/')) {
    return /\/(lit|lit-html|lit-element|@lit)\//.test(path) ? 'lit' : 'other';
  }
  if (path.startsWith(`${srcDir}components/${component}/`)) return 'own';
  if (/\/packages\/(core|themes)\//.test(path)) return 'core/themes';
  if (/\/src\/(base|functions|controllers)\//.test(path)) return 'shared';
  return 'other';
}

/** Collects every module of the first-load chunks with its rendered bytes. */
export function collectModules(chunks) {
  const modules = new Map();
  for (const chunk of chunks)
    for (const [id, info] of Object.entries(chunk.modules))
      modules.set(id, (modules.get(id) ?? 0) + info.renderedLength);
  return modules;
}

/** Shortens a module path for display (repo-relative or from node_modules). */
export function formatFilePath(path) {
  const marker = path.lastIndexOf('/node_modules/');
  if (marker >= 0)
    return path
      .slice(marker + 1)
      .replace(/^node_modules\/\.pnpm\/[^/]+\/node_modules\//, '');
  return path.startsWith(root) ? path.slice(root.length) : path;
}

/** Builds the file rows, sorted by bytes, with shares and gzip estimates. */
export function buildFileRows(modules, component, gzipTotal) {
  const rawTotal = [...modules.values()].reduce((sum, n) => sum + n, 0) || 1;
  return [...modules.entries()]
    .map(([path, bytes]) => ({
      file: formatFilePath(path),
      category: resolveCategory(path, component),
      path,
      rawBytes: bytes,
      share: bytes / rawTotal,
      gzipEstimate: (bytes / rawTotal) * gzipTotal,
    }))
    .sort((a, b) => b.rawBytes - a.rawBytes);
}

/** Estimates the members of the component's own files. */
export function buildMemberRows(fileRows) {
  const rows = [];
  for (const row of fileRows.filter((r) => r.category === 'own')) {
    if (!/\.tsx?$/.test(row.path)) continue;
    const items = measureFileMembers(readFileSync(row.path, 'utf8'), row.path);
    for (const item of scaleToShare(items, row.gzipEstimate))
      rows.push({
        file: row.file,
        name: item.name,
        kind: item.kind,
        gzipEstimate: item.bytes,
      });
  }
  return rows.sort((a, b) => b.gzipEstimate - a.gzipEstimate);
}

/** Formats the report as markdown. */
export function formatMarkdown(report, top) {
  const out = [
    `# Weight map: ${report.component}`,
    '',
    `First load: **${report.gzipTotal} B** gzip -9 (weight-map) vs **${report.measureTotal} B** (measure.mjs --only=${report.component}); raw minified ${report.rawTotal} B.`,
    '',
    '## Files (raw = minified bytes in output; gzip = share of the real gzip total)',
    '',
    '| File | Kind | Raw B | Share | ~gzip B |',
    '|---|---|---:|---:|---:|',
    ...report.files
      .slice(0, top)
      .map(
        (r) =>
          `| ${r.file} | ${r.category} | ${r.rawBytes} | ${(r.share * 100).toFixed(1)}% | ${Math.round(r.gzipEstimate)} |`,
      ),
    '',
    "## Members of the component's own files (ESTIMATE)",
    '',
    "Estimate only: each member is minified and deflated alone, then scaled so the members of a file add up to that file's share. Tree-shaken members still appear; shared compression is ignored.",
    '',
    '| Member | Kind | File | ~gzip B |',
    '|---|---|---|---:|',
    ...report.members
      .slice(0, top)
      .map(
        (r) =>
          `| ${r.name} | ${r.kind} | ${r.file} | ${r.gzipEstimate.toFixed(0)} |`,
      ),
  ];
  return out.join('\n');
}

/** Runs the weight map for one component and returns the report. */
export async function measureWeightMap(component) {
  const chunks = await buildFirstLoad(component);
  const gzipTotal = gzipChunks(chunks);
  const modules = collectModules(chunks);
  const files = buildFileRows(modules, component, gzipTotal);
  const rawTotal = chunks.reduce(
    (sum, c) => sum + Buffer.byteLength(c.code),
    0,
  );
  const members = buildMemberRows(files);
  return {
    component,
    gzipTotal,
    measureTotal: await gzipSizeOf(component),
    rawTotal,
    files,
    members,
  };
}

async function main() {
  const args = process.argv.slice(2);
  const component = args.find(
    (a) => !a.startsWith('--') && a !== args[args.indexOf('--top') + 1],
  );
  const topIndex = args.indexOf('--top');
  const top = topIndex >= 0 ? Number(args[topIndex + 1]) : 25;
  if (!component || !listEntries([component]).length) {
    console.error(
      'usage: node tools/weight-map/weight-map.mjs <component> [--json] [--top N]',
    );
    process.exitCode = 1;
    return;
  }
  const report = await measureWeightMap(component);
  if (args.includes('--json')) {
    const trim = (rows) => rows.slice(0, top).map(({ path, ...rest }) => rest);
    console.log(
      JSON.stringify(
        {
          ...report,
          files: trim(report.files),
          members: report.members.slice(0, top),
        },
        null,
        2,
      ),
    );
  } else console.log(formatMarkdown(report, top));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
