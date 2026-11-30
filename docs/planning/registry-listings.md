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

**GitHub connection:** Configure the pending Trusted Publisher with project `warui`, owner `jmmana`, repository `warui`, workflow `publish-pypi.yml`, and environment `pypi`. Before merging or dispatching the workflow, create the `pypi` GitHub environment, restrict deployments to `main`, and require release approval where supported. The workflow expects a root `pyproject.toml` with distribution name `warui`; update the path in the same change if package architecture puts it elsewhere. After G6 approval, set the repository Actions variable `WARUI_PYPI_RELEASE_ENABLED` to `true` and dispatch from `main`. With the variable unset, the workflow skips the build and publish jobs. TestPyPI has a separate account and publisher configuration.

## First release checks

- Confirm package IDs, maintainers, and the workflow and environment names before configuring publisher access.
- Validate package metadata and install the released artifacts in clean environments. Record the workflow run and registry URLs in #175.
- Review how each listing renders and check that its release contents match the README and package description.


## Name reservation

| Registry | Proposed identifier | Reservation status |
|---|---|---|
| npm | `@warlockcode/warui` | Check availability of the `warlockcode` organization after the temporary account hold. The organization controls its scope. The individual package listing appears on first publish. |
| NuGet.org | `WarUI` | Requested `WarUI.*` on 2026-11-30 and asked whether the exact ID can be protected alongside it. Response pending. |
| PyPI | `warui` | Check the normalized name in PyPI when configuring the pending publisher. The first publication claims the name. |

Public searches did not establish availability for any of these identifiers. Validate each in the relevant registry before relying on it.

### NuGet.org prefix request sent on 2026-11-30

**To:** account@nuget.org  
**Subject:** Package ID prefix reservation request for WarUI.*

Hello NuGet team,

I maintain WarUI, an Apache-2.0 open-source UI component project by WarlockCode. I would like to request the `WarUI.*` package ID prefix for the NuGet.org owner `jmmana`. The main package is planned as `WarUI`. Please confirm whether the exact ID can be protected alongside the dotted prefix and how to request that protection.

Source and project roadmap: https://github.com/jmmana/warui  
NuGet.org owner profile: https://www.nuget.org/profiles/jmmana

The project is currently preparing its first release. Please let me know whether the prefix can be considered at this stage and what ownership evidence or additional information you need.

Thanks,  
Juan Manuel Castillo Pinto

See [NuGet.org's prefix reservation criteria](https://learn.microsoft.com/en-us/nuget/nuget-org/id-prefix-reservation).
