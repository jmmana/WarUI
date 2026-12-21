import type { WarPivotGridRecord } from './pivot-schema.js';

// --------------------------------------------------------------- providers

export const PIVOT_PROVIDER_CONTRACT = 1;


export interface PivotProviderCapabilities {
  contractVersion: number;
  members?: boolean;
  cells?: boolean;
  records?: boolean;
  cube?: boolean;
}

export interface PivotMembersRequest {
  axis: 'rows' | 'columns';
  field: string;
  parentPath: string[];
}

export interface PivotMembersResponse {
  members: { key: string; label?: string }[];
}

export interface PivotCellsRequest {
  rows: string[][];
  columns: string[][];
  values: { field: string; aggregate?: string }[];
}

export interface PivotCellsResponse {
  cells: { row: string[]; column: string[]; values: unknown[] }[];
}

export interface PivotRecordsRequest {
  row: string[];
  column: string[];
  skip?: number;
  take?: number;
}

export interface PivotRecordsResponse {
  records: WarPivotGridRecord[];
  total?: number;
}

export interface PivotProvider {
  getCapabilities():
    PivotProviderCapabilities | Promise<PivotProviderCapabilities>;
  getSchema?(): Promise<{
    fields: { name: string; caption?: string; dataType?: string }[];
  }>;
  getMembers?(request: PivotMembersRequest): Promise<PivotMembersResponse>;
  getCells?(request: PivotCellsRequest): Promise<PivotCellsResponse>;
  getRecords?(request: PivotRecordsRequest): Promise<PivotRecordsResponse>;
  dispose?(): void;
}
