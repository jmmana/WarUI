// Sections of docs/functions/CATALOG.md.
import { AREAS } from './naming.mjs';
import { AREA_TITLES, TOP, anchor, code, kb, mdCell, shortName } from './render-format.mjs';

/** Writes the two questions answered with numbers. */
export function renderSpotlights({ p, functions, spotlights }) {
  // ---------- spotlights ----------
  p('## Two questions answered with numbers');
  p();
  if (spotlights?.form) {
    const f = spotlights.form;
    const g = f.groups;
    p('### Does almost every form control carry its own `name` / form-value code?');
    p();
    p(`**Yes, as form association; no, as a literal \`name()\` function.** ${f.form_associated.length} components are form-associated (\`static formAssociated = true\`) and ${f.declares_name_prop.length} declare their own reactive \`name\` property. The shared \`FormAssociatedMixin\` in \`base/form-associated.ts\` is used by ${f.uses_shared_mixin.length} (${f.uses_shared_mixin.join(', ') || 'none'}). Each of the others writes the same plumbing again:`);
    p();
    p('| Job | Group | Places | Copies | KB today | KB shared |');
    p('| --- | --- | ---: | ---: | ---: | ---: |');
    for (const [rule, v] of Object.entries(g)) if (v) p(`| ${code(rule)} | [${v.group_id}](#${v.group_id.toLowerCase()}) | ${v.places} | ${v.copies} | ${kb(v.bytes_total)} | ${kb(v.bytes_if_shared)} |`);
    p();
    p(`Together: ${kb(f.bytes_total)} KB today, about ${kb(f.bytes_if_shared)} KB if shared once. Functions literally called \`name\` exist in ${f.name_functions.places.length} places and do different jobs (label fallbacks, registry keys).`);
    p();
  }
  if (spotlights?.successIcon) {
    const s = spotlights.successIcon;
    p('### Do many components draw their own success icon?');
    p();
    p(`**Yes.** A check mark is drawn in ${s.components.length} components (${s.occurrences} places in the code${s.in_core ? ', plus core' : ''}); in ${s.status_components.length} of them it marks success, done, completed, copied or valid. It is written as ${s.svg_variants.length} different SVG paths (in ${s.svg_components.length} components) and as ${s.glyph_variants.length} glyph forms (${s.glyph_variants.map(code).join(', ')}, in ${s.glyph_components.length} components). No shared icon exists; the proposed one is \`renderStatusIcon\` in \`functions/icon/render-status-icon.ts\`.`);
    p();
    p(`Components: ${s.components.join(', ')}.`);
    p();
    if (s.render_group) p(`Functions that render a status icon on their own: [${s.render_group.group_id}](#${s.render_group.group_id.toLowerCase()}) (${s.render_group.places} components).`);
    p();
  }
  if (spotlights?.spinners) {
    const s = spotlights.spinners;
    p(`**Spinners.** ${s.markup_components.length} components write their own spinner markup and ${s.keyframe_components.length} their own spin keyframes; ${s.uses_war_spinner.length} use \`<war-spinner>\`. **Ripple**: functions for it exist only in ${spotlights.ripple.function_places.join(', ') || 'no component'} (${spotlights.ripple.functions.map(code).join(', ')}); the word appears in ${spotlights.ripple.components.length} components (${spotlights.ripple.components.join(', ')}), elsewhere as a drawing style. Nothing to share yet.`);
    p();
  }
}

/** Writes the top groups table and the per-area detail. */
export function renderTopGroups({ p, byId, top }) {
  // ---------- top groups ----------
  p(`## Top ${TOP} groups`);
  p();
  p(`Reviewed groups ranked by places x typical bytes per copy, shown by area. Rank in brackets.`);
  p();
  p('| Rank | Group | Area | Places | Copies | KB today | KB shared | Proposed |');
  p('| ---: | --- | --- | ---: | ---: | ---: | ---: | --- |');
  for (const g of top) p(`| ${g.rank} | [${mdCell(g.label.split(/[:(]/)[0].slice(0, 70))}](#${anchor(g)}) | ${g.area} | ${g.places.length} | ${g.copies} | ${kb(g.bytes_total)} | ${kb(g.bytes_if_shared)} | ${code(g.proposed_name)} |`);
  p();
  for (const area of AREAS) {
    const list = top.filter((g) => g.area === area);
    if (!list.length) continue;
    p(`### ${AREA_TITLES[area]}`);
    p();
    for (const g of list) {
      const canonical = byId.get(g.canonical);
      p(`#### ${g.group_id}`);
      p();
      p(`**${mdCell(g.label)}** (rank ${g.rank})`);
      p();
      p(`- Places (${g.places.length}): ${g.places.join(', ')}`);
      p(`- Copies: ${g.copies}${g.inline_copies ? ` (${g.inline_copies} written inside a bigger method)` : ''}; ${g.eager_copies} in initial loads`);
      p(`- Size: ${kb(g.bytes_total)} KB today, ~${kb(g.bytes_if_shared)} KB shared once (saves ~${kb(g.bytes_saved)} KB); typical copy ${g.bytes_each} B; cohesion ${g.cohesion}`);
      p(`- Canonical copy: ${code(`${canonical.file}:${canonical.line}`)} ${code(shortName(canonical))}${canonical.doc ? ` — ${mdCell(canonical.doc)}` : ''}`);
      p(`- Proposed: ${code(g.proposed_name)} in ${code(g.proposed_file)}${g.already_shared ? ' (a shared copy already exists in base/core: reuse it)' : ''}`);
      p();
    }
  }
}

/** Writes the one-line groups. */
export function renderOtherGroups({ p, candidates, reviewed }) {
  // ---------- other groups ----------
  p('## Other groups');
  p();
  p(`One line per group: id, places, copies, KB today -> KB shared, proposed name, label. Reviewed groups first, then automatic candidates with 3 or more places (all ${candidates.length} candidates are in \`groups.csv\`).`);
  p();
  const line = (g) => `- **${g.group_id}** ${g.places.length} places, ${g.copies} copies, ${kb(g.bytes_total)} -> ${kb(g.bytes_if_shared)} KB, ${code(g.proposed_name)}: ${mdCell(g.label.slice(0, 140))}`;
  for (const area of AREAS) {
    const rest = reviewed.slice(TOP).filter((g) => g.area === area);
    const auto = candidates.filter((g) => g.area === area && g.places.length >= 3);
    if (!rest.length && !auto.length) continue;
    p(`### ${AREA_TITLES[area]}`);
    p();
    if (rest.length) { p('Reviewed:'); p(); rest.forEach((g) => p(line(g))); p(); }
    if (auto.length) { p('Automatic candidates (to confirm):'); p(); auto.forEach((g) => p(line(g))); p(); }
  }
}
