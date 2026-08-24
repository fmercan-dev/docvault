<script lang="ts">
	import type { PDFDocumentProxy } from '$lib/pdf/pdfjs';

	let {
		pdfDocument,
		pageNumber,
		onSelect
	}: {
		pdfDocument: PDFDocumentProxy;
		pageNumber: number;
		onSelect: (pageNumber: number) => void;
	} = $props();

	let canvas = $state<HTMLCanvasElement | undefined>(undefined);

	$effect(() => {
		if (!canvas) return;

		renderThumbnail();
	});

	async function renderThumbnail() {
		const page = await pdfDocument.getPage(pageNumber);

		const viewport = page.getViewport({
			scale: 0.25
		});

		const context = canvas?.getContext('2d');

		if (!context || !canvas) return;

		canvas.width = viewport.width;
		canvas.height = viewport.height;

		await page.render({
      canvas: canvas,
			canvasContext: context,
			viewport
		}).promise;
	}
</script>

<button
	type="button"
	onclick={() => onSelect(pageNumber)}
>
	<canvas bind:this={canvas}></canvas>

	<span>Sayfa {pageNumber}</span>
</button>