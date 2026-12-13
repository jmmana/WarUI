import { createApp, defineComponent, h } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import { createToaster, resetWarToast } from '@warlockcode/warui';
import { WarToastPlugin, useToast } from './war-toast.js';

describe('TOAS-A10-F05 Vue adapter', () => {
  afterEach(() => resetWarToast());
  it('installs the plugin, $toast and useToast', () => {
    let shown = '';
    const Child = defineComponent({
      setup() {
        shown = useToast().show('From composable', { duration: 0 }).id;
        return () => h('div');
      },
    });
    const app = createApp(Child);
    app.use(WarToastPlugin, { toasterId: 'vue-a' });
    app.mount(document.createElement('div'));
    const global = app.config.globalProperties['$toast'] as {
      show: (m: string) => unknown;
    };
    global.show('From $toast');
    expect(shown).toBeTruthy();
    expect(createToaster({ id: 'vue-a' }).getAll()).toHaveLength(2);
  });
});
