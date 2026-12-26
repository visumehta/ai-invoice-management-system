https://ai-invoice-management-system.netlify.app/
<img width="1920" height="1097" alt="dashboard" src="https://github.com/user-attachments/assets/4edfa1e6-22dc-4ab6-a0e0-061cc7cc6937" />

# AI Invoice Management System

An AI-powered invoice management application that extracts invoice information from PDF files and organizes invoice records for easy searching and filtering.

## Features

- **Bulk PDF Upload & Extraction:** Upload multiple marketplace PDF invoices with real-time progress tracking and retry handling for failed files.
- **Human-in-the-Loop Review Workflow:** Automatically flags entries based on tax math validation (`is_tax_valid`), extraction confidence, and review notes, with `All`, `Verified`, and `Needs Review` filters.
- **Inline Edit & Verify:** Edit taxable value, GST amount, total amount, and review notes via a modal and mark invoices as verified directly in MySQL.
- **AI Query Assistant (RAG):** Ask natural-language questions about sales, orders, and GST using Google Gemini API with optimized SQL column selection.
- **Live KPI Summary & Marketplace Filtering:** Auto-updated cards for Total Sales, Taxable Value, Total GST, and Total Invoices, plus clickable marketplace pills synced with dropdown, month, and search filters.
- **CSV Export:** One-click, Excel-compatible (UTF-8 BOM) export of currently filtered invoice records for accounting and GST filing.


## Tech Stack

- **Frontend:** Angular, TypeScript, HTML, SCSS
- **Backend:** Core PHP
- **Database:** MySQL
- **AI Integration:** Google Gemini API
- **Local Development:** WAMP Server

## Project Structure

```text
AI-invoice-management-system/
├── backend/
│   ├── api/
│   └── config/
├── frontend/
│   ├── src/
│   ├── angular.json
│   └── package.json
└── .gitignore
```

## Getting Started

### Prerequisites

- WAMP Server
- PHP with cURL enabled
- MySQL
- Node.js and npm
- Angular CLI

### 1. Clone the Repository

```bash
git clone https://github.com/visumehta/ai-invoice-management-system.git
```

### 2. Configure the Backend

- Place the project inside your WAMP `www` directory.
- Create a MySQL database named `ai_invoice_db`.
- Configure the database connection in `backend/config/database.php`.
- Create a `.env` file in the project root and add your Gemini API key:

```text
GEMINI_API_KEY=your_actual_api_key
```

Never commit your actual API key or other secrets to GitHub.

### 3. Run the Frontend

Open a terminal in the `frontend` directory and run:

```bash
npm install
ng serve
```

Open `http://localhost:4200` in your browser.

## Security Notes

- Keep API keys and credentials private.
- The `.env` file is excluded from Git tracking.
- Configure database credentials appropriately for your environment.

## Author

**Vaishali Mehta**

GitHub: [visumehta](https://github.com/visumehta)


