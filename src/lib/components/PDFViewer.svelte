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

		const devicePixelRatio = Math.min(window.devicePixelRatio || 1, 2);

		const renderScale = Math.max(scale, 1) * devicePixelRatio;

		const renderViewport = page.getViewport ({
			scale: renderScale,
			rotation: pageRotation
		});

		const context = canvas?.getContext('2d');

		if (!context || !canvas) return;

		canvas.width = viewport.width;
		canvas.height = viewport.height;

		canvas.style.width = '${viewport.width}px';
		canvas.style.height = '${viewport.height}px';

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
	<div class="canvas-container">
		<canvas bind:this={canvas}></canvas>
	</div>
</div>

<style>
	.viewer {
		display: flex;
		align-items: flex-start; 

		width: 100%;
		height: 100%;

		min-width: 0;
		min-height: 0;

		padding: 2rem;
		box-sizing: border-box;

		overflow: auto;
		overscroll-behavior: contain;
	}

	.canvas-container {
		display: flex;
		justify-content: center;

		min-width: max-content;
		min-height: max-content;

		margin: 0 auto;
	}

	canvas {
		display: block;

		max-width: none;
		max-height: none;

		background: white;
		box-shadow: 0 4px 16px rgb(0 0 0 / 10%);
	}
</style>