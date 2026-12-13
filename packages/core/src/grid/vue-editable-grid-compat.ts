const PROP_MAP: Readonly<Record<string, string>> = {
  items: 'rowData',
  fields: 'columns',
  pageSize: 'pageSize',
  editable: 'editable',
  sortable: 'sortable',
};

/** Maps vue-editable-grid props to WarGrid options; unmapped props are reported. */
export function mapVueEditableGridProps(props: Record<string, unknown>) {
  const options: Record<string, unknown> = {};
  const unmapped: string[] = [];
  for (const [k, v] of Object.entries(props)) {
    const to = PROP_MAP[k];
    if (to) options[to] = v;
    else unmapped.push(k);
  }
  return { options, unmapped };
}
