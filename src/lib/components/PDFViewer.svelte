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

	let zoom = $state(1);
	let rotation = $state(0);

	$effect(() => {
		if (!canvas) return;

		renderPage();
	});

	async function renderPage() {
		const page = await pdfDocument.getPage(currentPage);

		const viewport = page.getViewport({
			scale: zoom,
			rotation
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

		width: 100%;
		height: 100%;

		padding: 2rem;
		box-sizing: border-box;

		overflow: auto;
	}

	canvas {
		display: block;

		max-width: none;
		height: auto;

		background: white;
		box-shadow: 0 4px 16px rgb(0 0 0 / 10%);
	}
</style>