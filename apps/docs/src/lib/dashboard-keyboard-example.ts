import {
  createDashboardKeyboard,
  type DashboardKeyboard,
  type DashboardKeyboardOptions,
} from '@warlockcode/warui/components/dashboard-layout/dashboard-keyboard';
import {
  liveDashboard,
  type LiveContext,
  type LiveSpec,
} from './dashboard-live.js';

export type KeyboardLive = LiveContext & { keys: DashboardKeyboard };

export interface KeyboardSpec extends Omit<LiveSpec, 'setup'> {
  options?: (ctx: LiveContext) => DashboardKeyboardOptions;
  isEditing?: boolean;
  setup?: (ctx: KeyboardLive) => unknown;
}

/** A live dashboard with the keyboard rules on it. */
export function liveKeyboard(
  featureId: string,
  title: string,
  description: string,
  spec: KeyboardSpec,
) {
  return liveDashboard(featureId, title, description, {
    ...spec,
    code: `const keys = createDashboardKeyboard(el, ${spec.code});`,
    async setup(ctx) {
      await ctx.s.updateComplete;
      if (spec.isEditing) ctx.s.editable = true;
      const keys = createDashboardKeyboard(ctx.s, spec.options?.(ctx) ?? {});
      await spec.setup?.({ ...ctx, keys });
    },
  });
}
