<script lang="ts">
	import { browser } from '$app/environment';
	import { getPdfJs, type PDFDocumentProxy } from '$lib/pdf/pdfjs';
  import EditorToolbar from '$lib/components/EditorToolbar.svelte';
  import PDFViewer from '$lib/components/PDFViewer.svelte';
  import PageSidebar from '$lib/components/PageSidebar.svelte';

	let pdfFile = $state<File | null>(null);
	let pdfDocument = $state<PDFDocumentProxy | null>(null);

	let currentPage = $state(1);
	let totalPages = $state(0);
	let isLoading = $state(false);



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
		} catch (error) {
			console.error('PDF yüklenirken hata oluştu:', error);
		} finally {
			isLoading = false;
		}
	}



	async function goToPreviousPage() {
		if (currentPage <= 1) return;

		currentPage--;

	}

	async function goToNextPage() {
		if (currentPage >= totalPages) return;

		currentPage++;

	}
</script>

<svelte:head>
	<title>PDF Editor</title>

	<meta
		name="description"
		content="Privacy-first open-source PDF editor"
	/>
</svelte:head>

<main class="app">
	<EditorToolbar />

	<div class="editor">
		{#if pdfDocument}
			<PageSidebar
				{pdfDocument}
				{totalPages}
				{currentPage}
				onSelectPage={(page) => {
					currentPage = page;
				}}
			/>
		{/if}

		<div class="viewer-container">
			{#if pdfDocument}
				<PDFViewer
					{pdfDocument}
					{currentPage}
				/>
			{/if}
		</div>
	</div>
</main>

<style>
	:global(html),
	:global(body) {
		margin: 0;
		height: 100%;
	}

	:global(body) {
		font-family:
			Inter,
			ui-sans-serif,
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			"Segoe UI",
			sans-serif;
	}

	:global(button),
	:global(input) {
		font: inherit;
	}

	.app {
		display: flex;
		flex-direction: column;

		height: 100vh;
		overflow: hidden;
	}

	.editor {
		display: flex;
		flex: 1;

		min-height: 0;
	}

	.viewer-container {
		flex: 1;
		min-width: 0;
		min-height: 0;

		overflow: hidden;
	}
</style>