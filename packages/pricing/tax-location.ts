export type TaxLocationInput = { zip: string } | { latitude: number; longitude: number };
export type TaxLocationResult = {
  status: 'matched' | 'ambiguous' | 'unsupported' | 'unavailable';
  percent: number | null;
  jurisdiction?: string;
  zip?: string;
  approximate: boolean;
  source: string;
};
