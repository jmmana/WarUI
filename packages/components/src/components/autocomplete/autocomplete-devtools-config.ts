const DEPRECATED: Record<string, { replacement: string; since: string }> = {
  minLength: { replacement: 'minChars', since: '0.4' },
  delay: { replacement: 'debounce', since: '0.4' },
  source: { replacement: 'dataSource', since: '0.4' },
  allowCustom: { replacement: 'freeSolo', since: '0.5' },
};

/** Renames deprecated options and lists what changed. */
export function getAutoCompleteUpgradeConfig(old: Record<string, unknown>): {
  config: Record<string, unknown>;
  changes: { from: string; to: string; since: string }[];
} {
  const config: Record<string, unknown> = {};
  const changes: { from: string; to: string; since: string }[] = [];
  for (const [k, v] of Object.entries(old)) {
    const d = DEPRECATED[k];
    if (d) {
      config[d.replacement] = v;
      changes.push({ from: k, to: d.replacement, since: d.since });
    } else config[k] = v;
  }
  return { config, changes };
}

const TRANSLATE: Record<string, Record<string, string>> = {
  jqueryui: {
    minLength: 'minChars',
    delay: 'debounce',
    source: 'dataSource',
    autoFocus: 'autoHighlight',
  },
  select2: {
    minimumInputLength: 'minChars',
    tags: 'freeSolo',
    multiple: 'multiple',
    data: 'options',
  },
  muiAutocomplete: {
    freeSolo: 'freeSolo',
    options: 'options',
    multiple: 'multiple',
    autoHighlight: 'autoHighlight',
    disabled: 'disabled',
  },
};

/** Translates another library's options into WarAutocomplete options; unknown keys are reported. */
export function getAutoCompleteTranslateConfig(
  library: keyof typeof TRANSLATE,
  config: Record<string, unknown>,
): { config: Record<string, unknown>; unmapped: string[] } {
  const map = TRANSLATE[library] ?? {};
  const out: Record<string, unknown> = {};
  const unmapped: string[] = [];
  for (const [k, v] of Object.entries(config)) {
    if (map[k]) out[map[k]] = v;
    else unmapped.push(k);
  }
  return { config: out, unmapped };
}

/** The `<datalist>` equivalent: native attributes mapped to WarAutocomplete options. */
export function getAutoCompleteFromDatalist(input: {
  list: readonly string[];
  placeholder?: string;
  required?: boolean;
}): Record<string, unknown> {
  return {
    options: [...input.list],
    freeSolo: true,
    minChars: 0,
    ...(input.placeholder ? { placeholder: input.placeholder } : {}),
    ...(input.required ? { required: true } : {}),
  };
}

/** Configuration to and from a URL fragment (shareable playground links). */
export function getAutoCompleteEncodeConfig(
  config: Record<string, unknown>,
): string {
  return encodeURIComponent(JSON.stringify(config));
}

/** Returns auto complete decode config for the autocomplete. */
export function getAutoCompleteDecodeConfig(
  hash: string,
): Record<string, unknown> | null {
  try {
    const v: unknown = JSON.parse(decodeURIComponent(hash.replace(/^#/, '')));
    return v && typeof v === 'object' && !Array.isArray(v)
      ? (v as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}
