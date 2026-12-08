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
  caption?: { image: Uint8Array; label: string },
): Promise<Uint8Array>;

export function addCardPairPage(
  pdf: import('pdf-lib').PDFDocument,
  pair: Uint8Array[],
  caption?: { image: Uint8Array; label: string },
): Promise<void>;

export function cardDesignLabel(index: number, name: string): string;
