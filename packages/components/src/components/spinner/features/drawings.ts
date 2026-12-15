/** The dots, bars, pulse, orbit and image drawings of the spinner. */
import { css } from 'lit';
import { barsStyles, renderBars } from '../bars.js';
import { dotsStyles, renderDots } from '../dots.js';
import { imageStyles, renderImage } from '../image.js';
import { orbitStyles, renderOrbit } from '../orbit.js';
import { pulseStyles, renderPulse } from '../pulse.js';
import type { SpinnerContext } from '../spinner-shared.js';

export const styles = css`
  ${dotsStyles}
  ${barsStyles}
  ${pulseStyles}
  ${orbitStyles}
  ${imageStyles}
`;

export function render(
  _host: unknown,
  kind: 'dots' | 'bars' | 'pulse' | 'orbit' | 'image',
  ctx: SpinnerContext,
) {
  switch (kind) {
    case 'image':
      return renderImage(ctx);
    case 'dots':
      return renderDots(ctx);
    case 'bars':
      return renderBars(ctx);
    case 'pulse':
      return renderPulse(ctx);
    default:
      return renderOrbit(ctx);
  }
}
