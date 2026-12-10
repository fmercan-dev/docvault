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

  let fileInput = $state<HTMLInputElement | undefined>(undefined);
  let isDragging = $state(false);
  let isValidFile = $state(true);

  let zoom = $state(1);
	let rotation = $state(0);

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

			currentPage = 1;
			zoom = 1;
			rotation = 0;

		} catch (error) {
			console.error('PDF yüklenirken hata oluştu:', error);
		} finally {
			isLoading = false;
		}
	}

  function handleDragOver(event: DragEvent) {
  	event.preventDefault();

  	isDragging = true;

  	const items = event.dataTransfer?.items;
	    if (items && items.length > 0) {
	    	isValidFile = items[0].type === 'application/pdf';
	    }
  }

  function handleDragLeave(event: DragEvent) {
    event.preventDefault();
    isDragging = false;
  }

  async function handleDrop(event: DragEvent) {
    event.preventDefault();

  	isDragging = false;

    const file = event.dataTransfer?.files[0];

  	if (!file) return;

	  if (file.type !== 'application/pdf') {
	    console.warn('Only PDF files are supported.');
		  return;
    }

	  await loadPdf(file);
  }



	async function goToPreviousPage() {
	  if (currentPage <= 1) return;

		currentPage--;

  }

  async function goToNextPage() {
	  if (currentPage >= totalPages) return;

		currentPage++;

  }

  const zoomLevels = [
  	0.1, 0.25, 0.33, 0.5, 0.67, 0.75, 0.8, 0.9,
  	1,
  	1.1, 1.25, 1.5, 1.75, 2,
  	2.5, 3, 4, 5, 6, 8
  ];
  function zoomIn() {
	const nextZoom = zoomLevels.find((level) => level > zoom);

	if (nextZoom !== undefined) {
		zoom = nextZoom;
	}
}

function zoomOut() {
	const previousZoom = [...zoomLevels]
		.reverse()
		.find((level) => level < zoom);

	if (previousZoom !== undefined) {
		zoom = previousZoom;
	}
}

function rotateClockwise() {
	rotation = (rotation + 90) % 360;
}

function rotateCounterClockwise() {
    rotation = (rotation + 270) % 360;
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
	<EditorToolbar 
    onOpen={() => fileInput?.click()}
  	onZoomIn={zoomIn}
  	onZoomOut={zoomOut}
		onRotateClockwise={rotateClockwise}
		onCounterClockwise={rotateCounterClockwise}
		
	  {zoom}
  />

  <input
	bind:this={fileInput}
	type="file"
	accept="application/pdf"
	hidden
	onchange={handleFileSelect}
  />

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

		  <div class="viewer-container">
				<PDFViewer
					{pdfDocument}
					{currentPage}
          {zoom}
					{rotation}
				/>
		  </div>
	  {:else}
		  <div
	      class:dragging={isDragging}
      	role="region"
	      aria-label="PDF drop zone"
	      class:valid={isDragging && isValidFile}
	      class:invalid={isDragging && !isValidFile}
      	class="empty-state"
      	ondragover={handleDragOver}
      	ondragleave={handleDragLeave}
      	ondrop={handleDrop}
      >
	      <div class="empty-icon">
		      ◇
      	</div>

      	<h1>Open a PDF</h1>

      	<p>
      		Drag & drop your PDF here
    		<br />
      		to get started.
	      </p>

	      <span class="privacy-note">
		      Your PDF stays on your device.
	      </span>
      </div>
	  {/if}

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

		width: 100%;
		min-width: 0;
		min-height: 0;

		overflow: hidden;

	}

	.viewer-container {
		flex: 1;
		min-width: 0;
		min-height: 0;

		overflow: hidden;
	}

  .empty-state {
	display: flex;
	flex: 1;

	flex-direction: column;
	align-items: center;
	justify-content: center;

	padding: 2rem;

	text-align: center;
}

.empty-icon {
	display: flex;
	align-items: center;
	justify-content: center;

	width: 64px;
	height: 64px;

	margin-bottom: 1.5rem;

	border: 1px solid #d1d5db;
	border-radius: 12px;

	background: #f9fafb;

	font-size: 2rem;
}

.empty-state h1 {
	margin: 0;

	font-size: 1.5rem;
	font-weight: 600;
}

.empty-state p {
	margin: 0.5rem 0 1.5rem;

	color: #6b7280;
}

.empty-state {
	border: 2px dashed transparent;
	transition: border-color 0.15s ease;
}

.empty-state.valid {
	border-color: #22c55e; /* yeşil */
}

.empty-state.invalid {
	border-color: #ef4444; /* kırmızı */
}

</style>