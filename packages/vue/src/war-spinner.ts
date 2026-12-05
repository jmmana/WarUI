import type {
  WarSpinnerButtonLabelMode,
  WarSpinnerCancelDetail,
  WarSpinnerEscalationStep,
  WarSpinnerEtaEstimator,
  WarSpinnerI18n,
  WarSpinnerLifecycleDetail,
  WarSpinnerMode,
  WarSpinnerPlacement,
  WarSpinnerRoleMode,
  WarSpinnerStage,
} from '@warlockcode/warui';
import {
  defineComponent,
  h,
  onActivated,
  onBeforeUnmount,
  onDeactivated,
  shallowRef,
  watchEffect,
  type PropType,
} from 'vue';
import { useWarUIConfig } from './war-ui-config.js';

type NativeSpinnerElement = HTMLElement & {
  [key: string]: unknown;
  spinning?: boolean;
  destroy?: () => void;
};

/**
 * Vue 3 Composition API `<WarSpinner>` wrapper with full Volar TypeScript inference,
 * named slots (`#label`, `#indicator`, `#artwork`), `@cancel` emit, `$attrs` forwarding,
 * `onBeforeUnmount` cleanup, `<KeepAlive>`/`<Teleport>` safety, and `WarUIConfigProvider` tag routing.
 */
export const WarSpinner = defineComponent({
  name: 'WarSpinner',
  inheritAttrs: false,
  props: {
    type: String,
    size: String,
    variant: String,
    color: { type: null as unknown as PropType<string | undefined> },
    theme: String,
    labelPlacement: { type: null as unknown as PropType<string | undefined> },
    labelPosition: String,
    label: String,
    spinning: { type: Boolean, default: undefined },
    active: { type: Boolean, default: undefined },
    loading: { type: Boolean, default: undefined },
    mode: { type: null as unknown as PropType<WarSpinnerMode | undefined> },
    determinate: { type: Boolean, default: undefined },
    value: Number,
    min: Number,
    max: Number,
    showValue: { type: Boolean, default: undefined },
    valueFormat: { type: null as unknown as PropType<string | undefined> },
    cancelable: { type: Boolean, default: undefined },
    cancelLabel: String,
    decorative: { type: Boolean, default: undefined },
    respectReducedMotion: { type: Boolean, default: undefined },
    blockInteraction: { type: Boolean, default: undefined },
    overlay: { type: Boolean, default: undefined },
    fullscreen: { type: Boolean, default: undefined },
    buttonMode: { type: Boolean, default: undefined },
    labelWhileLoading: {
      type: null as unknown as PropType<WarSpinnerButtonLabelMode | undefined>,
    },
    preserveWidth: { type: Boolean, default: undefined },
    placement: {
      type: null as unknown as PropType<WarSpinnerPlacement | undefined>,
    },
    portal: { type: Boolean, default: undefined },
    roleMode: {
      type: null as unknown as PropType<WarSpinnerRoleMode | undefined>,
    },
    escalationSteps: {
      type: null as unknown as PropType<
        readonly WarSpinnerEscalationStep[] | undefined
      >,
    },
    stages: {
      type: null as unknown as PropType<readonly WarSpinnerStage[] | undefined>,
    },
    etaEstimator: {
      type: null as unknown as PropType<WarSpinnerEtaEstimator | undefined>,
    },
    locale: { type: null as unknown as PropType<string | undefined> },
    i18n: { type: null as unknown as PropType<WarSpinnerI18n | undefined> },
  },
  emits: {
    cancel: (event: CustomEvent<WarSpinnerCancelDetail>) =>
      event instanceof CustomEvent,
    show: (event: CustomEvent<WarSpinnerLifecycleDetail>) =>
      event instanceof CustomEvent,
    hide: (event: CustomEvent<WarSpinnerLifecycleDetail>) =>
      event instanceof CustomEvent,
    timeout: (event: CustomEvent<WarSpinnerLifecycleDetail>) =>
      event instanceof CustomEvent,
    countchange: (event: CustomEvent<unknown>) => event instanceof CustomEvent,
    modechange: (event: CustomEvent<unknown>) => event instanceof CustomEvent,
    settle: (event: CustomEvent<unknown>) => event instanceof CustomEvent,
    escalate: (event: CustomEvent<unknown>) => event instanceof CustomEvent,
    stagechange: (event: CustomEvent<unknown>) => event instanceof CustomEvent,
    retry: (event: CustomEvent<unknown>) => event instanceof CustomEvent,
    taskchange: (event: CustomEvent<unknown>) => event instanceof CustomEvent,
    restore: (event: CustomEvent<unknown>) => event instanceof CustomEvent,
    'spinner-message-change': (event: CustomEvent<unknown>) =>
      event instanceof CustomEvent,
    'spinner-stall': (event: CustomEvent<unknown>) =>
      event instanceof CustomEvent,
    'spinner-diagnostics': (event: CustomEvent<unknown>) =>
      event instanceof CustomEvent,
  },
  setup(props, { attrs, slots, emit }) {
    const control = shallowRef<NativeSpinnerElement | null>(null);
    const config = useWarUIConfig();
    const deactivatedSpinning = shallowRef<boolean | undefined>(undefined);

    watchEffect(
      () => {
        const node = control.value;
        if (!node) return;
        for (const [key, value] of Object.entries(props)) {
          if (value !== undefined) {
            node[key] = value;
          }
        }
      },
      { flush: 'post' },
    );

    onDeactivated(() => {
      const node = control.value;
      if (!node) return;
      deactivatedSpinning.value = node.spinning;
      node.spinning = false;
    });

    onActivated(() => {
      const node = control.value;
      if (!node || deactivatedSpinning.value === undefined) return;
      node.spinning = props.spinning ?? deactivatedSpinning.value;
      deactivatedSpinning.value = undefined;
    });

    onBeforeUnmount(() => {
      const node = control.value;
      if (node?.isConnected) node.destroy?.();
    });

    return () => {
      const prefix = config.value.tagPrefix?.trim();
      const tag =
        prefix && prefix !== 'war' ? `${prefix}-spinner` : 'war-spinner';
      return h(
        tag,
        {
          ...attrs,
          ref: control,
          'on:war-cancel': (event: CustomEvent<WarSpinnerCancelDetail>) => {
            emit('cancel', event);
          },
          'on:war-show': (event: CustomEvent<WarSpinnerLifecycleDetail>) => {
            emit('show', event);
          },
          'on:war-hide': (event: CustomEvent<WarSpinnerLifecycleDetail>) => {
            emit('hide', event);
          },
          'on:war-timeout': (event: CustomEvent<WarSpinnerLifecycleDetail>) => {
            emit('timeout', event);
          },
          'on:war-countchange': (event: CustomEvent<unknown>) => {
            emit('countchange', event);
          },
          'on:war-modechange': (event: CustomEvent<unknown>) => {
            emit('modechange', event);
          },
          'on:war-settle': (event: CustomEvent<unknown>) => {
            emit('settle', event);
          },
          'on:war-escalate': (event: CustomEvent<unknown>) => {
            emit('escalate', event);
          },
          'on:war-stagechange': (event: CustomEvent<unknown>) => {
            emit('stagechange', event);
          },
          'on:war-retry': (event: CustomEvent<unknown>) => {
            emit('retry', event);
          },
          'on:war-taskchange': (event: CustomEvent<unknown>) => {
            emit('taskchange', event);
          },
          'on:war-restore': (event: CustomEvent<unknown>) => {
            emit('restore', event);
          },
          'on:war-spinner-message-change': (event: CustomEvent<unknown>) => {
            emit('spinner-message-change', event);
          },
          'on:war-spinner-stall': (event: CustomEvent<unknown>) => {
            emit('spinner-stall', event);
          },
          'on:war-spinner-diagnostics': (event: CustomEvent<unknown>) => {
            emit('spinner-diagnostics', event);
          },
        },
        [
          ...(slots.default?.() ?? []),
          slots['artwork']
            ? h(
                'span',
                { slot: 'artwork', style: 'display: contents' },
                slots['artwork']?.(),
              )
            : null,
          slots['indicator']
            ? h(
                'span',
                { slot: 'indicator', style: 'display: contents' },
                slots['indicator']?.(),
              )
            : null,
          slots['label']
            ? h(
                'span',
                { slot: 'label', style: 'display: contents' },
                slots['label']?.(),
              )
            : null,
        ],
      );
    };
  },
});
