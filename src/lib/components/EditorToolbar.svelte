<script lang="ts">
	let {
		onOpen,
		onZoomIn,
		onZoomOut,
		onRotateClockwise,
		onCounterClockwise,
		zoom
	}: {
		onOpen: () => void;
		onZoomIn: () => void;
		onZoomOut: () => void;
		onRotateClockwise: () => void;
		onCounterClockwise: () => void;
		zoom: number;
	} = $props();
</script>

<header class="toolbar">
	<div class="toolbar-left">
		<div class="brand">
			<span class="brand-icon">◆</span>
			<span>PDF Editor</span>
		</div>
	</div>

	<div class="toolbar-center">
		<button type="button" title="Open PDF" onclick={onOpen}>
			Open
		</button>

		<div class="toolbar-group">
			<button type="button" title="Zoom out" onclick={onZoomOut}>
				−
			</button>

			<span class="zoom-value"> {Math.round(zoom * 100)}% </span>

			<button type="button" title="Zoom in" onclick={onZoomIn}>
				+
			</button>
		</div>

		<button type="button" title="Rotate page" onclick={onRotateClockwise} oncontextmenu={(e) => { e.preventDefault(); onCounterClockwise(); }}>
			↻
		</button>

		<button type="button" title="More tools">
			⋯
		</button>
	</div>

	<div class="toolbar-right">
		<button type="button" class="export-button">
			Export
		</button>
	</div>
</header>

<style>
	.toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;

		height: 64px;
		padding: 0 1.25rem;

		border-bottom: 1px solid #e5e7eb;
		background: #ffffff;
	}

	.toolbar-left,
	.toolbar-center,
	.toolbar-right {
		display: flex;
		align-items: center;
	}

	.toolbar-left {
		flex: 1;
	}

	.toolbar-center {
		gap: 0.5rem;
	}

	.toolbar-right {
		flex: 1;
		justify-content: flex-end;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 0.6rem;

		font-weight: 600;
	}

	.brand-icon {
		font-size: 1rem;
	}

	button {
		display: inline-flex;
		align-items: center;
		justify-content: center;

		height: 36px;
		padding: 0 0.75rem;

		border: 1px solid #d1d5db;
		border-radius: 6px;

		background: #ffffff;
		color: #111827;

		font: inherit;
		cursor: pointer;
	}

	button:hover {
		background: #f3f4f6;
	}

	.toolbar-group {
		display: flex;
		align-items: center;

		border: 1px solid #d1d5db;
		border-radius: 6px;
		overflow: hidden;
	}

	.toolbar-group button {
		border: 0;
		border-radius: 0;
	}

	.zoom-value {
		min-width: 52px;
		text-align: center;
		font-size: 0.875rem;
	}

	.export-button {
		border-color: #111827;
		background: #111827;
		color: #ffffff;
		font-weight: 500;
	}

	.export-button:hover {
		background: #374151;
	}
</style>