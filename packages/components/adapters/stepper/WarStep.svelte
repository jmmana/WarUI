<script lang="ts">
  import type { Snippet } from 'svelte';
  let { id, label, children }: { id: string; label: string; children?: Snippet } = $props();
</script>
<section data-id={id} data-label={label}>{@render children?.()}</section>
