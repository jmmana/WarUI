import { type WarPivotGridArea, type WarPivotGridLayoutSource, type WarPivotGridLayoutResult, type WarPivotGridValueItem, type WarPivotGridLayoutState, emptyLayout } from './pivot-layout-types.js';
import { PivotLayoutCommitBase } from './pivot-layout-base-commit.js';


/** Field and value edits of the layout. */
export class PivotLayoutEditBase extends PivotLayoutCommitBase {
  /** Moves a field to `area` at `index`; a schema field name adds it. */
  moveField(
    id: string,
    area: WarPivotGridArea,
    index = Number.MAX_SAFE_INTEGER,
    source: WarPivotGridLayoutSource = 'api',
  ): WarPivotGridLayoutResult {
    return this.run(source, (draft) => {
      const at = this.locate(draft, id);
      const field =
        at?.area === 'values' ? (draft.values[at.index]?.field ?? id) : id;
      const message = this.host.validateDrop({ field, area, index, source });
      if (message) return [message];
      const rule = this.host.fieldRule(field);
      if (!rule.exists) return [`Unknown field "${field}"`];
      if (rule.allowedAreas && !rule.allowedAreas.includes(area))
        return [`"${field}" is not allowed in ${area}`];
      let item: WarPivotGridValueItem | undefined;
      if (at) {
        if (at.area === 'values') item = draft.values.splice(at.index, 1)[0];
        else draft[at.area].splice(at.index, 1);
      }
      if (area === 'values') {
        if (
          !item &&
          !this.host.allowDuplicateValueFields() &&
          draft.values.some((v) => v.field === field)
        )
          return [`"${field}" is already a value field`];
        const value: WarPivotGridValueItem = item ?? {
          id: this.uniqueValueId(draft, field),
          field,
        };
        draft.values.splice(Math.min(index, draft.values.length), 0, value);
      } else {
        const list = draft[area];
        list.splice(Math.min(index, list.length), 0, field);
      }
      return [];
    });
  }


  removeField(
    id: string,
    source: WarPivotGridLayoutSource = 'api',
  ): WarPivotGridLayoutResult {
    return this.run(source, (draft) => {
      const at = this.locate(draft, id);
      if (!at) return [`"${id}" is not in the layout`];
      const field =
        at.area === 'values' ? (draft.values[at.index]?.field ?? id) : id;
      if (this.host.fieldRule(field).allowRemove === false)
        return [`"${field}" cannot be removed`];
      if (at.area === 'values') draft.values.splice(at.index, 1);
      else draft[at.area].splice(at.index, 1);
      return [];
    });
  }


  addField(
    config: { field: string; summaryType?: string; caption?: string },
    area: WarPivotGridArea,
    index = Number.MAX_SAFE_INTEGER,
    source: WarPivotGridLayoutSource = 'api',
  ): WarPivotGridLayoutResult {
    if (area !== 'values')
      return this.moveField(config.field, area, index, source);
    return this.run(source, (draft) => {
      const rule = this.host.fieldRule(config.field);
      if (!rule.exists) return [`Unknown field "${config.field}"`];
      if (rule.allowedAreas && !rule.allowedAreas.includes('values'))
        return [`"${config.field}" is not allowed in values`];
      if (
        !this.host.allowDuplicateValueFields() &&
        draft.values.some((v) => v.field === config.field)
      )
        return [`"${config.field}" is already a value field`];
      const message = this.host.validateDrop({
        field: config.field,
        area,
        index,
        source,
      });
      if (message) return [message];
      const item: WarPivotGridValueItem = {
        id: this.uniqueValueId(draft, config.field),
        field: config.field,
        ...(config.summaryType ? { summaryType: config.summaryType } : {}),
        ...(config.caption ? { caption: config.caption } : {}),
      };
      draft.values.splice(Math.min(index, draft.values.length), 0, item);
      return [];
    });
  }


  updateValue(
    id: string,
    patch: Partial<Omit<WarPivotGridValueItem, 'id' | 'field'>>,
    source: WarPivotGridLayoutSource = 'api',
  ): WarPivotGridLayoutResult {
    return this.run(source, (draft) => {
      const item = draft.values.find((v) => v.id === id);
      if (!item) return [`"${id}" is not a value field`];
      Object.assign(item, patch);
      return [];
    });
  }


  /** Replaces the layout; `strict` rejects it whole when a rule is broken. */
  setLayout(
    layout: Partial<WarPivotGridLayoutState>,
    options: { source?: WarPivotGridLayoutSource; strict?: boolean } = {},
  ): WarPivotGridLayoutResult {
    const source = options.source ?? 'api';
    const draft = emptyLayout();
    const errors: string[] = [];
    const usable = (f: string, area: WarPivotGridArea): boolean => {
      const rule = this.host.fieldRule(f);
      if (!rule.exists) {
        errors.push(`Unknown field "${f}"`);
        return false;
      }
      if (rule.allowedAreas && !rule.allowedAreas.includes(area)) {
        errors.push(`"${f}" is not allowed in ${area}`);
        return false;
      }
      return true;
    };
    const seen = new Set<string>();
    for (const a of ['rows', 'columns', 'filters'] as const)
      for (const f of layout[a] ?? [])
        if (usable(f, a) && !seen.has(f)) {
          seen.add(f);
          draft[a].push(f);
        }
    for (const v of layout.values ?? [])
      if (usable(v.field, 'values')) {
        const id = this.uniqueValueId(draft, v.field);
        draft.values.push({ ...v, id });
      }
    if (options.strict && errors.length) {
      for (const e of errors) this.host.warn(e);
      return { ok: false, errors };
    }
    for (const e of errors) this.host.warn(e);
    const res = this.stage(draft, source);
    return { ...res, errors: [...errors, ...res.errors] };
  }
}
