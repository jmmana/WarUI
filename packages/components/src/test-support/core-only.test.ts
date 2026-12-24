// @vitest-environment happy-dom
/**
 * The weight rule, checked for every component: with only its entry imported and no optional
 * option set, the element draws and asks for no optional feature.
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { CORE_ONLY_COMPONENTS, DRAWING_PARTS, DRAWN_ELSEWHERE, TAG_NAMES } from './core-only-fixtures.js';

interface FeatureOwner {
  features?: Record<string, { load: () => Promise<object> }>;
  featureIndex?: () => Promise<object>;
}

const asked: string[] = [];
const wrapped = new WeakSet<object>();
const classes = new Map<string, FeatureOwner>();

/** Records every feature (or feature index) the class of `tag` asks for. */
function watchFeatures(tag: string, owner: FeatureOwner): void {
  for (const [name, feature] of Object.entries(owner.features ?? {})) {
    if (wrapped.has(feature)) continue;
    wrapped.add(feature);
    const load = feature.load.bind(feature);
    Object.assign(feature, { load: () => (asked.push(`${tag} ${name}`), load()) });
  }
  const index = owner.featureIndex;
  if (!index || wrapped.has(index)) return;
  const run = () => (asked.push(`${tag} feature index`), index.call(owner));
  wrapped.add(run);
  owner.featureIndex = run;
}

/** Waits for the element's update and for anything it started on the next task. */
async function settle(element: Element): Promise<void> {
  await (element as { updateComplete?: Promise<unknown> }).updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
  await (element as { updateComplete?: Promise<unknown> }).updateComplete;
}

beforeAll(() => {
  // happy-dom has no ElementInternals.
  HTMLElement.prototype.attachInternals = () =>
    ({ setFormValue() {}, setValidity() {}, states: new Set() }) as unknown as ElementInternals;
  const define = customElements.define.bind(customElements);
  customElements.define = (tag, ctor, options) => {
    classes.set(tag, ctor as unknown as FeatureOwner);
    define(tag, ctor, options);
  };
});

afterEach(() => {
  document.body.replaceChildren();
  asked.length = 0;
});

describe.each(Object.entries(CORE_ONLY_COMPONENTS))('%s with only its entry', (name, needs) => {
  it('draws and loads no optional feature', async () => {
    const tag = TAG_NAMES[name] ?? `war-${name}`;
    await import(`../components/${name}/war-${name}.ts`);
    for (const [other, owner] of classes) watchFeatures(other, owner);
    const element = document.createElement(tag);
    Object.assign(element, needs);
    document.body.append(element);
    await settle(element);
    if (!DRAWN_ELSEWHERE.includes(name)) {
      const root = element.shadowRoot ?? element;
      expect(root.querySelector(':not(style)'), 'nothing was drawn').not.toBeNull();
    }
    expect(asked).toEqual(DRAWING_PARTS[name] ?? []);
  }, 60_000);
});
