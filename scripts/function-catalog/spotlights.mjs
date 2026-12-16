// Two questions the catalog answers with numbers: does almost every form control carry its own
// `name` / form-value code, and do many components draw their own success (check) icon?

export function computeSpotlights({ functions, files, texts, groups, patterns }) {
  const dirsWith = (test) => {
    const out = new Set();
    for (const [file, info] of Object.entries(files)) if (info.scope === 'component' && test(file, info)) out.add(info.owner);
    return [...out].sort();
  };
  const textOf = (file) => texts.get(file) ?? '';
  const groupByRule = new Map(groups.filter((g) => g.rule).map((g) => [g.rule, g]));
  const pick = (rule) => {
    const g = groupByRule.get(rule);
    return g ? { group_id: g.group_id, components: g.components.length, places: g.places.length, copies: g.copies, bytes_total: g.bytes_total, bytes_if_shared: g.bytes_if_shared } : null;
  };

  // ---------- form: name + value association ----------
  const formRules = ['form/sync-form-value', 'form/handle-form-reset', 'form/handle-form-disabled', 'form/handle-form-state-restore', 'form/get-validity', 'form/compute-validity'];
  const formGroups = Object.fromEntries(formRules.map((r) => [r, pick(r)]));
  const literalNameFns = functions.filter((fn) => fn.name_key === 'name');
  const form = {
    form_associated: dirsWith((f) => /static\s+(readonly\s+)?formAssociated\s*=\s*true/.test(textOf(f))),
    uses_shared_mixin: dirsWith((f) => /\bFormAssociatedMixin\s*\(/.test(textOf(f))),
    declares_name_prop: dirsWith((f, info) => info.props.includes('name')),
    groups: formGroups,
    bytes_total: formRules.reduce((a, r) => a + (formGroups[r]?.bytes_total ?? 0), 0),
    bytes_if_shared: formRules.reduce((a, r) => a + (formGroups[r]?.bytes_if_shared ?? 0), 0),
    name_functions: { count: literalNameFns.length, places: [...new Set(literalNameFns.map((fn) => fn.dir))].sort() },
  };

  // ---------- success / check icon, spinners, ripple ----------
  const onlyComponents = (set) => [...(set ?? [])].filter((d) => !['core', 'base', 'shared'].includes(d)).sort();
  const check = patterns['icon-check'];
  const successIcon = check ? {
    occurrences: check.occurrences,
    components: onlyComponents(check.dirs),
    status_components: onlyComponents(check.status_dirs),
    status_occurrences: check.status_occurrences,
    svg_components: onlyComponents(check.svg_dirs),
    glyph_components: onlyComponents(check.glyph_dirs),
    svg_variants: [...check.svg_variants].sort(),
    glyph_variants: [...check.glyph_variants].sort(),
    in_core: [...check.dirs].includes('core'),
    render_group: pick('icon/render-status-icon'),
  } : null;
  const spinner = patterns['spinner-markup'];
  const dirsByVariant = (test) => onlyComponents(new Set(Object.entries(spinner.byDir).filter(([, hits]) => hits.some(test)).map(([d]) => d)));
  const spinners = spinner ? {
    components: onlyComponents(spinner.dirs),
    markup_components: dirsByVariant((h) => h.variant.startsWith('markup')),
    keyframe_components: dirsByVariant((h) => h.variant === 'css:keyframes'),
    uses_war_spinner: dirsWith((f) => /<war-spinner\b/.test(textOf(f)) && !/components\/spinner\//.test(f)),
    render_group: pick('icon/render-spinner'),
  } : null;
  const rippleFns = functions.filter((fn) => /ripple/i.test(fn.name));
  const ripple = { components: dirsWith((f) => /\bripple\b/i.test(textOf(f))), function_places: [...new Set(rippleFns.map((fn) => fn.dir))].sort(), functions: rippleFns.map((fn) => fn.name) };
  return { form, successIcon, spinners, ripple };
}
