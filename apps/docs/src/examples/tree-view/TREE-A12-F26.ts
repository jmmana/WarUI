import {
  createChoice,
  createEditExample,
} from '../../lib/tree-view-edit-example.js';

export default createEditExample({
  featureId: 'TREE-A12-F26',
  title: 'Announcements',
  description: 'What screen readers hear while renaming.',
  expectedBehavior:
    'Start, commit, cancel and errors are announced; off silences the tree.',
  script: "tree.announcements = { commit: '{oldValue} is now {newValue}' };",
  controls: [
    createChoice('speech', 'Announcements', ['default', 'custom', 'off']),
  ],
  properties: (values) => ({
    editRules: { required: true },
    announcements:
      values.speech === 'custom'
        ? { commit: '{oldValue} is now {newValue}' }
        : (values.speech as 'default' | 'off'),
  }),
});
