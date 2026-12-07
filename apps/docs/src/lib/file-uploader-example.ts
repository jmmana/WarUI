import type { WarFileUploader } from '@warlockcode/warui';
import type { Example, Framework } from './examples.js';

interface Spec {
  featureId: string;
  title: string;
  expectedBehavior: string;
  props?: Partial<
    Pick<WarFileUploader, 'accept' | 'multiple' | 'disabled' | 'hint' | 'items'>
  >;
}

const react = `<WarFileUploader
  label="Attachments"
  multiple
  items={items}
  onFilesAdd={(e) => upload(e.detail.files)}
/>`;

export function fileUploaderExample(spec: Spec): Example {
  const html = '<war-file-uploader label="Attachments"></war-file-uploader>';
  const sources: Record<Framework, string> = {
    html,
    react,
    angular:
      '<war-file-uploader-angular label="Attachments"></war-file-uploader-angular>',
    vue: '<WarFileUploader label="Attachments" />',
    blazor: '<WarFileUploader Label="Attachments" />',
  };
  return {
    featureId: spec.featureId,
    title: spec.title,
    description: spec.expectedBehavior,
    expectedBehavior: spec.expectedBehavior,
    status: 'experimental',
    element: 'war-file-uploader',
    api: [
      {
        kind: 'Property',
        name: 'items',
        type: 'WarFileUploaderItem[]',
        description: 'Rows with status, progress and error.',
      },
    ],
    controls: [],
    sources,
    async render(target) {
      await import('@warlockcode/warui');
      const el = target.ownerDocument.createElement(
        'war-file-uploader',
      ) as WarFileUploader;
      Object.assign(el, { label: 'Attachments', ...spec.props });
      target.append(el);
    },
  };
}
