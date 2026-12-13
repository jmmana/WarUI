import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A06-F21',
  title: 'Global content templates and slot defaults',
  description:
    'An app-level provider that registers default templates for the header, footer, loading and empty states, which all drawers inherit. Each instance can still override them. This keeps large apps consistent without repeating slot markup.',
  expected:
    'Both drawers show the provider templates. A per-instance slot overrides the provider for that region only. inheritTemplates=false falls back to the WarUI built-in templates.',
});
