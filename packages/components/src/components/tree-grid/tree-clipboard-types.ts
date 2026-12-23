export interface TreeClipNode {
  data: Record<string, unknown>;
  children: TreeClipNode[];
}

export interface TreeCopyPayload {
  text: string;
  tsv: string;
  json: string;
  count: number;
}

export interface TreePasteReport {
  created: string[];
  skipped: { reason: string; id?: string; field?: string; data?: unknown }[];
  applied: { id: string; field: string; value: unknown }[];
  invalid: { id: string; field: string; message: string }[];
  aborted: boolean;
}

export const FORMAT = 'war-tree-grid/v1';
