import { LitElement, css, html } from 'lit';
import { afterEach, expect, test, vi } from 'vitest';
import { setDevMode } from './dev-warn.js';
import {
  isFeatureDefault,
  provideFeatures,
  type WarFeatures,
} from './features.js';
import { WarElement } from './war-element.js';

let sequence = 0;
const tag = () => `x-feature-${++sequence}`;

const extraStyles = css`
  .extra {
    display: block;
  }
`;

function featureModule() {
  return {
    styles: extraStyles,
    render: (host: Fixture) => html`<b part="extra">${host.extra}</b>`,
    shout: (text: string) => text.toUpperCase(),
  };
}

class Fixture extends WarElement {
  static override properties = {
    extra: {},
    rows: { type: Number },
    plain: {},
  };

  declare extra: string;
  declare rows: number;
  declare plain: string;

  constructor() {
    super();
    this.extra = '';
    // A non-empty default is not a use.
    this.rows = 3;
    this.plain = '';
  }

  shout(): string | undefined {
    return this.feature<ReturnType<typeof featureModule>>('extra')?.shout(
      this.extra,
    );
  }

  override render() {
    return html`<span part="core">${this.plain}</span>${this.renderFeature(
        'extra',
      )}`;
  }
}

/** A fresh class per test, so every test starts with nothing loaded. */
function define(load = vi.fn(() => Promise.resolve(featureModule()))) {
  const features: WarFeatures = {
    extra: { props: { extra: '', rows: 3 }, load },
  };
  const Class = class extends Fixture {
    static override features = features;
  };
  const name = tag();
  customElements.define(name, Class);
  return { Class, name, load };
}

const part = (el: Element, name: string) =>
  el.shadowRoot!.querySelector(`[part="${name}"]`);

afterEach(() => {
  document.body.replaceChildren();
  setDevMode(false);
  vi.restoreAllMocks();
});

test('renders the core alone while no feature property is set', async () => {
  const { Class, load } = define();
  const el = new Class();
  el.plain = 'core';
  document.body.append(el);
  await el.updateComplete;
  expect(load).not.toHaveBeenCalled();
  expect(part(el, 'core')?.textContent).toBe('core');
  expect(part(el, 'extra')).toBeNull();
  expect(el.shout()).toBeUndefined();
});

test('a property set later loads the feature once; updateComplete waits for it', async () => {
  const { Class, load } = define();
  const first = new Class();
  const second = new Class();
  document.body.append(first, second);
  await first.updateComplete;
  first.extra = 'hi';
  await first.updateComplete;
  expect(load).toHaveBeenCalledOnce();
  expect(part(first, 'extra')?.textContent).toBe('hi');
  expect(first.shout()).toBe('HI');
  // A loaded feature applies to every instance of the class.
  second.extra = 'yo';
  await second.updateComplete;
  expect(load).toHaveBeenCalledOnce();
  expect(part(second, 'extra')?.textContent).toBe('yo');
});

test('an attribute in HTML loads the feature', async () => {
  const { name, load } = define();
  document.body.innerHTML = `<${name} extra="from-html"></${name}>`;
  const el = document.body.firstElementChild as Fixture;
  await el.updateComplete;
  expect(load).toHaveBeenCalledOnce();
  expect(part(el, 'extra')?.textContent).toBe('from-html');
});

test('a property set before the element is defined loads the feature', async () => {
  const name = tag();
  const el = document.createElement(name) as Fixture;
  el.extra = 'early';
  document.body.append(el);
  const load = vi.fn(() => Promise.resolve(featureModule()));
  customElements.define(
    name,
    class extends Fixture {
      static override features: WarFeatures = {
        extra: { props: ['extra'], load },
      };
    },
  );
  await el.updateComplete;
  expect(load).toHaveBeenCalledOnce();
  expect(part(el, 'extra')?.textContent).toBe('early');
});

test('constructor defaults and unchanged values do not load anything', async () => {
  const { Class, load } = define();
  const el = new Class();
  el.extra = '';
  document.body.append(el);
  await el.updateComplete;
  el.rows = 3;
  await el.updateComplete;
  expect(load).not.toHaveBeenCalled();
  el.rows = 4;
  await el.updateComplete;
  expect(load).toHaveBeenCalledOnce();
});

test('feature styles reach existing shadow roots and new ones', async () => {
  const { Class } = define();
  const idle = new Class();
  const user = new Class();
  document.body.append(idle, user);
  await idle.updateComplete;
  user.extra = 'x';
  await user.updateComplete;
  const later = new Class();
  document.body.append(later);
  await later.updateComplete;
  for (const el of [idle, user, later]) {
    const root = el.shadowRoot!;
    const adopted = root.adoptedStyleSheets.includes(extraStyles.styleSheet!);
    expect(adopted || root.querySelector('style[data-feature]')).toBeTruthy();
  }
  expect(Class.elementStyles).toContain(extraStyles);
});

test('provideFeatures makes features available synchronously', async () => {
  const { Class, load } = define();
  provideFeatures(Class, { extra: featureModule() });
  const el = new Class();
  el.extra = 'now';
  document.body.append(el);
  await el.updateComplete;
  expect(load).not.toHaveBeenCalled();
  expect(part(el, 'extra')?.textContent).toBe('now');
});

test('a failed load warns in development and leaves the core working', async () => {
  setDevMode(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const { Class } = define(vi.fn(() => Promise.reject(new Error('offline'))));
  const el = new Class();
  el.extra = 'x';
  el.plain = 'still here';
  document.body.append(el);
  await expect(el.updateComplete).resolves.toBe(true);
  expect(warn).toHaveBeenCalledWith(expect.stringContaining('offline'));
  expect(part(el, 'core')?.textContent).toBe('still here');
  expect(part(el, 'extra')).toBeNull();
});

test('a component without features updates exactly as before', async () => {
  const name = tag();
  customElements.define(name, class extends Fixture {});
  const el = document.createElement(name) as Fixture;
  el.extra = 'ignored';
  document.body.append(el);
  await expect(el.updateComplete).resolves.toBe(true);
  expect(part(el, 'extra')).toBeNull();
  expect((el.constructor as typeof WarElement).features).toBeUndefined();
});

test('updateComplete adds no extra microtasks when no feature is loading', async () => {
  const { Class } = define();
  class Plain extends LitElement {
    static override properties = { plain: { type: String } };
    declare plain: string;
  }
  customElements.define(`plain-${Math.random().toString(36).slice(2)}`, Plain);
  const ticks = async (promise: Promise<unknown>): Promise<number> => {
    let settled = false;
    void promise.then(() => (settled = true));
    let count = 0;
    while (!settled) {
      await Promise.resolve();
      count += 1;
    }
    return count;
  };
  const el = new Class();
  const plain = new Plain();
  document.body.append(el, plain);
  await el.updateComplete;
  await plain.updateComplete;
  el.plain = 'again';
  const withFeatures = await ticks(el.updateComplete);
  plain.plain = 'again';
  expect(await ticks(plain.updateComplete)).toBe(withFeatures);
});

test('the component constructor runs exactly once per element', async () => {
  let constructed = 0;
  class Counted extends WarElement {
    static override properties = { extra: {} };
    static override features: WarFeatures = {
      extra: { props: ['extra'], load: () => Promise.resolve(featureModule()) },
    };
    declare extra: string;
    constructor() {
      super();
      constructed++;
      this.extra = '';
    }
  }
  const name = tag();
  customElements.define(name, Counted);
  const el = document.createElement(name) as Counted;
  document.body.append(el);
  el.extra = 'x';
  await el.updateComplete;
  el.extra = 'y';
  await el.updateComplete;
  expect(constructed).toBe(1);
  el.remove();
});

test('a full entry exposes feature CSS in styles and elementStyles', () => {
  const { Class } = define(vi.fn(() => Promise.resolve(featureModule())));
  provideFeatures(Class, { extra: featureModule() });
  // A class with a single styles result gets the feature CSS joined into one
  // result (button-shell keeps one stylesheet), so compare by CSS text.
  const flat = [Class.styles].flat(Infinity) as { cssText: string }[];
  expect(flat.map((s) => s.cssText).join('\n')).toContain(
    extraStyles.cssText,
  );
  expect(
    (Class as unknown as { elementStyles: unknown[] }).elementStyles,
  ).toContain(extraStyles);
});

/** A feature prop with no initializer: its default is always undefined. */
function defineBare() {
  const load = vi.fn(() => Promise.resolve(featureModule()));
  class Bare extends WarElement {
    static override properties = { bare: {} };
    static override features: WarFeatures = {
      bare: { props: ['bare'], load },
    };
    declare bare: string | undefined;
  }
  return { Bare, load, name: tag() };
}

test('an attribute in HTML loads a feature with no initializer', async () => {
  const { Bare, load, name } = defineBare();
  customElements.define(name, Bare);
  document.body.innerHTML = `<${name} bare="x"></${name}>`;
  const el = document.body.firstElementChild as InstanceType<typeof Bare>;
  await el.updateComplete;
  expect(load).toHaveBeenCalledOnce();
});

test('a property set before upgrade loads a feature with no initializer', async () => {
  const { Bare, load, name } = defineBare();
  const el = document.createElement(name) as InstanceType<typeof Bare>;
  el.bare = 'x';
  document.body.append(el);
  customElements.define(name, Bare);
  await el.updateComplete;
  expect(load).toHaveBeenCalledOnce();
});

test('a property set right after createElement loads a feature with no initializer', async () => {
  const { Bare, load, name } = defineBare();
  customElements.define(name, Bare);
  const el = document.createElement(name) as InstanceType<typeof Bare>;
  el.bare = 'x';
  document.body.append(el);
  await el.updateComplete;
  expect(load).toHaveBeenCalledOnce();
});

/** The same feature declared with its default (no initializer: undefined). */
function defineBareDeclared() {
  const load = vi.fn(() => Promise.resolve(featureModule()));
  class Bare extends WarElement {
    static override properties = { bare: {} };
    static override features: WarFeatures = {
      bare: { props: { bare: undefined }, load },
    };
    declare bare: string | undefined;
  }
  return { Bare, load, name: tag() };
}

test('declared defaults: an attribute in HTML loads a feature with no initializer', async () => {
  const { Bare, load, name } = defineBareDeclared();
  customElements.define(name, Bare);
  document.body.innerHTML = `<${name} bare="x"></${name}>`;
  const el = document.body.firstElementChild as InstanceType<typeof Bare>;
  await el.updateComplete;
  expect(load).toHaveBeenCalledOnce();
});

test('declared defaults: a property set before upgrade loads a feature with no initializer', async () => {
  const { Bare, load, name } = defineBareDeclared();
  const el = document.createElement(name) as InstanceType<typeof Bare>;
  el.bare = 'x';
  document.body.append(el);
  customElements.define(name, Bare);
  await el.updateComplete;
  expect(load).toHaveBeenCalledOnce();
});

test('declared defaults: a property set right after createElement loads a feature with no initializer', async () => {
  const { Bare, load, name } = defineBareDeclared();
  customElements.define(name, Bare);
  const el = document.createElement(name) as InstanceType<typeof Bare>;
  el.bare = 'x';
  document.body.append(el);
  await el.updateComplete;
  expect(load).toHaveBeenCalledOnce();
});

test('a value set from inside another constructor is a use, not a default', async () => {
  for (const make of [defineBare, defineBareDeclared]) {
    const { Bare, load, name } = make();
    customElements.define(name, Bare);
    // Framework wrappers and parent components often set props while constructing.
    class Owner {
      readonly el = document.createElement(name) as InstanceType<typeof Bare>;
      constructor() {
        this.el.bare = 'owned';
      }
    }
    const { el } = new Owner();
    document.body.append(el);
    await el.updateComplete;
    expect(load).toHaveBeenCalledOnce();
  }
});

test('declared defaults: a non-empty default is not a use, an empty non-default is', async () => {
  const { Class, load } = define();
  const el = new Class();
  document.body.append(el);
  el.rows = 3;
  await el.updateComplete;
  expect(load).not.toHaveBeenCalled();
  el.rows = 0;
  await el.updateComplete;
  expect(load).toHaveBeenCalledOnce();
});

/** A list-form feature: one empty default and one non-empty default. */
function defineListed(quiet: boolean) {
  const load = vi.fn(() => Promise.resolve(featureModule()));
  class Listed extends WarElement {
    static override properties = { extra: {}, quiet: { type: Boolean } };
    static override features: WarFeatures = {
      extra: { props: quiet ? ['extra', 'quiet'] : ['extra'], load },
    };
    declare extra: string;
    declare quiet: boolean;
    constructor() {
      super();
      this.extra = '';
      this.quiet = true;
    }
  }
  const name = tag();
  customElements.define(name, Listed);
  return { load, name };
}

test('the list form keeps empty defaults lazy', async () => {
  const { load, name } = defineListed(false);
  const el = document.createElement(name) as WarElement & { extra: string };
  el.extra = '';
  document.body.append(el);
  await el.updateComplete;
  expect(load).not.toHaveBeenCalled();
  el.extra = 'x';
  await el.updateComplete;
  expect(load).toHaveBeenCalledOnce();
});

test('the list form loads when a set turns a value empty', async () => {
  const { load, name } = defineListed(true);
  const el = document.createElement(name) as WarElement & { quiet: boolean };
  el.quiet = false;
  document.body.append(el);
  await el.updateComplete;
  expect(load).toHaveBeenCalledOnce();
});

class ListFixture extends WarElement {
  static override properties = { list: { attribute: false } };
  declare list: string[];
  constructor() {
    super();
    this.list = [];
  }
  override render() {
    return html`<span part="core"></span>`;
  }
}

function defineList() {
  const load = vi.fn(() => Promise.resolve({}));
  const Class = class extends ListFixture {
    static override features = { items: { props: { list: [] }, load } };
  };
  customElements.define(tag(), Class);
  return { Class, load };
}

test('an empty array default does not load the feature and stays mutable', async () => {
  const { Class, load } = defineList();
  const el = new Class();
  document.body.append(el);
  await el.updateComplete;
  el.list = [];
  await el.updateComplete;
  expect(load).not.toHaveBeenCalled();
  expect(() => el.list.push('a')).not.toThrow();
  expect(new Class().list).toEqual([]);
});

test('a non-empty array loads the feature', async () => {
  const { Class, load } = defineList();
  const el = new Class();
  document.body.append(el);
  await el.updateComplete;
  el.list = ['a'];
  await el.updateComplete;
  expect(load).toHaveBeenCalledOnce();
});

test('an in-place push followed by requestUpdate() loads the feature', async () => {
  const { Class, load } = defineList();
  const el = new Class();
  document.body.append(el);
  await el.updateComplete;
  el.requestUpdate();
  await el.updateComplete;
  expect(load).not.toHaveBeenCalled();
  el.list.push('a');
  el.requestUpdate();
  await el.updateComplete;
  expect(load).toHaveBeenCalledOnce();
});

test('isFeatureDefault treats any two empty plain objects as equal', () => {
  expect(isFeatureDefault({}, {})).toBe(true);
  expect(isFeatureDefault({ a: 1 }, {})).toBe(false);
  expect(isFeatureDefault([], {})).toBe(false);
  expect(isFeatureDefault(new Map(), {})).toBe(false);
  expect(isFeatureDefault(null, {})).toBe(false);
  expect(isFeatureDefault({}, { a: 1 })).toBe(false);
  expect(isFeatureDefault([], [])).toBe(true);
});

/** A class whose only feature is started by a trigger other than a property. */
function defineTriggered(trigger: Partial<WarFeatures[string]>) {
  const seen: string[] = [];
  const load = vi.fn(() =>
    Promise.resolve({
      createController: (host: Fixture) => ({
        hostConnected: () => seen.push('connected'),
        willUpdate: (changed: Map<PropertyKey, unknown>) =>
          seen.push(`will:${[...changed.keys()].join(',')}`),
        updated: () => seen.push(`updated:${host.plain}`),
      }),
    }),
  );
  const features: WarFeatures = {
    extra: { props: [], load, ...trigger },
  };
  const Class = class extends Fixture {
    static override features = features;
  };
  customElements.define(tag(), Class);
  return { Class, load, seen };
}

test('adding a listener for a feature event loads the feature', async () => {
  const { Class, load } = defineTriggered({ events: ['war-extra'] });
  const el = new Class();
  document.body.append(el);
  await el.updateComplete;
  el.addEventListener('war-other', () => {});
  expect(load).not.toHaveBeenCalled();
  el.addEventListener('war-extra', () => {});
  await el.updateComplete;
  expect(load).toHaveBeenCalledOnce();
});

test('a host inside a matching ancestor loads a context feature on connect', async () => {
  const { Class, load } = defineTriggered({ context: '[data-dark]' });
  const outside = new Class();
  document.body.append(outside);
  await outside.updateComplete;
  expect(load).not.toHaveBeenCalled();
  const wrapper = document.createElement('div');
  wrapper.dataset['dark'] = '';
  const inside = new Class();
  wrapper.append(inside);
  document.body.append(wrapper);
  await inside.updateComplete;
  expect(load).toHaveBeenCalledOnce();
});

test('a development feature loads only while development warnings are on', async () => {
  const { Class, load } = defineTriggered({ development: true });
  const quiet = new Class();
  document.body.append(quiet);
  await quiet.updateComplete;
  expect(load).not.toHaveBeenCalled();
  setDevMode(true);
  const loud = new Class();
  document.body.append(loud);
  await loud.updateComplete;
  expect(load).toHaveBeenCalledOnce();
});

test('a loaded controller joins the host and sees each update in order', async () => {
  const { Class, seen } = defineTriggered({ events: ['war-extra'] });
  const el = new Class();
  document.body.append(el);
  el.addEventListener('war-extra', () => {});
  await el.updateComplete;
  expect(seen[0]).toBe('connected');
  seen.length = 0;
  el.plain = 'next';
  await el.updateComplete;
  expect(seen).toEqual(['will:plain', 'updated:next']);
});
