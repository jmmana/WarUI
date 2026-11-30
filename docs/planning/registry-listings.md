# WarUI registry listing drafts

Tracked in [#175](https://github.com/jmmana/warui/issues/175). These drafts describe the roadmap. At release, list the components and framework versions actually shipped in each package and link to the full catalog separately.

## Shared project details

| Field | Value |
|---|---|
| Project | WarUI |
| Publisher display name | WarlockCode |
| License | Apache-2.0 |
| Source and issue tracker | https://github.com/jmmana/warui and https://github.com/jmmana/warui/issues |
| Documentation site | https://ui.warlockcode.com (planned; verify live pages before adding links to package manifests) |
| Roadmap | https://github.com/jmmana/warui/blob/main/docs/planning/component-catalog.md |

**Project overview**

WarUI is an open-source component suite by WarlockCode for accessible, data-intensive web applications. Its roadmap covers React, Angular, Blazor, and JavaScript/TypeScript. WarGrid is the flagship planned component, with sorting, filtering, grouping, editing, and virtualization on the roadmap.

The catalog contains 137 planned components across 12 families: data and grids, buttons and triggers, form inputs, selection and pickers, date and time, navigation, layouts and surfaces, overlays and dialogs, feedback and indicators, charts and data visualization, enterprise productivity, and media and documents. See the [component catalog](https://github.com/jmmana/warui/blob/main/docs/planning/component-catalog.md) for the full list.

## npm

**Draft short description:** Open-source UI components for data-intensive web applications, developed by WarlockCode.

For each published JavaScript/TypeScript, React, or Angular package, use `package.json` for the description, license, repository, homepage, bugs URL, and keywords. The package README should state its framework, included components, compatibility, and an example verified against the release. Use keywords such as `warui`, `ui-components`, and the supported framework.

**GitHub connection:** Confirm the owning npm scope and package names, then configure package-level Trusted Publishing for the approved GitHub Actions workflow when supported for that package. A dry run can validate tarball contents before a release. Registry writes remain paused until the account hold ends.

## NuGet.org

**Draft short description:** WarUI components for building accessible, data-intensive Blazor applications.

Use .NET project package metadata for the description, Apache-2.0 license expression, project URL, repository URL, tags, and packaged README. Suggested tags are `warui`, `blazor`, and `ui-components`. Document Blazor hosting models and .NET versions once verified.

**GitHub connection:** Confirm the owner, approved package IDs, and workflow filename. Add a Trusted Publishing policy scoped to those IDs and the approved workflow. Keep credentials and policies for Microsoft's test gallery separate from production. Record whether the test exercised OIDC or a test API key.

## PyPI

**Draft project overview lead:** WarUI is WarlockCode's open-source UI component initiative for data-intensive web applications. The Python distribution is planned.

Once its scope is approved, replace that lead with a short description of the actual Python deliverable. Add the approved distribution name, description, license, README, and project URLs to `pyproject.toml`. Document Python version support and a tested usage example. Mention UI components in the linked roadmap and describe the Python package's own capabilities in its listing.

**GitHub connection:** Once the distribution name and workflow filename are agreed, configure the pending Trusted Publisher for `jmmana/warui` under the intended account. TestPyPI has a separate account and publisher configuration.

## First release checks

- Confirm package IDs, maintainers, and the workflow and environment names before configuring publisher access.
- Validate package metadata and install the released artifacts in clean environments. Record the workflow run and registry URLs in #175.
- Review how each listing renders and check that its release contents match the README and package description.
