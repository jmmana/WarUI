import registry from '../../../../docs/progress/numbering.json';

/**
 * Stable numbers shown on every docs page: Component 001..137 and Feature 0001..9999 (per component).
 * The registry (docs/progress/numbering.json) is append-only: a number is never changed or reused.
 */
interface RegistryComponent {
  readonly no: number;
  readonly prefix: string | null;
  readonly ids: readonly string[];
}
const components = (
  registry as { components: Record<string, RegistryComponent> }
).components;

interface Hit {
  readonly component: string;
  readonly no: number;
  readonly feature: number;
}
// Some components share an ID prefix (TREE-, DATA-, DATE-), so an ID alone can belong to several of them.
const byFeature = new Map<string, Hit[]>();
for (const [name, c] of Object.entries(components)) {
  c.ids.forEach((id, index) => {
    const hits = byFeature.get(id) ?? [];
    hits.push({ component: name, no: c.no, feature: index + 1 });
    byFeature.set(id, hits);
  });
}

const pad = (n: number, width: number): string =>
  String(n).padStart(width, '0');

export interface FeatureNumber {
  readonly component: string;
  readonly componentNo: string; // '001'
  readonly featureNo: string; // '0001'
  readonly code: string; // 'WarGrid-001-0001' (the code the owner reads and says out loud)
  readonly label: string; // 'Component 001 · Feature 0001'
}

/** Number of a component by its name (WarGrid -> '001'), or undefined when unknown. */
export function componentNumber(name: string): string | undefined {
  const c = components[name];
  return c ? pad(c.no, 3) : undefined;
}

/**
 * Numbers of a feature by its ID (GRID-A01-F01). Pass the component name when the page knows it, because
 * components that share an ID prefix would otherwise be ambiguous. Returns undefined when not in the registry.
 */
export function featureNumber(
  id: string,
  component?: string,
): FeatureNumber | undefined {
  const hits = byFeature.get(id);
  const hit = component
    ? hits?.find((h) => h.component === component)
    : hits?.[0];
  if (!hit) return undefined;
  const componentNo = pad(hit.no, 3);
  const featureNo = pad(hit.feature, 4);
  return {
    component: hit.component,
    componentNo,
    featureNo,
    code: `${hit.component}-${componentNo}-${featureNo}`,
    label: `Component ${componentNo} · Feature ${featureNo}`,
  };
}

/**
 * Finds features by number. '0001' is feature 0001 of every component, 'c001' is every feature of component 001,
 * 'c001-0001' / '001/0001' is that one feature, and 'WarGrid-001-0001' (the display code) works too.
 */
export function findByNumber(query: string): string[] {
  const q = query
    .trim()
    .toLowerCase()
    .replace(/^war[a-z0-9]*-/, '');
  let comp: number | undefined;
  let feat: number | undefined;
  let m = /^c?(\d{1,3})[-/ ·]+(\d{1,4})$/.exec(q);
  if (m) {
    comp = Number(m[1]);
    feat = Number(m[2]);
  } else if ((m = /^c(\d{1,3})$/.exec(q))) {
    comp = Number(m[1]);
  } else if ((m = /^(\d{1,4})$/.exec(q))) {
    feat = Number(m[1]);
  } else {
    return [];
  }
  const out: string[] = [];
  for (const c of Object.values(components)) {
    if (comp !== undefined && c.no !== comp) continue;
    if (feat === undefined) out.push(...c.ids);
    else if (c.ids[feat - 1]) out.push(c.ids[feat - 1]!);
  }
  return out;
}
