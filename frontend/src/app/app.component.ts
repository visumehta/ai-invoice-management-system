import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { InvoiceService } from './services/invoice.service';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { debounceTime } from 'rxjs/internal/operators/debounceTime';
import { distinctUntilChanged } from 'rxjs/internal/operators/distinctUntilChanged';
import { DecimalPipe } from '@angular/common';
import { ApiResponse, Invoice } from '../models/invoice.model';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ReactiveFormsModule, DecimalPipe, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {

  _invoiceService = inject(InvoiceService);

  invoices: Invoice[] = [];
  allInvoices: Invoice[] = [];

  selectedInvoice: Invoice | null = null;
  selectedFiles: File[] = [];
  isUploading = false;

  uploadProgress = 0;
  currentFileName = '';

  successfulFiles: string[] = [];
  failedFiles: File[] = [];

  searchControl = new FormControl('');
  marketplaceControl = new FormControl('');
  monthControl = new FormControl('');
  marketplaces: string[] = [];

statusFilter: 'all' | 'verified' | 'review' = 'all';

editingInvoice: any = null;

  ngOnInit() {
    this.loadInvoices();

    this._invoiceService.getMarketplaces().subscribe({
      next: (response: ApiResponse<string[]>) => {
        if (response.success) {
          this.marketplaces = response.data;
        }
      },
      error: (error) => {
        console.error('Failed to load marketplaces:', error);
      }
    });

    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(searchTerm => {
      this.searchInvoices(searchTerm ?? '');
    });

    this.marketplaceControl.valueChanges.subscribe(marketplace => {
      this.filterInvoices(this.searchControl.value ?? '', marketplace ?? '', this.monthControl.value ?? '');
    });

    this.monthControl.valueChanges.subscribe(month => {
      this.filterInvoices(this.searchControl.value ?? '', this.marketplaceControl.value ?? '', month ?? '');
    })
  }

  // calculateDashboard(): void {
  //   this.totalInvoices = this.allInvoices.length;

  //   // this.totalSales = this.allInvoices.reduce((sum, invoice) => sum + Number(invoice.total_amount || 0), 0);
  //   this.totalTax = this.allInvoices.reduce((sum, invoice) => sum + Number(invoice.gst_amount || 0), 0);
  //   this.totalQuantity = this.allInvoices.reduce((sum, invoice) => sum + Number(invoice.quantity || 0), 0);

  //   this.amazonInvoices = 0;
  //   this.amazonSales = 0;

  //   this.flipkartInvoices = 0;
  //   this.flipkartSales = 0;

  //   this.meeshoInvoices = 0;
  //   this.meeshoSales = 0;

  //   this.allInvoices.forEach(invoice => {
  //     const marketplace = invoice.marketplace?.toLowerCase();
  //     const sales = Number(invoice.total_amount || 0);
  //     console.log(invoice)

  //     if (marketplace.includes('amazon')) {
  //       this.amazonInvoices++;
  //       this.amazonSales += sales;
  //     }

  //     if (marketplace.includes('flipkart')) {
  //       this.flipkartInvoices++;
  //       this.flipkartSales += sales;
  //     }

  //     if (marketplace.includes('meesho')) {
  //       this.meeshoInvoices++;
  //       this.meeshoSales += sales;
  //     }
  //   })
  // }

  filterInvoices(searchTerm: string, marketplace: string, month: string): void {
    const term = searchTerm.trim().toLowerCase();

    this.invoices = this.allInvoices.filter(invoice => {
      const customerName = invoice.customer_name?.toLowerCase() ?? '';
      const orderId = String(invoice.order_id ?? '').toLowerCase();
      const invoiceNo = String(invoice.invoice_no ?? '').toLowerCase();
      const invoiceDate = String(invoice.invoice_date ?? '');
      const orderDate = String(invoice.order_date ?? '');
      const sku = String(invoice.sku ?? '').toLowerCase();
      const productName = String(invoice.product_name ?? '').toLowerCase();
      const amount = String(invoice.total_amount ?? '');
      const sellerName = String(invoice.seller_name ?? '').toLowerCase();

      const matchesSearch =
        !term ||
        customerName.includes(term) ||
        orderId.toLowerCase().includes(term) ||
        invoiceNo.includes(term) ||
        invoiceDate.toLowerCase().includes(term) ||
        orderDate.toLowerCase().includes(term) ||
        sku.includes(term) ||
        productName.includes(term) ||
        amount.includes(term) ||
        sellerName.includes(term);

      const matchesMarketplace =
        !marketplace ||
        String(invoice.normalized_marketplace  ?? '').toLowerCase() === marketplace.toLowerCase();

      const selectedDate = invoiceDate || orderDate;
      const matchesMonth =
        !month || selectedDate.startsWith(month);

      return matchesSearch && matchesMarketplace && matchesMonth;
    })
  }

  searchInvoices(searchTerm: string): void {
    this.filterInvoices(searchTerm, this.marketplaceControl.value ?? '', this.monthControl.value ?? '');
  }

  viewInvoice(invoice: any) {
    this.selectedInvoice = invoice;
    console.log('Selected Invoice:', this.selectedInvoice);
  }

  onSelectedFiles(event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target.files && target.files.length > 0) {
      // this.selectedFile = target.files[0];
      this.selectedFiles = Array.from(target.files);
      console.log('Selected Files:', this.selectedFiles);
    }
  }

  uploadBulkInvoices(): void {
    if (this.selectedFiles.length === 0) {
      return;
    }
    console.log('Uploading files:', this.selectedFiles);
    this.isUploading = true;
    this.uploadProgress = 0;

    this.successfulFiles = [];
    this.failedFiles = [];

    this.uploadNextFile(0);
  }

  uploadNextFile(index: number): void {

    // All files completed
    if (index >= this.selectedFiles.length) {


      this.isUploading = false;

      this.loadInvoices();
      this.selectedFiles = [];

      console.log('All invoices processed successfully');

      return;
    }

    const file = this.selectedFiles[index];
    this.currentFileName = file.name;
    this.uploadProgress = Math.round(
      (index / this.selectedFiles.length) * 100
    );

    console.log(
      `Uploading ${index + 1}/${this.selectedFiles.length}:`,
      file.name
    );

    this._invoiceService.uploadInvoice(file).subscribe({

      next: (response: any) => {

        console.log(
          'Upload response:',
          file.name,
          response
        );

        if (response.success) {

          this.successfulFiles.push(file.name);

          this.uploadProgress = Math.round(
            ((index + 1) / this.selectedFiles.length) * 100
          );

          this.loadInvoices();  // Refresh the list of invoices after a successful upload

          // Upload next file
          this.uploadNextFile(index + 1);

        } else {

          this.failedFiles.push(file);
          // Stop on API error
          console.error(
            'Upload failed:',
            file.name,
            response.message
          );

          this.isUploading = false;
        }
      },

      error: (error) => {

        this.failedFiles.push(file);

        console.error(
          'Upload failed:',
          file.name,
          error
        );

        // Stop loading immediately
        this.isUploading = false;
      }

    });
  }

  retryFailedInvoices(): void {
    if (this.failedFiles.length === 0) {
      return;
    }

    this.selectedFiles = [...this.failedFiles];

    this.failedFiles = [];
    this.successfulFiles = [];

    this.uploadProgress = 0;
    this.isUploading = true;

    this.uploadNextFile(0);
  }

  loadInvoices(): void {
    this._invoiceService.getInvoices().subscribe({
      next: (response: ApiResponse<Invoice[]>) => {
        if (response.success) {
          this.allInvoices = response.data;  // Store all invoices for filtering

          this.filterInvoices(
            this.searchControl.value ?? '',
            this.marketplaceControl.value ?? '',
            this.monthControl.value ?? ''
          )
        }
      },
      error: (error) => {
        console.error('Failed to load invoices:', error);
      }
    })
  }

  // Class properties ma add karo:
aiQuestionControl = new FormControl('');
aiAnswer = '';
isAskingAi = false;

// Class methods ma add karo:
askInvoiceAi(): void {
  const question = (this.aiQuestionControl.value ?? '').trim();
  if (!question) {
    return;
  }

  this.isAskingAi = true;
  this.aiAnswer = '';

  this._invoiceService.askAi(question).subscribe({
    next: (res) => {
      console.log('AI response:', res);
      this.aiAnswer = res.success
        ? (res.answer ?? 'No answer received.')
        : (res.message ?? 'Unable to get response.');
      this.isAskingAi = false;
    },
    error: (err) => {
      console.error('AI error:', err);
      this.aiAnswer = 'Error connecting to AI assistant.';
      this.isAskingAi = false;
    }
  });
}

needsReview(inv: any): boolean {
  const isTaxMismatch = inv.is_tax_valid === false ||
    inv.is_tax_valid === 0 ||
    inv.is_tax_valid === '0';
     const conf = inv.extraction_confidence;
  const lowConfidence =
     conf !== null && conf !== undefined && conf !== '' && (
      typeof conf === 'string' && isNaN(Number(conf))
        ? conf.toLowerCase() !== 'high'
        : Number(conf) < 0.85
    );
  const hasNote = !!(inv.review_note && String(inv.review_note).trim().length > 0);

  return isTaxMismatch || lowConfidence || hasNote;
}

// Filtered list for your HTML table
get filteredInvoices(): any[] {
  if (this.statusFilter === 'review') {
    return this.invoices.filter(inv => this.needsReview(inv));
  }
  if (this.statusFilter === 'verified') {
    return this.invoices.filter(inv => !this.needsReview(inv));
  }
  return this.invoices;
}

// Counts for the buttons
get reviewCount(): number {
  return this.invoices.filter(inv => this.needsReview(inv)).length;
}

get verifiedCount(): number {
  return this.invoices.length - this.reviewCount;
}

openEdit(inv: any) {
  // Copy object so table doesn't change before saving
  this.editingInvoice = { ...inv };
}

closeEdit() {
  this.editingInvoice = null;
}

saveEdit() {
  if (!this.editingInvoice) return;

  const payload = {
    id: this.editingInvoice.id,
    taxable_value: Number(this.editingInvoice.taxable_value) || 0,
    gst_amount: Number(this.editingInvoice.gst_amount) || 0,
    total_amount: Number(this.editingInvoice.total_amount) || 0,
    is_tax_valid: 1, // Mark verified after manual review
    review_note: ''  // Clear review note once fixed
  };

  this._invoiceService.updateInvoice(payload).subscribe({
    next: (res) => {
      if (res.success) {
        // Update both arrays immediately
        const allIdx = this.allInvoices.findIndex(i => i.id === payload.id);
        if (allIdx !== -1) {
          this.allInvoices[allIdx] = { ...this.allInvoices[allIdx], ...payload };
        }
        const idx = this.invoices.findIndex(i => i.id === payload.id);
        if (idx !== -1) {
          this.invoices[idx] = { ...this.invoices[idx], ...payload };
        }
        this.editingInvoice = null;
      } else {
        alert('Update failed: ' + res.message);
      }
    },
    error: (err) => {
      console.error(err);
      alert('Server error while updating invoice.');
    }
  });
}

get totalSales(): number {
  return this.invoices.reduce((sum, inv) => sum + (Number(inv.total_amount) || 0), 0);
}

get totalGst(): number {
  return this.invoices.reduce((sum, inv) => sum + (Number(inv.gst_amount) || 0), 0);
}

get totalTaxable(): number {
  return this.invoices.reduce((sum, inv) => sum + (Number(inv.taxable_value) || 0), 0);
}

// Marketplace breakdown (Amazon, Flipkart, Meesho, etc.)
get marketplaceSummary(): { name: string; count: number; sales: number }[] {
  const map: Record<string, { name: string; count: number; sales: number }> = {};

  for (const inv of this.allInvoices) {
    const name = (inv.normalized_marketplace || inv.marketplace || 'Other').trim();
    if (!map[name]) {
      map[name] = { name, count: 0, sales: 0 };
    }
    map[name].count += 1;
    map[name].sales += Number(inv.total_amount) || 0;
  }

  return Object.values(map).sort((a, b) => b.sales - a.sales);
}

exportToCsv(): void {
  const rows = this.filteredInvoices;
  if (rows.length === 0) {
    alert('No invoices to export.');
    return;
  }

  const headers = [
    'ID',
    'Marketplace',
    'Invoice No',
    'Order ID',
    'Invoice Date',
    'Customer Name',
    'SKU',
    'Product Name',
    'HSN',
    'Quantity',
    'Taxable Value',
    'GST Rate',
    'GST Amount',
    'Total Amount',
    'Status'
  ];

  const escapeCsv = (value: any): string => {
    const str = String(value ?? '');
    // Handle commas, quotes, or newlines safely
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvLines = [
    headers.join(','),
    ...rows.map(inv => [
      inv.id,
      inv.normalized_marketplace || inv.marketplace,
      inv.invoice_no,
      inv.order_id,
      inv.invoice_date,
      inv.customer_name,
      inv.sku,
      inv.product_name,
      inv.hsn,
      inv.quantity,
      inv.taxable_value,
      inv.gst_rate,
      inv.gst_amount,
      inv.total_amount,
      this.needsReview(inv) ? 'Needs Review' : 'Verified'
    ].map(escapeCsv).join(','))
  ];

  const csvContent = '\uFEFF' + csvLines.join('\n'); // UTF-8 BOM for proper Excel display
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `invoices_${today}.csv`;
  link.click();

  URL.revokeObjectURL(url);
}

selectMarketplacePill(name: string): void {
  const current = this.marketplaceControl.value ?? '';
  // Toggle: jo already selected hoy to reset (''), nahi to select karo
  const nextValue = current.toLowerCase() === name.toLowerCase() ? '' : name;
  this.marketplaceControl.setValue(nextValue);

  // (Bonus: aa this.marketplaceControl.setValue(...) call karta j tamaru existing valueChanges subscription automatically filterInvoices() run kari dese!)
}


}
