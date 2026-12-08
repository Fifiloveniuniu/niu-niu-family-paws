export function pairFileNames(language: string, extension: string): string[];
export function printPng(bytes: Uint8Array): Uint8Array;
export function zipCardPair(
  pair: (Uint8Array | string)[],
  language: string,
  extension: string,
): Promise<Uint8Array>;
export function pdfCardPair(
  pair: Uint8Array[],
  title: string,
  language: string,
): Promise<Uint8Array>;

export function addCardPairPage(
  pdf: import('pdf-lib').PDFDocument,
  pair: Uint8Array[],
): Promise<void>;
