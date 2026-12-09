import {
  backToTopFrameworkExample,
  frameworkControl,
} from '../../lib/back-to-top-framework-example.js';

export default backToTopFrameworkExample({
  featureId: 'BACK-A08-F12',
  title: 'Testing utilities per framework',
  description:
    'Test the public accessible behavior using role queries, event listeners, and the framework testing environment.',
  apiName: 'getByRole / fireEvent / warTestUtils',
  controls: [
    frameworkControl('query', 'Test query', 'accessible role', [
      'accessible role',
      'public event',
    ]),
  ],
  attributes() {
    return [['label', 'Back to top']];
  },
  sources: {
    html: "const element = document.querySelector('war-back-to-top');\nexpect(element).toHaveAttribute('aria-label', 'Back to top');",
    react:
      "render(<WarBackToTop label=\"Back to top\" />);\nexpect(screen.getByRole('button', { name: 'Back to top' })).toBeVisible();",
    angular:
      "const button = fixture.debugElement.query(By.css('war-back-to-top-angular'));\nexpect(button).toBeTruthy();",
    vue: "const wrapper = mount(WarBackToTop, { props: { label: 'Back to top' } });\nexpect(wrapper.get('button').attributes('aria-label')).toBe('Back to top');",
    blazor:
      'cut.Find(\'war-back-to-top\').MarkupMatches("<button aria-label=\\"Back to top\\"></button>");',
  },
  run(values) {
    return `query: ${String(values['query'])}`;
  },
});
