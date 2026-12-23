export const resized = new WeakMap<Element, (width: number) => void>();

let resizer: ResizeObserver | undefined;

/** One ResizeObserver serves every group that adapts to its width. */
export function watchWidth(host: Element, callback: (width: number) => void) {
  if (typeof ResizeObserver === 'undefined') return () => {};
  resizer ??= new ResizeObserver((entries) => {
    for (const entry of entries)
      resized.get(entry.target)?.(entry.contentRect.width);
  });
  resized.set(host, callback);
  resizer.observe(host);
  return () => {
    resized.delete(host);
    resizer?.unobserve(host);
  };
}

export const tones = ['primary', 'success', 'warning', 'danger'];

export const RADIO_GROUP_STATIC_DEFAULTS = {
      options: undefined,
      label: '',
      hint: '',
      orientation: 'vertical',
      variant: 'radio',
      layout: 'list',
      controlled: false,
      readOnly: false,
      clearable: false,
      noneLabel: '',
      allowOther: false,
      otherText: '',
      enterToSelect: false,
      typeahead: false,
      typeaheadDelay: 500,
      selectOnFocus: true,
      confirmSelection: false,
      allowDeselect: false,
      confirmChange: false,
      shortcuts: false,
      showHints: false,
      touchTargets: false,
      columns: 0,
      density: 'comfortable',
      size: 'md',
      indicatorPosition: 'start',
      indicatorStyle: 'dot',
      alignItems: 'start',
      equalHeight: false,
      breakpoint: 0,
      labelPosition: 'end',
      truncate: false,
      billing: 'monthly',
      lowLabel: '',
      highLabel: '',
      preset: '',
      unknownOption: false,
      preview: false,
      invalid: false,
      error: '',
      showError: 'touched',
      parent: '',
      exclusive: '',
      persistKey: '',
      sensitive: false,
      busy: false,
      cacheKey: '',
      loading: false,
      errorState: '',
      searchable: false,
      filter: '',
      sortBy: 'none',
      virtual: false,
      itemHeight: 32,
      maxItems: 0,
      summary: false,
      historyLimit: 20,
      announce: 'polite',
      textAlternative: 'none',
      motion: 'auto',
      theme: '',
      palette: '',
      fontScale: 1,
      locale: '',
      currency: '',
      unit: '',
      numberingSystem: '',
      pseudoLocale: false,
      writingMode: 'horizontal-tb',
      testId: 'radio',
      debug: false,
      query: '',
      tip: '',
      announcement: '',
      scrollStart: 0,
      asyncError: '',
      panel: '',
} as const;
