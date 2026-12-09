import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A06-F05',
    title: 'File system mode',
    description: 'The trail can show a path in the style of a file system.',
    expectedBehavior:
      'The trail shows the path in the style of the chosen system.',
    controls: [
      {
        name: 'style',
        label: 'Root type',
        type: 'select',
        default: 'posix',
        options: [
          { value: 'posix', label: 'posix' },
          { value: 'windows', label: 'windows' },
          { value: 'url', label: 'url' },
        ],
      },
      {
        name: 'sep',
        label: 'Separator (url style)',
        type: 'text',
        default: '/',
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'mode="filesystem", rootLabel, pathSeparator',
        description: 'The trail can show a path in the style of a file system.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.mode = 'filesystem';
    trail.rootStyle = String(values.style) as 'posix';
    trail.separator = String(values.sep);
    trail.items = [
      { label: 'Users' },
      { label: 'ada' },
      { label: 'Documents' },
    ];
  },
);
