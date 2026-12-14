import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A08-F20',
  title: 'File drop creates items',
  expected:
    'Dragging files over the view shows an overlay and a drop indicator. Dropping creates one item per accepted file with upload progress; rejected files are listed with reasons. Browse files does the same through a picker.',
  controls: [
    choice('accept', 'acceptFileTypes', 'image/*', ['image/*', '.pdf', 'any']),
    choice('size', 'maxFileSize', '5MB', ['1MB', '5MB', '20MB']),
    choice('upload', 'Simulate upload', 'on', ['on', 'off']),
    choice('position', 'Drop position', 'indicator', ['indicator', 'append']),
  ],
  attributes: () => [['layout', 'grid']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.editing = {
      editableFields: ['name'],
      fileDrop: {
        acceptFileTypes: values.accept === 'any' ? undefined : [values.accept!],
        maxFileSize: Number.parseInt(values.size ?? '5', 10) * 1024 * 1024,
        position: values.position as 'indicator',
        uploadHandler:
          values.upload === 'off'
            ? undefined
            : (_file, progress) =>
                new Promise<void>((resolve) => {
                  let percent = 0;
                  const timer = setInterval(() => {
                    percent += 25;
                    progress(percent);
                    if (percent >= 100) {
                      clearInterval(timer);
                      resolve();
                    }
                  }, 200);
                }),
      },
    };
    element.addEventListener('war-files-drop', (event) =>
      log(`added ${(event as CustomEvent).detail.keys.length} files`),
    );
    element.addEventListener('war-file-drop-rejected', (event) =>
      log(`rejected ${(event as CustomEvent).detail.reason}`),
    );
    element.data = Array.from({ length: 8 }, (_, id) => ({
      id,
      name: `Asset ${id + 1}`,
    }));
  },
});
