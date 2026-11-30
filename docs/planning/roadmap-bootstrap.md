# Roadmap bootstrap

Open [Actions](https://github.com/jmmana/warui/actions), select **WarUI — Bootstrap roadmap**, click **Run workflow**, select main, and choose mode and scope.

1. Preview / milestones: inspect proposed creation and assignments.
2. Apply / milestones: creates M00–M12 and assigns already mapped issues.
3. Preview / full: inspect proposed component reconciliation.
4. Apply / full: reconciles 137 component epics and five workstreams each; preserves existing specs and delivery issues, adds stable markers, labels and native sub-issue links when permitted.

This workflow is manual only, restricted to main, uses the repository's short-lived GitHub token and requests only contents read/issues write. It does not need a personal access token. Assignments from the previous roadmap titles are migrated to the new family milestones. Other conflicting assignments and parents are preserved and reported. Old milestones are not deleted or closed automatically; review them after migration. Rerun after a partial failure; stable markers prevent duplicate creations. GitHub rate limits may interrupt a large run. Do not run competing imports.

The canonical plan is docs/planning/milestone-plan.json. Existing noncanonical components remain untouched pending review. This creates planning work, not product code; no architecture gate is approved. Component-specific requirements must be refined from the master blueprint; generated tracks are planning shells, not completed specifications. GitHub Projects and About are not configured by this workflow. The workflow must be executed and results verified before claiming milestones exist.

Local equivalent: gh auth login; python3 scripts/bootstrap-roadmap.py --milestones-only; append --apply when approved.
