import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { ApiResponse, Invoice } from '../../models/invoice.model';

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {
  private mockInvoices: Invoice[] = [
    {
      id: 1,
      marketplace: 'amazon.in',
      normalized_marketplace: 'Amazon',
      invoice_no: 'IN-169',
      order_id: '406-4049158-5335561',
      invoice_date: '2026-12-10',
      order_date: '2026-12-08',
      customer_name: 'Raksha Patel',
      customer_address: 'Ahmedabad, Gujarat',
      seller_name: 'Sober Jewellery',
      sku: 'B0H7XBNGNJ',
      product_name: 'Minimalist Gold Plated Hoop Earrings',
      hsn: '7117',
      quantity: 1,
      taxable_value: 152.43,
      gst_rate: 3,
      gst_amount: 4.57,
      total_amount: 157.00,
      extraction_confidence: 'High',
      is_tax_valid: 1,
      review_note: ''
    },
    {
      id: 2,
      marketplace: 'Flipkart',
      normalized_marketplace: 'Flipkart',
      invoice_no: 'FK-8821',
      order_id: 'OD32984120045',
      invoice_date: '2026-12-14',
      order_date: '2026-12-12',
      customer_name: 'Neha Sharma',
      customer_address: 'Mumbai, Maharashtra',
      seller_name: 'Sober Jewellery',
      sku: 'SJ-PEARL-04',
      product_name: 'Floral Pearl Hand Harness',
      hsn: '7117',
      quantity: 2,
      taxable_value: 580.00,
      gst_rate: 3,
      gst_amount: 17.40,
      total_amount: 597.40,
      extraction_confidence: 'High',
      is_tax_valid: 1,
      review_note: ''
    },
    {
      id: 3,
      marketplace: 'Meesho',
      normalized_marketplace: 'Meesho',
      invoice_no: 'MS-4410',
      order_id: '9981234561',
      invoice_date: '2026-11-28',
      order_date: '2026-11-25',
      customer_name: 'Priya Desai',
      customer_address: 'Surat, Gujarat',
      seller_name: 'Sober Jewellery',
      sku: 'SJ-RING-12',
      product_name: 'Adjustable Anti-Tarnish Ring',
      hsn: '7117',
      quantity: 1,
      taxable_value: 200.00,
      gst_rate: 3,
      gst_amount: 6.00,
      total_amount: 215.00, // Intentional mismatch for Needs Review demo
      extraction_confidence: 'Medium',
      is_tax_valid: 0,
      review_note: 'Tax math mismatch: 200 + 6 != 215. Please verify shipping/discount.'
    },
    {
      id: 4,
      marketplace: 'amazon.in',
      normalized_marketplace: 'Amazon',
      invoice_no: 'IN-204',
      order_id: '406-9981122-3344551',
      invoice_date: '2026-11-19',
      order_date: '2026-11-17',
      customer_name: 'Kiran Joshi',
      customer_address: 'Rajkot, Gujarat',
      seller_name: 'Sober Jewellery',
      sku: 'SJ-PEND-09',
      product_name: 'Waterproof Pendant Chain',
      hsn: '7117',
      quantity: 1,
      taxable_value: 340.00,
      gst_rate: 3,
      gst_amount: 10.20,
      total_amount: 350.20,
      extraction_confidence: 'High',
      is_tax_valid: 1,
      review_note: ''
    }
  ] as Invoice[];

  getInvoices(): Observable<ApiResponse<Invoice[]>> {
    return of({ success: true, data: [...this.mockInvoices] }).pipe(delay(200));
  }

  getMarketplaces(): Observable<ApiResponse<string[]>> {
    return of({ success: true, data: ['Amazon', 'Flipkart', 'Meesho'] }).pipe(delay(100));
  }

  uploadInvoice(file: File): Observable<any> {
    const newId = this.mockInvoices.length + 1;
    const sampleInvoice: any = {
      id: newId,
      marketplace: 'amazon.in',
      normalized_marketplace: 'Amazon',
      invoice_no: `DEMO-${100 + newId}`,
      order_id: `406-DEMO-${Math.floor(100000 + Math.random() * 900000)}`,
      invoice_date: new Date().toISOString().slice(0, 10),
      customer_name: 'Demo Customer',
      sku: 'DEMO-SKU-01',
      product_name: `Parsed from ${file.name}`,
      hsn: '7117',
      quantity: 1,
      taxable_value: 250.00,
      gst_rate: 3,
      gst_amount: 7.50,
      total_amount: 257.50,
      extraction_confidence: 'High',
      is_tax_valid: 1,
      review_note: ''
    };
    this.mockInvoices.unshift(sampleInvoice);
    return of({ success: true, message: 'Demo mode: sample invoice added.' }).pipe(delay(800));
  }

  updateInvoice(payload: any): Observable<any> {
    const idx = this.mockInvoices.findIndex(i => i.id === payload.id);
    if (idx !== -1) {
      this.mockInvoices[idx] = { ...this.mockInvoices[idx], ...payload };
    }
    return of({ success: true }).pipe(delay(300));
  }

  askAi(question: string): Observable<any> {
    const q = question.toLowerCase();
    const totalSales = this.mockInvoices.reduce((s, i) => s + Number(i.total_amount || 0), 0);
    const totalGst = this.mockInvoices.reduce((s, i) => s + Number(i.gst_amount || 0), 0);
    const amazonSales = this.mockInvoices
      .filter(i => (i.normalized_marketplace || '').toLowerCase() === 'amazon')
      .reduce((s, i) => s + Number(i.total_amount || 0), 0);

    let answer = `Total Invoices: ${this.mockInvoices.length}\nTotal Sales: ₹${totalSales.toFixed(2)}\nTotal GST: ₹${totalGst.toFixed(2)}\n\n(Interactive Demo Mode: live Gemini RAG runs on the PHP backend.)`;

    if (q.includes('amazon')) {
      answer = `Amazon Sales: ₹${amazonSales.toFixed(2)} across ${this.mockInvoices.filter(i => (i.normalized_marketplace || '').toLowerCase() === 'amazon').length} invoices.\n\n(Interactive Demo Mode)`;
    }

    return of({ success: true, answer }).pipe(delay(600));
  }
}
