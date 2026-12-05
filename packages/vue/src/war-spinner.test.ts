import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref, Teleport } from 'vue';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import '@warlockcode/warui/components/spinner/war-spinner';
import { defineWarSpinner } from '@warlockcode/warui';
import { WarSpinner } from './war-spinner.js';
import { WarUIConfigProvider, provideWarUI } from './war-ui-config.js';

beforeAll(() => {
  defineWarSpinner('vue-scoped-spinner');
});

afterEach(() => {
  document.body.replaceChildren();
});

describe('SPIN-A08-F06 Vue <WarSpinner>', () => {
  test('syncs reactive refs, renders #label and #indicator slots, forwards $attrs, and emits @cancel', async () => {
    const spinning = ref(true);
    const value = ref(40);
    const onCancel = vi.fn();

    const Host = defineComponent({
      setup: () => () =>
        h(
          WarSpinner,
          {
            spinning: spinning.value,
            determinate: true,
            value: value.value,
            cancelable: true,
            'data-testid': 'vue-spin',
            'aria-describedby': 'hint-1',
            onCancel,
          },
          {
            label: () => h('span', 'Vue Loading Label'),
            indicator: () => h('svg', { viewBox: '0 0 12 12' }),
          },
        ),
    });

    const wrapper = mount(Host, { attachTo: document.body });
    try {
      const el = wrapper.get('war-spinner').element as HTMLElement & {
        spinning: boolean;
        value: number;
        updateComplete: Promise<unknown>;
      };
      await nextTick();
      await el.updateComplete;

      expect(el.getAttribute('data-testid')).toBe('vue-spin');
      expect(el.getAttribute('aria-describedby')).toBe('hint-1');
      expect(el.spinning).toBe(true);
      expect(el.value).toBe(40);
      expect(wrapper.get('[slot="label"]').text()).toBe('Vue Loading Label');
      expect(wrapper.find('[slot="indicator"] svg').exists()).toBe(true);

      value.value = 85;
      await nextTick();
      await el.updateComplete;
      expect(el.value).toBe(85);

      const cancelBtn = el.shadowRoot?.querySelector(
        '[part~="cancel"]',
      ) as HTMLButtonElement | null;
      cancelBtn?.click();
      expect(onCancel).toHaveBeenCalledTimes(1);
    } finally {
      wrapper.unmount();
    }
  });

  test('supports <Teleport> and cleans up fullscreen inert state on unmount', async () => {
    const teleportTarget = document.createElement('div');
    document.body.append(teleportTarget);
    const sibling = document.createElement('button');
    sibling.textContent = 'Outside';
    document.body.append(sibling);

    const Host = defineComponent({
      setup: () => () =>
        h(
          Teleport,
          { to: teleportTarget },
          [
            h(WarSpinner, {
              mode: 'fullscreen',
              loading: true,
              blockInteraction: true,
            }),
          ],
        ),
    });

    const wrapper = mount(Host, { attachTo: document.body });
    await nextTick();
    const el = teleportTarget.querySelector('war-spinner') as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    expect(el).not.toBeNull();
    await el.updateComplete;
    expect(sibling.hasAttribute('inert')).toBe(true);

    wrapper.unmount();
    expect(sibling.hasAttribute('inert')).toBe(false);
  });
});

describe('SPIN-A08-F10 & F11 Vue WarUIConfigProvider & provideWarUI', () => {
  test('routes tagPrefix and merges nested provider defaults', async () => {
    const Host = defineComponent({
      setup: () => () =>
        h(
          WarUIConfigProvider,
          { size: 'lg', variant: 'success', tagPrefix: 'vue-scoped' },
          {
            default: () =>
              h(WarSpinner, { 'data-testid': 'scoped' }),
          },
        ),
    });

    const wrapper = mount(Host, { attachTo: document.body });
    try {
      await nextTick();
      const el = wrapper.get('[data-testid="scoped"]').element as HTMLElement & {
        size: string;
        variant: string;
        updateComplete: Promise<unknown>;
      };
      expect(el.tagName.toLowerCase()).toBe('vue-scoped-spinner');
      await el.updateComplete;
      expect(el.size).toBe('lg');
      expect(el.variant).toBe('success');
    } finally {
      wrapper.unmount();
    }
  });

  test('provideWarUI installs app-level config defaults', async () => {
    const Host = defineComponent({
      setup: () => () => h(WarSpinner, { 'data-testid': 'app-scoped' }),
    });

    const wrapper = mount(Host, {
      attachTo: document.body,
      global: {
        plugins: [
          {
            install(app) {
              provideWarUI(app, { tagPrefix: 'vue-scoped' });
            },
          },
        ],
      },
    });
    try {
      await nextTick();
      const el = wrapper.get('[data-testid="app-scoped"]').element;
      expect(el.tagName.toLowerCase()).toBe('vue-scoped-spinner');
    } finally {
      wrapper.unmount();
    }
  });
});
