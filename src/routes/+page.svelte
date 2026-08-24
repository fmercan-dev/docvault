<script lang="ts">
	import { browser } from '$app/environment';
	import { getPdfJs, type PDFDocumentProxy } from '$lib/pdf/pdfjs';
  import PDFThumbnail from '$lib/components/PDFThumbnail.svelte';
  import EditorToolbar from '$lib/components/EditorToolbar.svelte';

	let pdfFile = $state<File | null>(null);
	let pdfDocument = $state<PDFDocumentProxy | null>(null);

	let canvas = $state<HTMLCanvasElement | undefined>(undefined);

	let currentPage = $state(1);
	let totalPages = $state(0);
	let isLoading = $state(false);

  let pageNumbers = $derived(
	  Array.from({ length: totalPages }, (_, index) => index + 1)
  );

	async function handleFileSelect(event: Event) {
		const input = event.target as HTMLInputElement;
		const file = input.files?.[0];

		if (!file) return;

		if (file.type !== 'application/pdf') {
			alert('Lütfen bir PDF dosyası seçin.');
			return;
		}

		pdfFile = file;
		currentPage = 1;

		await loadPdf(file);
	}

	async function loadPdf(file: File) {
		if (!browser) return;

		isLoading = true;
		pdfDocument = null;
		totalPages = 0;

		try {
			const pdfjsLib = await getPdfJs();

			const arrayBuffer = await file.arrayBuffer();

			const document = await pdfjsLib.getDocument({
				data: arrayBuffer
			}).promise;

			pdfDocument = document;
			totalPages = document.numPages;

			await renderCurrentPage();
		} catch (error) {
			console.error('PDF yüklenirken hata oluştu:', error);
		} finally {
			isLoading = false;
		}
	}

	async function renderCurrentPage() {
		if (!pdfDocument || !canvas) return;

		const page = await pdfDocument.getPage(currentPage);

		const viewport = page.getViewport({
			scale: 1.5
		});

		const context = canvas.getContext('2d');

		if (!context) return;

		canvas.width = viewport.width;
		canvas.height = viewport.height;

		await page.render({
      canvas: canvas,
			canvasContext: context,
			viewport
		}).promise;
	}

	async function goToPreviousPage() {
		if (currentPage <= 1) return;

		currentPage--;

		await renderCurrentPage();
	}

	async function goToNextPage() {
		if (currentPage >= totalPages) return;

		currentPage++;

		await renderCurrentPage();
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

  <EditorToolbar />

	<input
		type="file"
		accept="application/pdf"
		onchange={handleFileSelect}
	/>

	{#if pdfFile}
		<p>Seçilen dosya: {pdfFile.name}</p>
	{/if}

	{#if isLoading}
		<p>PDF yükleniyor...</p>
	{/if}

	{#if pdfDocument}
	<div>
		<aside>
			{#each pageNumbers as pageNumber}
				<PDFThumbnail
					{pdfDocument}
					{pageNumber}
					onSelect={(page) => {
						currentPage = page;
						renderCurrentPage();
					}}
				/>
			{/each}
		</aside>

		<section>
			<div>
				<button
					type="button"
					onclick={goToPreviousPage}
					disabled={currentPage === 1}
				>
					Önceki
				</button>

				<span>
					Sayfa {currentPage} / {totalPages}
				</span>

				<button
					type="button"
					onclick={goToNextPage}
					disabled={currentPage === totalPages}
				>
					Sonraki
				</button>
			</div>

			<canvas bind:this={canvas}></canvas>
		</section>
	</div>
{/if}

	<canvas bind:this={canvas}></canvas>
</main>