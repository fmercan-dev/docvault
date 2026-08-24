import type * as PDFJS from 'pdfjs-dist';

let pdfjs: typeof PDFJS | null = null;


export type PDFDocumentProxy = PDFJS.PDFDocumentProxy;

export async function getPdfJs() {
	if (pdfjs) {
		return pdfjs;
	}

	if (typeof window === 'undefined') {
		throw new Error('PDF.js can only be loaded in the browser.');
	}

	pdfjs = await import('pdfjs-dist');

	pdfjs.GlobalWorkerOptions.workerSrc = new URL(
		'pdfjs-dist/build/pdf.worker.min.mjs',
		import.meta.url
	).toString();

	return pdfjs;
}