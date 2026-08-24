<script lang="ts">
	import type { PDFDocumentProxy } from '$lib/pdf/pdfjs';
	import PDFThumbnail from '$lib/components/PDFThumbnail.svelte';

	let {
		pdfDocument,
		totalPages,
		currentPage,
		onSelectPage
	}: {
		pdfDocument: PDFDocumentProxy;
		totalPages: number;
		currentPage: number;
		onSelectPage: (pageNumber: number) => void;
	} = $props();

	let pageNumbers = $derived(
		Array.from({ length: totalPages }, (_, index) => index + 1)
	);
</script>

<aside class="sidebar">
	<div class="sidebar-header">
		<span>Pages</span>
		<span>{totalPages}</span>
	</div>

	<div class="thumbnail-list">
		{#each pageNumbers as pageNumber}
			<div
				class:active={pageNumber === currentPage}
				class="thumbnail-wrapper"
			>
				<PDFThumbnail
					{pdfDocument}
					{pageNumber}
					onSelect={onSelectPage}
				/>
			</div>
		{/each}
	</div>
</aside>

<style>
	.sidebar {
		display: flex;
		flex-direction: column;

		width: 220px;
		min-width: 220px;

		height: 100%;

		border-right: 1px solid #e5e7eb;
		background: #f9fafb;
	}

	.sidebar-header {
		display: flex;
		align-items: center;
		justify-content: space-between;

		padding: 1rem;

		border-bottom: 1px solid #e5e7eb;

		font-size: 0.875rem;
		font-weight: 600;
	}

	.thumbnail-list {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;

		padding: 1rem;

		overflow-y: auto;
	}

	.thumbnail-wrapper {
		padding: 0.25rem;

		border: 2px solid transparent;
		border-radius: 6px;
	}

	.thumbnail-wrapper.active {
		border-color: #111827;
	}

	.thumbnail-wrapper :global(button) {
		width: 100%;
	}

	.thumbnail-wrapper :global(canvas) {
		max-width: 100%;
		height: auto;
	}

	.thumbnail-wrapper :global(span) {
		display: block;

		margin-top: 0.25rem;

		font-size: 0.75rem;
	}
</style>