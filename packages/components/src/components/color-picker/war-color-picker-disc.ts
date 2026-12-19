import { type PickerHost, features } from './features.js';
import { html, nothing } from 'lit';
import { channels, type WarColorPickerColor, clamp } from './color.js';
import { geometry, angleHue, triangleWeights, weightsToSv, thumbs } from './war-color-picker-disc-geometry.js';

function slider(
  h: PickerHost,
  surface: string,
  role: string,
  now: number,
  max: number,
  text: string,
) {
  return html`<div
    class="dslider"
    role="slider"
    data-surface=${surface}
    aria-roledescription=${role}
    aria-label=${role}
    aria-valuemin="0"
    aria-valuemax=${max}
    aria-valuenow=${Math.round(now)}
    aria-valuetext=${text}
    aria-disabled=${String(h.disabled)}
    aria-readonly=${String(h.readonly)}
    tabindex=${h.disabled ? -1 : 0}
    @keydown=${(event: KeyboardEvent) => h.key(event, surface)}
  >
    <span class=${`thumb ${surface}`} aria-hidden="true"></span>
  </div>`;
}


function beginDisc(h: PickerHost, event: PointerEvent): void {
  const target = event.currentTarget as HTMLElement;
  const rect = target.getBoundingClientRect();
  const nx = (event.clientX - rect.left) / (rect.width || 1) - 0.5,
    ny = (event.clientY - rect.top) / (rect.height || 1) - 0.5;
  const r = Math.hypot(nx, ny);
  if (r > 0.5) return;
  if (h.variant === 'wheel') return h.begin(event, 'wheel');
  const g = geometry(h);
  h.begin(
    event,
    r >= 0.5 - g.ring ? 'ring' : h.variant === 'ring' ? 'inner' : 'tri',
  );
}


/** Renders the brightness slider shown next to the wheel. */
function renderValueSlider(h: PickerHost) {
  const c = h.color;
  return html`<div
            class="slider value"
            role="slider"
            data-surface="value"
            aria-label="Brightness"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow=${Math.round(c.v)}
            aria-valuetext=${`${Math.round(c.v)} percent value`}
            tabindex=${h.disabled ? -1 : 0}
            @pointerdown=${(event: PointerEvent) => h.begin(event, 'value')}
            @keydown=${(event: KeyboardEvent) => h.key(event, 'value')}
          >
            <canvas data-paint="value" aria-hidden="true"></canvas
            ><span class="thumb" aria-hidden="true"></span>
          </div>`;
}


function render(h: PickerHost) {
  const c = h.color,
    wheel = h.variant === 'wheel';
  const sv = `${Math.round(c.s)} percent saturation, ${Math.round(c.v)} percent value`;
  const hue = `${Math.round(c.h)} degrees hue`;
  return html`<section data-panel="area" aria-label="area">
    <div
      class="disc"
      data-variant=${h.variant}
      @pointerdown=${(event: PointerEvent) => beginDisc(h, event)}
    >
      <canvas data-paint="disc" aria-hidden="true"></canvas>
      ${
        wheel
          ? slider(
              h,
              'wheel',
              '2D color wheel',
              c.h,
              360,
              `${hue}, ${Math.round(c.s)} percent saturation`,
            )
          : html`${slider(h, 'ring', 'Hue ring', c.h, 360, hue)}${slider(
              h,
              h.variant === 'ring' ? 'inner' : 'tri',
              h.variant === 'ring' ? '2D color area' : '2D color triangle',
              c.s,
              100,
              sv,
            )}`
      }
    </div>
    ${wheel && h.wheelValueSlider ? renderValueSlider(h) : nothing}
  </section>`;
}


/** Resolves the colour channels of one disc pixel, or undefined outside the shape. */
function resolveDiscPixel(
  h: PickerHost,
  g: ReturnType<typeof geometry>,
  nx: number,
  ny: number,
  cos: number,
  sin: number,
): number[] | undefined {
  const c = h.color,
    r = Math.hypot(nx, ny);
  let rgb: number[] | undefined;
      if (r <= 0.5) {
        if (h.variant === 'wheel')
          rgb = channels({ h: angleHue(nx, ny), s: r * 200, v: c.v });
        else if (r >= 0.5 - g.ring)
          rgb = channels({ h: angleHue(nx, ny), s: 100, v: 100 });
        else if (h.variant === 'ring') {
          const sx = (nx + 0.5 - (1 - g.square) / 2) / g.square,
            sy = (ny + 0.5 - (1 - g.square) / 2) / g.square;
          if (sx >= 0 && sx <= 1 && sy >= 0 && sy <= 1)
            rgb = channels({ h: c.h, s: sx * 100, v: (1 - sy) * 100 });
        } else {
          const w = triangleWeights(
            (nx * cos + ny * sin) / g.triangle,
            (-nx * sin + ny * cos) / g.triangle,
            1,
            false,
          );
          if (w.every((n) => n >= 0)) {
            const sv = weightsToSv(w, c.s);
            rgb = channels({ h: c.h, s: sv.s, v: sv.v });
          }
        }
      }
  return rgb;
}


function paint(h: PickerHost, canvas: HTMLCanvasElement): void {
  const size = 144;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const image = ctx.createImageData(size, size);
  const g = geometry(h),
    c = h.color;
  const rad = (g.rotation * Math.PI) / 180,
    cos = Math.cos(rad),
    sin = Math.sin(rad);
  for (let py = 0; py < size; py++)
    for (let px = 0; px < size; px++) {
      const nx = (px + 0.5) / size - 0.5,
        ny = (py + 0.5) / size - 0.5;
      const rgb = resolveDiscPixel(h, g, nx, ny, cos, sin);
      const i = (py * size + px) * 4;
      if (rgb) {
        image.data[i] = rgb[0]!;
        image.data[i + 1] = rgb[1]!;
        image.data[i + 2] = rgb[2]!;
        image.data[i + 3] = 255;
      }
    }
  ctx.putImageData(image, 0, 0);
}


function drag(
  h: PickerHost,
  panel: string,
  nx: number,
  ny: number,
  color: WarColorPickerColor,
): boolean {
  const g = geometry(h);
  if (panel === 'wheel') {
    const r = Math.min(1, Math.hypot(nx, ny) * 2);
    if (r > 0) color.h = angleHue(nx, ny);
    color.s = r * 100;
  } else if (panel === 'ring') {
    if (nx !== 0 || ny !== 0) color.h = angleHue(nx, ny);
  } else if (panel === 'inner') {
    color.s = clamp(((nx + 0.5 - (1 - g.square) / 2) / g.square) * 100);
    color.v = clamp((1 - (ny + 0.5 - (1 - g.square) / 2) / g.square) * 100);
  } else if (panel === 'tri') {
    const rad = (g.rotation * Math.PI) / 180,
      cos = Math.cos(rad),
      sin = Math.sin(rad);
    const sv = weightsToSv(
      triangleWeights(
        (nx * cos + ny * sin) / g.triangle,
        (-nx * sin + ny * cos) / g.triangle,
        1,
      ),
      color.s,
    );
    color.s = sv.s;
    color.v = sv.v;
  } else return false;
  return true;
}

const DISC_CSS = `
  .disc {
    position: relative;
    width: 100%;
    aspect-ratio: 1;
    touch-action: none;
    cursor: crosshair;
    border-radius: 50%;
  }
  .disc .dslider {
    position: absolute;
    inset: 0;
    pointer-events: none;
    min-width: 0;
    min-height: 0;
  }
  .disc .dslider:focus-visible {
    outline: none;
  }
  .disc .dslider:focus-visible .thumb {
    outline: 2px solid var(--war-color-primary, var(--war-color-on-surface));
    outline-offset: 2px;
  }
`;

function thumbCss(h: PickerHost): string {
  const t = thumbs(h);
  return `${DISC_CSS}
        .disc .thumb.wheel {
          left: ${t.wheel.x}%;
          top: ${t.wheel.y}%;
        }
        .disc .thumb.ring {
          left: ${t.ring.x}%;
          top: ${t.ring.y}%;
        }
        .disc .thumb.inner {
          left: ${t.inner.x}%;
          top: ${t.inner.y}%;
        }
        .disc .thumb.tri {
          left: ${t.tri.x}%;
          top: ${t.tri.y}%;
        }
`;
}

features.disc = { render, paint, drag, thumbCss };
export { angleHue, triangleCorners, triangleWeights, weightsToSv, svToTriangle } from './war-color-picker-disc-geometry.js';
