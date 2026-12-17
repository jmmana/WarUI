import { WarNumericTextBox } from '../numeric-text-box/war-numeric-text-box.js';

/** Private state shared by every part of the currency input. */
export abstract class CurrencyInputBaseState extends WarNumericTextBox {
  private calculatorOpen = false;

  private calculatorText = '';

  private calculatorLog: { expression: string; result: string }[] = [];

  private calculatorProblem = '';

  private autoDescription = false;

  private scrubFrom: number | null = null;

  private rejected = false;

  private ownDecimals = false;
}
