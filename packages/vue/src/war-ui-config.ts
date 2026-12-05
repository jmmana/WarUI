import {
  computed,
  defineComponent,
  h,
  inject,
  provide,
  type App,
  type ComputedRef,
  type InjectionKey,
  type PropType,
} from 'vue';

export interface WarUIConfigOptions {
  size?: string;
  variant?: string;
  color?: string;
  locale?: string;
  respectReducedMotion?: boolean;
  tagPrefix?: string;
  i18n?: Readonly<Record<string, string | undefined>>;
}

export const WAR_UI_CONFIG_KEY: InjectionKey<
  ComputedRef<WarUIConfigOptions> | WarUIConfigOptions
> = Symbol('war-ui-config');

/** App-level plugin/helper for registering WarUI configuration defaults (`provideWarUI(app, config)`). */
export function provideWarUI(app: App, options: WarUIConfigOptions): void {
  app.provide(WAR_UI_CONFIG_KEY, options);
}

/** Reads the nearest `WarUIConfigProvider` / `provideWarUI` configuration. */
export function useWarUIConfig(): ComputedRef<WarUIConfigOptions> {
  const injected = inject(WAR_UI_CONFIG_KEY, undefined);
  return computed(() => {
    if (!injected) return {};
    return 'value' in injected ? injected.value : injected;
  });
}

/** Vue 3 cascading configuration provider (`<WarUIConfigProvider>`). */
export const WarUIConfigProvider = defineComponent({
  name: 'WarUIConfigProvider',
  props: {
    size: String,
    variant: String,
    color: String,
    locale: String,
    respectReducedMotion: { type: Boolean, default: undefined },
    tagPrefix: String,
    i18n: {
      type: Object as PropType<Readonly<Record<string, string | undefined>>>,
      default: undefined,
    },
  },
  setup(props, { slots }) {
    const parent = useWarUIConfig();
    const merged = computed<WarUIConfigOptions>(() => {
      const base = parent.value;
      const mergedI18n: Record<string, string> = {};
      if (base.i18n) {
        for (const [k, v] of Object.entries(base.i18n)) {
          if (typeof v === 'string') mergedI18n[k] = v;
        }
      }
      if (props.i18n) {
        for (const [k, v] of Object.entries(props.i18n)) {
          if (typeof v === 'string') mergedI18n[k] = v;
        }
      }
      return {
        size: props.size ?? base.size,
        variant: props.variant ?? base.variant,
        color: props.color ?? base.color,
        locale: props.locale ?? base.locale,
        respectReducedMotion:
          props.respectReducedMotion ?? base.respectReducedMotion,
        tagPrefix: props.tagPrefix ?? base.tagPrefix,
        i18n: Object.keys(mergedI18n).length > 0 ? mergedI18n : undefined,
      };
    });

    provide(WAR_UI_CONFIG_KEY, merged);

    return () => {
      const cfg = merged.value;
      return h(
        'war-ui-config',
        {
          style: 'display: contents',
          size: cfg.size,
          variant: cfg.variant,
          color: cfg.color,
          locale: cfg.locale,
          'tag-prefix': cfg.tagPrefix,
          'respect-reduced-motion':
            cfg.respectReducedMotion !== undefined
              ? String(cfg.respectReducedMotion)
              : undefined,
          i18n: cfg.i18n ? JSON.stringify(cfg.i18n) : undefined,
        },
        slots.default?.(),
      );
    };
  },
});
