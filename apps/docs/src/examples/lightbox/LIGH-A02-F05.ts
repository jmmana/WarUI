import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A02-F05',
  'Documents and PDFs',
  'Document pages show one at a time; PDF files use the browser viewer.',
  {
    setup: ({ s }) => {
      s.items = [
        {
          title: 'Report',
          pages: [
            'Page one. Summary of the quarter.',
            'Page two. Detailed figures.',
            'Page three. Next steps.',
          ],
        },
        {
          title: 'PDF',
          src: URL.createObjectURL(
            new Blob(
              [
                '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 200]/Contents 4 0 R/Resources<</Font<</F 5 0 R>>>>>>endobj 4 0 obj<</Length 44>>stream\nBT /F 18 Tf 40 100 Td (A real PDF) Tj ET\nendstream endobj 5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>',
              ],
              { type: 'application/pdf' },
            ),
          ),
          type: 'document',
        },
      ];
    },
    code: "s.items = [{ title: 'Report', pages: ['Page one. Summary of the quarter.', 'Page two. Detailed figures.', 'Page three. Next steps.'] }, { title: 'PDF', src: URL.createObjectURL(new Blob(['%PDF-1.4\\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 200]/Contents 4 0 R/Resources<</Font<</F 5 0 R>>>>>>endobj 4 0 obj<</Length 44>>stream\\nBT /F 18 Tf 40 100 Td (A real PDF) Tj ET\\nendstream endobj 5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\\ntrailer<</Root 1 0 R>>'], { type: 'application/pdf' })), type: 'document' }];",
  },
);
