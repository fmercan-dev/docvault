<script lang="ts">
	import type { PDFDocumentProxy } from '$lib/pdf/pdfjs';

	let {
		pdfDocument,
		currentPage,
		zoom,
		rotation
	}: {
		pdfDocument: PDFDocumentProxy;
		currentPage: number;
		zoom: number;
		rotation: number;
	} = $props();

	let canvas = $state<HTMLCanvasElement | undefined>(undefined);	

	$effect(() => {
	if (!canvas) return;

	const pageNumber = currentPage;
	const currentZoom = zoom;
	const pageRotation = rotation;

	renderPage(pageNumber, currentZoom, pageRotation);
	});

	async function renderPage(pageNumber: number, scale: number, pageRotation: number) {
		const page = await pdfDocument.getPage(pageNumber);

		const viewport = page.getViewport({
			scale,
			rotation :pageRotation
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

		$effect(() => {
			if (!canvas) return;

			const pageNumber = currentPage;
			const currentZoom = zoom;
			const currentRotation = rotation;

			renderPage(
				pageNumber,
				currentZoom,
				currentRotation
			);
		});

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