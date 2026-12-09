import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A11-F12',
  title: 'Telemetry-free diagnostics',
  expectedBehavior:
    'getDiagnostics returns counts and support flags, no names, nothing sent.',
});
