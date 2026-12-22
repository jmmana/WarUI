import { nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { clamp, enumOr } from '../../base/variants.js';
import type { WarEmptyStateType } from './empty-state-types.js';
import { presets, images, icons, text } from './empty-state-constants.js';
import type { EmptyStateHost } from './empty-state-host.js';

/** Resolves the preset, state and message sources that drive the view. @exception default-path */
export function resolvePreset(host: EmptyStateHost) {
  const state = host.dataState;
  const dataMessage =
    state === 'partial' ||
    state === 'invalid' ||
    state === 'loading' ||
    state === 'empty'
      ? state
      : undefined;
  const customMessage = dataMessage
    ? host.emptyBodies?.[dataMessage]
    : undefined;
  const scoped = host.presetsByContext.get(host.context);
  const audience =
    host.audiencePresets && Object.hasOwn(host.audiencePresets, host.audience)
      ? host.audiencePresets[host.audience]
      : undefined;
  const type =
    state === 'error' || state === 'no-results'
      ? state
      : (audience?.type ?? scoped?.type ?? host.type);
  const preset =
    typeof type === 'string' && Object.hasOwn(presets, type)
      ? presets[type as WarEmptyStateType]
      : undefined;
  const [heading, message, label, action] = preset ?? [
    state === 'empty' ? 'noItems' : '',
    '',
    '',
    '',
  ];
  return {
    state,
    customMessage,
    scoped,
    audience,
    type,
    heading,
    message,
    label,
    action,
  };
}

/** Resolves the title, description and action label from the host, the audience, the context and the preset. @exception default-path */
export function resolveCopy(
  host: EmptyStateHost,
  preset: ReturnType<typeof resolvePreset>,
) {
  const {
    state,
    customMessage,
    scoped,
    audience,
    heading,
    message,
    label,
    action,
  } = preset;
  const restricted = action === 'create' && host.canCreate === false;
  const actionLabel =
    action === 'clear-filters' && host.filterCount > 0
      ? host.message('clearCount', {
          count: Math.floor(clamp(host.filterCount, 0, 10000)),
        })
      : label
        ? host.message(label)
        : '';
  const title =
    text(customMessage?.title) ||
    (state === 'partial'
      ? 'Some data is unavailable'
      : state === 'invalid'
        ? 'Data could not be read'
        : '') ||
    text(host.title) ||
    text(audience?.title) ||
    text(scoped?.title) ||
    (heading ? host.message(heading) : '');
  const description =
    text(customMessage?.description) ||
    (state === 'partial'
      ? 'Review what is available or try again.'
      : state === 'invalid'
        ? 'Check the source and try again.'
        : '') ||
    text(host.description) ||
    text(audience?.description) ||
    text(scoped?.description) ||
    (message ? host.message(message) : '');
  return { restricted, actionLabel, title, description };
}

/** Resolves the icon or illustration path to draw. @exception default-path */
export function resolveArt(host: EmptyStateHost): string | undefined {
  const icon = enumOr(
    host.icon,
    ['check', 'error', 'no-data', 'no-results', 'offline'],
    undefined,
  );
  const image = enumOr(
    host.illustration,
    ['no-data', 'no-results', 'offline'],
    undefined,
  );
  return icon ? icons[icon] : image ? images[image] : undefined;
}

/** Builds the style map with the line height and maximum width overrides. @exception default-path */
export function resolveStyles(host: EmptyStateHost) {
  return styleMap({
    '--war-empty-state-line-height':
      host.lineHeight === undefined
        ? undefined
        : String(clamp(host.lineHeight, 1.2, 3, 1.5)),
    '--war-empty-state-max-width':
      host.maxWidth === undefined
        ? undefined
        : `${clamp(host.maxWidth, 12, 100, 65)}ch`,
  });
}

/** Returns the test id of a part while test hooks are on. @exception default-path */
export function getTestId(host: EmptyStateHost, part: string) {
  return host.testHooks ? `war-empty-state-${part}` : nothing;
}

export type Preset = ReturnType<typeof resolvePreset>;
export type Copy = ReturnType<typeof resolveCopy>;
