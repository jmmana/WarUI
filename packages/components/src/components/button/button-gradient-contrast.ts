/** Checks the label contrast across both stops of a gradient. */
import { computeCompositeColor } from '../../functions/theme/compute-composite-color.js';
import { computeWcagContrast } from '../../functions/theme/compute-wcag-contrast.js';
import { parseButtonColor, formatRgbHex, type ButtonContrastMode, type WarButtonContrastWarning } from './button-colors-base.js';
import { BLACK_RGB, DARK_INK_RGB, MIN_TEXT_CONTRAST, WHITE_RGB, getThemeSurfaceRgb } from './button-intent-palette.js';

export interface GradientContrastEvaluation {
  readonly fromHex: string;
  readonly toHex: string;
  readonly labelHex: string;
  readonly fromRatio: number;
  readonly toRatio: number;
  readonly worstRatio: number;
  readonly warning?: WarButtonContrastWarning;
}

type Rgb = [number, number, number];

/** The white, dark or black label colour with the best worst-case contrast on both stops. */
function pickAutoLabelRgb(fromRgb: Rgb, toRgb: Rgb): Rgb {
  const whiteWorst = Math.min(
    computeWcagContrast(WHITE_RGB, fromRgb),
    computeWcagContrast(WHITE_RGB, toRgb),
  );
  const darkWorst = Math.min(
    computeWcagContrast(DARK_INK_RGB, fromRgb),
    computeWcagContrast(DARK_INK_RGB, toRgb),
  );
  const blackWorst = Math.min(
    computeWcagContrast(BLACK_RGB, fromRgb),
    computeWcagContrast(BLACK_RGB, toRgb),
  );

  let autoRgb: [number, number, number] = [...WHITE_RGB];
  if (darkWorst > whiteWorst && darkWorst >= MIN_TEXT_CONTRAST) {
    autoRgb = [...DARK_INK_RGB];
  } else if (blackWorst > whiteWorst) {
    autoRgb = [...BLACK_RGB];
  }
  return autoRgb;
}

interface GradientLabel {
  chosenRgb: Rgb;
  fromRatio: number;
  toRatio: number;
  worstRatio: number;
  warning: WarButtonContrastWarning | undefined;
}

/** Chooses the label colour for both stops and builds a warning when contrast is low. */
function resolveGradientLabel(
  fromRgb: Rgb,
  toRgb: Rgb,
  options: {
    dark?: boolean;
    inverse?: boolean;
    labelColor?: string;
    contrastMode?: ButtonContrastMode;
    intent?: string;
  },
): GradientLabel {
  const autoRgb = pickAutoLabelRgb(fromRgb, toRgb);
  const parsedManual = options.labelColor
    ? parseButtonColor(options.labelColor)
    : undefined;
  const manualRgb = parsedManual
    ? computeCompositeColor(parsedManual, fromRgb)
    : undefined;
  let chosenRgb = manualRgb ?? autoRgb;
  let fromRatio = computeWcagContrast(chosenRgb, fromRgb);
  let toRatio = computeWcagContrast(chosenRgb, toRgb);
  let worstRatio = Math.min(fromRatio, toRatio);
  const mode = options.contrastMode ?? 'auto';
  let warning: WarButtonContrastWarning | undefined;
  if (worstRatio < MIN_TEXT_CONTRAST) {
    const offendingFg = formatRgbHex(chosenRgb[0], chosenRgb[1], chosenRgb[2]);
    const worstBg = fromRatio <= toRatio ? fromRgb : toRgb;
    if (mode === 'enforce') {
      chosenRgb = autoRgb;
      fromRatio = computeWcagContrast(chosenRgb, fromRgb);
      toRatio = computeWcagContrast(chosenRgb, toRgb);
      worstRatio = Math.min(fromRatio, toRatio);
    }
    warning = {
      ratio: Number(worstRatio.toFixed(2)),
      required: MIN_TEXT_CONTRAST,
      foreground: offendingFg,
      background: formatRgbHex(worstBg[0], worstBg[1], worstBg[2]),
      tokens: [
        '--war-button-foreground',
        '--war-button-gradient-from',
        '--war-button-gradient-to',
      ],
      variant: 'gradient',
      intent: options.intent ?? 'primary',
    };
  }
  return { chosenRgb, fromRatio, toRatio, worstRatio, warning };
}

/** Evaluates contrast across both gradient stops and picks or enforces a safe label color. */
export function computeGradientContrast(
  fromColor: string,
  toColor: string,
  options: {
    dark?: boolean;
    inverse?: boolean;
    labelColor?: string;
    contrastMode?: ButtonContrastMode;
    intent?: string;
  } = {},
): GradientContrastEvaluation | undefined {
  const fromParsed = parseButtonColor(fromColor);
  const toParsed = parseButtonColor(toColor);
  if (!fromParsed || !toParsed) return undefined;

  const surfaceRgb = getThemeSurfaceRgb(
    Boolean(options.dark),
    Boolean(options.inverse),
  );
  const fromRgb = computeCompositeColor(fromParsed, surfaceRgb);
  const toRgb = computeCompositeColor(toParsed, surfaceRgb);

  const label = resolveGradientLabel(fromRgb, toRgb, options);
  const { chosenRgb, fromRatio, toRatio, worstRatio, warning } = label;

  return {
    fromHex: formatRgbHex(fromRgb[0], fromRgb[1], fromRgb[2]),
    toHex: formatRgbHex(toRgb[0], toRgb[1], toRgb[2]),
    labelHex: formatRgbHex(chosenRgb[0], chosenRgb[1], chosenRgb[2]),
    fromRatio: Number(fromRatio.toFixed(2)),
    toRatio: Number(toRatio.toFixed(2)),
    worstRatio: Number(worstRatio.toFixed(2)),
    ...(warning ? { warning } : {}),
  };
}

/** Public name of `computeGradientContrast`. */
export const evaluateGradientContrast = computeGradientContrast;
