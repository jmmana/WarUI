export type WarMaskedInputState = 'empty' | 'partial' | 'complete';

export type WarMaskedInputSubmit = 'masked' | 'raw' | 'typed';

export type WarMaskedInputCopyPolicy = '' | 'masked' | 'raw' | 'none';

export type WarMaskedInputValidator = (
  value: string,
  raw: string,
) => string | undefined;
export type WarMaskedInputDispatch = (
  raw: string,
  masks: readonly string[],
) => string;
export type WarMaskedInputStorage = Pick<
  Storage,
  'getItem' | 'setItem' | 'removeItem'
>;

export interface WarMaskedInputDetail {
  value: string;
  raw: string;
  typed: unknown;
}

export interface WarMaskedInputDefinition {
  mask: string;
  preset: string;
  country: string;
  idType: string;
  groups: string;
  required: boolean;
}

export interface WarMaskedInputSnapshot extends WarMaskedInputDetail {
  state: WarMaskedInputState;
  mask: string;
  valid: boolean;
  errors: string[];
}
