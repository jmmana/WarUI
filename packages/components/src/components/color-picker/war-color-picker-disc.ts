import { html, nothing } from 'lit';
import { channels, clamp, type WarColorPickerColor } from './color.js';
import { features, type PickerHost } from './features.js';

/** Hue in degrees for a vector from the centre; 0 is at the top, increasing clockwise. */
export function angleHue(dx: number, dy: number): number {
  return ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
}
const SIN60 = Math.sqrt(3) / 2;
/** Triangle corners for circumradius R: pure hue on top, white bottom-left, black bottom-right. */
export function triangleCorners(R: number) {
  return {
    pure: { x: 0, y: -R },
    white: { x: -SIN60 * R, y: R / 2 },
    black: { x: SIN60 * R, y: R / 2 },
  };
}
/** Barycentric weights [pure, white, black] of a point, clamped into the triangle. */
export function triangleWeights(
  x: number,
  y: number,
  R: number,
  clampInside = true,
): [number, number, number] {
  const { pure, white, black } = triangleCorners(R);
  const d =
    (white.y - black.y) * (pure.x - black.x) +
    (black.x - white.x) * (pure.y - black.y);
  const wp =
    ((white.y - black.y) * (x - black.x) +
      (black.x - white.x) * (y - black.y)) /
    d;
  const ww =
    ((black.y - pure.y) * (x - black.x) + (pure.x - black.x) * (y - black.y)) /
    d;
  let w: [number, number, number] = [wp, ww, 1 - wp - ww];
  if (clampInside) {
    w = [Math.max(0, w[0]), Math.max(0, w[1]), Math.max(0, w[2])];
    const sum = w[0] + w[1] + w[2] || 1;
    w = [w[0] / sum, w[1] / sum, w[2] / sum];
  }
  return w;
}
/** Maps triangle weights to saturation/value percentages (keeps `fallbackS` at zero value). */
export function weightsToSv(
  w: readonly [number, number, number],
  fallbackS: number,
): { s: number; v: number } {
  const v = (w[0] + w[1]) * 100;
  return {
    v,
    s: w[0] + w[1] > 1e-9 ? (w[0] / (w[0] + w[1])) * 100 : fallbackS,
  };
}
/** Position of a saturation/value pair inside the triangle. */
export function svToTriangle(s: number, v: number, R: number) {
  const { pure, white, black } = triangleCorners(R);
  const wp = (v / 100) * (s / 100),
    ww = (v / 100) * (1 - s / 100),
    wb = 1 - v / 100;
  return {
    x: wp * pure.x + ww * white.x + wb * black.x,
    y: wp * pure.y + ww * white.y + wb * black.y,
  };
}

/** Fractions of the disc box: ring thickness, inscribed square side, triangle circumradius. */
function geometry(h: PickerHost) {
  const width = h.size === 'compact' ? 180 : h.size === 'expanded' ? 320 : 240;
  const thickness = Number.isFinite(h.ringThickness) ? h.ringThickness : 28;
  const ring = Math.min(60, Math.max(24, thickness)) / width;
  const inner = 0.5 - ring;
  return {
    ring,
    square: inner * 2 * Math.SQRT1_2 * 0.96,
    triangle: inner * 0.92,
    rotation: h.triangleRotation === 'fixed' ? 0 : h.color.h,
  };
}

function thumbs(h: PickerHost) {
  const g = geometry(h),
    c = h.color;
  const rad = (c.h * Math.PI) / 180;
  const wheel = {
    x: 50 + Math.sin(rad) * (c.s / 100) * 50,
    y: 50 - Math.cos(rad) * (c.s / 100) * 50,
  };
  const mid = (0.5 - g.ring / 2) * 100;
  const ring = { x: 50 + Math.sin(rad) * mid, y: 50 - Math.cos(rad) * mid };
  const inner = {
    x: ((1 - g.square) / 2 + (c.s / 100) * g.square) * 100,
    y: ((1 - g.square) / 2 + (1 - c.v / 100) * g.square) * 100,
  };
  const t = svToTriangle(c.s, c.v, g.triangle);
  const r = (g.rotation * Math.PI) / 180;
  const tri = {
    x: (0.5 + t.x * Math.cos(r) - t.y * Math.sin(r)) * 100,
    y: (0.5 + t.x * Math.sin(r) + t.y * Math.cos(r)) * 100,
  };
  return { wheel, ring, inner, tri };
}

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
    ${
      wheel && h.wheelValueSlider
        ? html`<div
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
          </div>`
        : nothing
    }
  </section>`;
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
      const r = Math.hypot(nx, ny);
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
