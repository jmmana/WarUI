import { type PivotProviderCapabilities, type PivotProvider, PIVOT_PROVIDER_CONTRACT, type PivotMembersRequest, type PivotMembersResponse, type PivotCellsRequest, type PivotCellsResponse, type PivotRecordsRequest, type PivotRecordsResponse } from './pivot-sources-provider-types.js';

const isArr = (v: unknown): v is unknown[] => Array.isArray(v);


/** Throws a descriptive error when a payload breaks the published contract. */
export function validatePivotPayload(
  kind: 'members' | 'cells' | 'records' | 'schema',
  payload: unknown,
): void {
  const o = payload as Record<string, unknown> | null;
  const fail = (m: string): never => {
    throw new Error(`Invalid ${kind} payload: ${m}`);
  };
  if (!o || typeof o !== 'object') fail('not an object');
  if (kind === 'members') {
    if (!isArr(o?.['members'])) fail('"members" must be an array');
    for (const m of o?.['members'] as { key?: unknown }[])
      if (typeof m?.key !== 'string') fail('every member needs a string "key"');
  } else if (kind === 'cells') {
    if (!isArr(o?.['cells'])) fail('"cells" must be an array');
    for (const c of o?.['cells'] as Record<string, unknown>[])
      if (!isArr(c['row']) || !isArr(c['column']) || !isArr(c['values']))
        fail('every cell needs "row", "column" and "values" arrays');
  } else if (kind === 'records') {
    if (!isArr(o?.['records'])) fail('"records" must be an array');
  } else if (!isArr(o?.['fields'])) fail('"fields" must be an array');
}


/** Wraps a provider: negotiates the version and only calls declared methods. */
export class PivotProviderSession {
  capabilities: PivotProviderCapabilities | undefined;
  readonly calls: string[] = [];

  constructor(
    readonly provider: PivotProvider,
    private readonly options: { validate?: boolean } = {},
  ) {}

  async connect(): Promise<PivotProviderCapabilities> {
    const caps = await this.provider.getCapabilities();
    if (caps.contractVersion !== PIVOT_PROVIDER_CONTRACT)
      throw new Error(
        `Incompatible provider contract version ${String(caps.contractVersion)}; this grid speaks version ${PIVOT_PROVIDER_CONTRACT}`,
      );
    this.capabilities = caps;
    return caps;
  }

  private need(cap: 'members' | 'cells' | 'records'): void {
    if (!this.capabilities) throw new Error('Provider is not connected');
    if (!this.capabilities[cap])
      throw new Error(`Provider does not declare the "${cap}" capability`);
  }

  async members(r: PivotMembersRequest): Promise<PivotMembersResponse> {
    this.need('members');
    this.calls.push('getMembers');
    const res = await (
      this.provider.getMembers as NonNullable<PivotProvider['getMembers']>
    )(r);
    if (this.options.validate !== false) validatePivotPayload('members', res);
    return res;
  }

  async cells(r: PivotCellsRequest): Promise<PivotCellsResponse> {
    this.need('cells');
    this.calls.push('getCells');
    const res = await (
      this.provider.getCells as NonNullable<PivotProvider['getCells']>
    )(r);
    if (this.options.validate !== false) validatePivotPayload('cells', res);
    return res;
  }

  async records(r: PivotRecordsRequest): Promise<PivotRecordsResponse> {
    this.need('records');
    this.calls.push('getRecords');
    const res = await (
      this.provider.getRecords as NonNullable<PivotProvider['getRecords']>
    )(r);
    if (this.options.validate !== false) validatePivotPayload('records', res);
    return res;
  }

  dispose(): void {
    this.provider.dispose?.();
  }
}
