<script lang="ts">
	import type { PDFDocumentProxy } from '$lib/pdf/pdfjs';

	let {
		pdfDocument,
		currentPage
	}: {
		pdfDocument: PDFDocumentProxy;
		currentPage: number;
	} = $props();

	let canvas = $state<HTMLCanvasElement | undefined>(undefined);

	$effect(() => {
		if (!canvas) return;

		renderPage();
	});

	async function renderPage() {
		const page = await pdfDocument.getPage(currentPage);

		const viewport = page.getViewport({
			scale: 1.5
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

<div class="viewer">
	<canvas bind:this={canvas}></canvas>
</div>

<style>
	.viewer {
		display: flex;
		justify-content: center;
		align-items: flex-start;

		padding: 2rem;

		min-height: 500px;

		overflow: auto;
	}

	canvas {
		display: block;

		max-width: 100%;
		height: auto;

		box-shadow: 0 4px 16px rgb(0 0 0 / 10%);
	}
</style>