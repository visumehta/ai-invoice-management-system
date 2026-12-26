import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ApiResponse, Invoice } from '../../models/invoice.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {
    private apiUrl =
    'http://localhost/AI-invoice-system/backend/api';
    private pdfTestUrl = 'http://localhost/AI-invoice-system/backend/api/pdf-test.php';
    private marketplaceUrl = 'http://localhost/AI-invoice-system/backend/api/marketplaces.php';

  constructor(private http: HttpClient) { }
  getInvoices(): Observable<ApiResponse<Invoice[]>> {
    return this.http.get<ApiResponse<Invoice[]>>(`${this.apiUrl}/invoices.php`);
  }

  uploadInvoice(file: File): Observable<ApiResponse<Invoice>> {
    const formData = new FormData();
    formData.append('invoice_pdf', file);
    return this.http.post<ApiResponse<Invoice>>(this.pdfTestUrl, formData);
  }

getMarketplaces(): Observable<ApiResponse<string[]>> {
  return this.http.get<ApiResponse<string[]>>(this.marketplaceUrl);
}

askAi(question: string): Observable<{ success: boolean; answer?: string; message?: string }> {
  return this.http.post<{ success: boolean; answer?: string; message?: string }>(
    `${this.apiUrl}/ask_ai.php`,
    { question }
  );
}

updateInvoice(data: {
  id: number;
  taxable_value: number;
  gst_amount: number;
  total_amount: number;
  is_tax_valid: number;
  review_note: string;
}): Observable<{ success: boolean; message: string }> {
  return this.http.post<{ success: boolean; message: string }>(
    `${this.apiUrl}/update_invoice.php`,
    data
  );
}



}
