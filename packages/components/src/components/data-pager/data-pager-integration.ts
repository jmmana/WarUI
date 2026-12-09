/** Framework, form, adapter, SSR and test helpers for WarDataPager. */
import { WarDataPager } from './war-data-pager.js';

export interface WarDataPagerModel {
  page: number;
  pageSize: number;
}

export function readDataPagerModel(pager: WarDataPager): WarDataPagerModel {
  const state = pager.state;
  return { page: state.page, pageSize: state.pageSize };
}

/**
 * Two-way binding used by the framework wrappers. With `controlled` the host's
 * model wins: a requested change is reported and applied only through `set`.
 */
export function bindDataPager(
  pager: WarDataPager,
  options: {
    controlled?: boolean;
    onChange?: (model: WarDataPagerModel) => void;
  } = {},
): {
  get: () => WarDataPagerModel;
  set: (model: Partial<WarDataPagerModel>) => void;
  destroy: () => void;
} {
  if (options.controlled) pager.controlled = true;
  const name = options.controlled ? 'war-page-change' : 'war-page-changed';
  const listener = (event: Event) => {
    const { page, pageSize } = (event as CustomEvent<WarDataPagerModel>).detail;
    options.onChange?.({ page, pageSize });
  };
  pager.addEventListener(name, listener);
  return {
    get: () => readDataPagerModel(pager),
    set(model) {
      if (model.pageSize !== undefined) pager.pageSize = model.pageSize;
      if (model.page !== undefined) pager.page = model.page;
    },
    destroy: () => pager.removeEventListener(name, listener),
  };
}

/** Form-library field over the page: value, dirty flag and reset. */
export function createDataPagerField(
  pager: WarDataPager,
  onChange: (value: number, dirty: boolean) => void = () => {},
): {
  readonly value: number;
  readonly dirty: boolean;
  reset: () => void;
  destroy: () => void;
} {
  const initial = pager.state.page;
  const binding = bindDataPager(pager, {
    onChange: ({ page }) => onChange(page, page !== initial),
  });
  return {
    get value() {
      return pager.state.page;
    },
    get dirty() {
      return pager.state.page !== initial;
    },
    reset() {
      pager.page = initial;
      onChange(initial, false);
    },
    destroy: binding.destroy,
  };
}

export interface WarDataPagerAdapter<T> {
  toModel: (data: T) => WarDataPagerModel;
  fromModel: (model: WarDataPagerModel) => T;
}

/** Common server shapes mapped to the pager model. */
export const dataPagerAdapters: {
  offset: WarDataPagerAdapter<{ offset: number; limit: number }>;
  zeroBased: WarDataPagerAdapter<{ pageIndex: number; pageSize: number }>;
  page: WarDataPagerAdapter<{ page: number; perPage: number }>;
} = {
  offset: {
    toModel: ({ offset, limit }) => ({
      page: limit > 0 ? Math.floor(offset / limit) + 1 : 1,
      pageSize: limit,
    }),
    fromModel: ({ page, pageSize }) => ({
      offset: (page - 1) * pageSize,
      limit: pageSize,
    }),
  },
  zeroBased: {
    toModel: ({ pageIndex, pageSize }) => ({ page: pageIndex + 1, pageSize }),
    fromModel: ({ page, pageSize }) => ({ pageIndex: page - 1, pageSize }),
  },
  page: {
    toModel: ({ page, perPage }) => ({ page, pageSize: perPage }),
    fromModel: ({ page, pageSize }) => ({ page, perPage: pageSize }),
  },
};

/** Registers a second tag such as `acme-data-pager` for micro-frontends. */
export function registerDataPagerAs(
  prefix: string,
  registry: CustomElementRegistry = customElements,
): string {
  const tag = `${prefix}-data-pager`;
  if (!registry.get(tag)) registry.define(tag, class extends WarDataPager {});
  return tag;
}

/** Server markup for a pager: the same input gives the same string on both sides. */
export function renderDataPagerToString(
  attributes: Readonly<Record<string, string | number | boolean>>,
): string {
  const escape = (value: string) =>
    value.replace(
      /[&<>"]/g,
      (c) => `&${{ '&': 'amp', '<': 'lt', '>': 'gt', '"': 'quot' }[c]};`,
    );
  const text = Object.keys(attributes)
    .sort()
    .map((name) => {
      const value = attributes[name];
      if (value === false) return '';
      return value === true
        ? ` ${name}`
        : ` ${name}="${escape(String(value))}"`;
    })
    .join('');
  return `<war-data-pager${text}></war-data-pager>`;
}

/** Helpers for any test runner: set data, press a control and read the state. */
export const dataPagerTestUtils = {
  async setData(pager: WarDataPager, items: readonly unknown[]) {
    pager.items = items;
    await pager.updateComplete;
    return pager.state;
  },
  async interact(pager: WarDataPager, control: string) {
    pager.shadowRoot
      ?.querySelector<HTMLElement>(`button[part~="${control}"]`)
      ?.click();
    await pager.updateComplete;
    return pager.state;
  },
};
