/**
 * The safe expression language of calculated fields and items.
 * A hand written parser and tree walker: no dynamic code evaluation of any kind.
 */

export interface PivotExprRange {
  start: number;
  end: number;
}

export interface PivotExprDiagnostic {
  code: string;
  message: string;
  range: PivotExprRange;
}

export interface PivotExprLimits {
  maxLength?: number;
  maxDepth?: number;
  maxEvaluationSteps?: number;
}

export interface PivotExprFunctionSignature {
  /** Minimum and maximum argument count. */
  arity: [min: number, max: number];
  returns?: 'number' | 'string' | 'boolean' | 'date' | 'any';
}

export type PivotExprFunction = (...args: unknown[]) => unknown;


export type PivotExprNode =
  | { type: 'num'; value: number; range: PivotExprRange }
  | { type: 'str'; value: string; range: PivotExprRange }
  | { type: 'bool'; value: boolean; range: PivotExprRange }
  | { type: 'ref'; name: string; range: PivotExprRange }
  | { type: 'unary'; op: string; arg: PivotExprNode; range: PivotExprRange }
  | {
      type: 'bin';
      op: string;
      left: PivotExprNode;
      right: PivotExprNode;
      range: PivotExprRange;
    }
  | {
      type: 'call';
      name: string;
      args: PivotExprNode[];
      range: PivotExprRange;
    };


export class PivotExprError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly range: PivotExprRange,
  ) {
    super(message);
  }
}


export const DEFAULT_LIMITS = {
  maxLength: 2000,
  maxDepth: 40,
  maxEvaluationSteps: 20000,
};
