<script>
  let isOpen = $state(false)
</script>

<button id="open" onclick={() => (isOpen = true)}>Open</button>

{#if isOpen}
  <p data-tour="panel">Panel</p>
{/if}
