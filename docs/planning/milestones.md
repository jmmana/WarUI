# GitHub milestones

The connector cannot create milestones directly. An authorized maintainer can run `bash scripts/create-milestones.sh` to preview, then `bash scripts/create-milestones.sh --apply` to create ten actual milestones via authenticated GitHub CLI. No due dates have been assumed. Script is not executed against GitHub yet. After creation, associate issues with milestones based on approved scope; do not treat milestones as architecture approval. Track #28.
