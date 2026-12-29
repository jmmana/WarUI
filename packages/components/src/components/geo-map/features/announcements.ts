/* Says where the view is once it settles (loaded when `a11y` is set). */
import { en } from '@warlockcode/warui-core/i18n/messages/geo-map-navigation';
import { registerMessages } from '../../../base/messages.js';
import type { GeoMapHost } from '../geo-map-host.js';
import { getCamera, getViewWidthKm } from '../geo-map-view-info.js';
import type {
  WarGeoAnnouncementOptions,
  WarGeoCamera,
} from '../geo-map-types.js';

registerMessages('geoMap', 'en', en);

/** How long a slow resolver is waited for. */
const PATIENCE = 2000;
const GESTURES = [
  'pointerdown',
  'pointermove',
  'wheel',
  'keydown',
  'click',
  'war-user-key',
];

/** The name the resolver gives; empty when it fails or takes too long. */
async function getPlaceName(
  options: WarGeoAnnouncementOptions,
  camera: WarGeoCamera,
): Promise<string> {
  if (!options.describe) return camera.region?.name ?? '';
  try {
    return await Promise.race([
      Promise.resolve(options.describe(camera)),
      new Promise<string>((done) => setTimeout(done, PATIENCE, '')),
    ]);
  } catch {
    return '';
  }
}

/** Places that measure road distances in miles. */
const IMPERIAL = /-(US|GB|LR|MM)\b/i;

/** The width of the view in the units of the map, in the locale's words. */
function formatDistance(host: GeoMapHost): string {
  const system = host.unitSystem ?? 'auto';
  const isImperial =
    system === 'imperial' ||
    (system === 'auto' &&
      IMPERIAL.test(new Intl.Locale(host.resolvedLocale).maximize().baseName));
  const km = getViewWidthKm(host);
  return new Intl.NumberFormat(host.resolvedLocale, {
    style: 'unit',
    unit: isImperial ? 'mile' : 'kilometer',
    unitDisplay: 'long',
    maximumSignificantDigits: 2,
  }).format(isImperial ? km * 0.621371 : km);
}

/** One short sentence about the view. */
async function formatMessage(
  host: GeoMapHost,
  options: WarGeoAnnouncementOptions,
): Promise<string> {
  const include = options.include ?? [
    'zoom',
    'place',
    'bearing',
    ...(host.unitSystem ? (['scale'] as const) : []),
  ];
  const camera = getCamera(host);
  const place = include.includes('place')
    ? await getPlaceName(options, camera)
    : '';
  const zoom = new Intl.NumberFormat(host.resolvedLocale, {
    maximumFractionDigits: 1,
  }).format(camera.zoom);
  return [
    include.includes('zoom') && host.formatText('geoMapZoomLevel', { zoom }),
    place && host.formatText('geoMapNear', { place }),
    include.includes('bearing') && host.formatText('geoMapNorthUp'),
    include.includes('pitch') && host.formatText('geoMapFlat'),
    include.includes('scale') &&
      host.formatText('geoMapAcross', { distance: formatDistance(host) }),
  ]
    .filter(Boolean)
    .join(', ');
}

/** Waits for the view to settle after each move. */
export function createController(host: GeoMapHost): object {
  const element = host as unknown as HTMLElement;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let turn = 0;
  let isUser = false;
  const mark = () => {
    isUser = true;
    setTimeout(() => (isUser = false));
  };
  const onMove = () => {
    const options = host.a11y?.announcements;
    if (!options || options.enabled === false) return;
    if (!isUser && !options.apiMoves) return;
    clearTimeout(timer);
    const mine = ++turn;
    timer = setTimeout(async () => {
      const text = await formatMessage(host, options);
      // A newer move makes this answer old.
      if (mine === turn) host.announcement = text;
    }, options.debounceMs ?? 800);
  };
  for (const name of GESTURES)
    host.renderRoot.addEventListener(name, mark, true);
  element.addEventListener('war-view-change', onMove);
  host.disposables.add(() => clearTimeout(timer));
  return {};
}
