export type ExtractionConfidence = 'High' | 'Medium' | 'Low';

export interface Invoice {
  id: number;
  marketplace: string;
  normalized_marketplace?: string | null;
  invoice_no: string;
  invoice_date?: string | null;
  order_id: string;
  order_date?: string | null;
  seller_name?: string | null;
  customer_name: string;
  customer_address?: string | null;
  sku: string;
  product_name?: string | null;
  hsn?: string | null;
  quantity: number;
  gst_rate?: number | null;
  gst_amount: number;
  total_amount: number;
  taxable_value: number;

  // Step 1: AI Quality & Tax Verification Fields
  is_tax_valid?: boolean | number | null | string;
  extraction_confidence?: ExtractionConfidence;
  review_note?: string | null;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}