<script lang="ts">
	import { browser } from '$app/environment';
	import { getPdfJs } from '$lib/pdf/pdfjs';

	let pdfFile: File | null = null;
	let canvas: HTMLCanvasElement;

	async function handleFileSelect(event: Event) {
		const input = event.target as HTMLInputElement;
		const file = input.files?.[0];

		if (!file) return;

		if (file.type !== 'application/pdf') {
			alert('Lütfen bir PDF dosyası seçin.');
			return;
		}

		pdfFile = file;

		await renderPdf(file);
	}

	async function renderPdf(file: File) {
		if (!browser || !canvas) return;

		const arrayBuffer = await file.arrayBuffer();

		const pdfjsLib = await getPdfJs();

    const pdf = await pdfjsLib.getDocument({
	    data: arrayBuffer
    }).promise;

		const page = await pdf.getPage(1);

		const viewport = page.getViewport({
			scale: 1.5
		});

		const context = canvas.getContext('2d');

		if (!context) return;

		canvas.width = viewport.width;
		canvas.height = viewport.height;

		await page.render({
			canvasContext: context,
			viewport
		}).promise;
	}
</script>

<svelte:head>
	<title>PDF Editor</title>
	<meta
		name="description"
		content="Privacy-first open-source PDF editor"
	/>
</svelte:head>

<main>
	<h1>PDF Editor</h1>

	<input
		type="file"
		accept="application/pdf"
		onchange={handleFileSelect}
	/>

	{#if pdfFile}
		<p>Seçilen dosya: {pdfFile.name}</p>
	{/if}

	<canvas bind:this={canvas}></canvas>
</main>