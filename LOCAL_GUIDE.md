# SignuDoc - Complete User & Local Development Guide

## What is SignuDoc?
**SignuDoc** is a free, open-source e-signature platform (alternative to DocuSign). It allows you to:
- Upload any PDF document.
- Add one or multiple signers (with signing order).
- Drag-and-drop signature, initials, date, text, checkbox, and dropdown fields.
- Send documents to signers.
- Sign documents online (draw, type, or upload signature) without requiring signers to create an account.
- Generate tamper-evident cryptographic PAdES-sealed PDFs with detailed audit certificates.
- Verify any document's authenticity on the public `/verify` page.

---

## 1. Local App URL
The application is running live on your computer right now:

👉 **[http://localhost:3000](http://localhost:3000)**

---

## 2. First-Time Setup (Create Admin Account)
1. Open your browser and go to: **[http://localhost:3000/setup](http://localhost:3000/setup)**
2. Enter your details:
   - **Organization Name**: Your company or personal name (e.g. *My Studio*).
   - **Support Email**: Your email (e.g. `admin@example.com`).
   - **Admin Name**: Your name.
   - **Password**: Create a secure password.
3. Click **Complete Setup**. You will be logged in as the Administrator.

---

## 3. How to Use All Core Functions

### A. Upload and Prepare a Document
1. From the dashboard, click **"Upload Document"** (or **"New Document"**).
2. Choose any PDF file from your computer.
3. Enter the document title.
4. **Add Signers**:
   - Enter Signer 1 Name & Email (e.g., *Jane Doe*, `jane@example.com`).
   - (Optional) Add Signer 2, Signer 3, etc. You can reorder their signing sequence.
   - (Optional) Add people who should only receive a final copy.
5. Click **Next** to open the Visual Field Editor.

### B. Place Fields on the Document
- From the left toolbar, drag-and-drop fields onto any page:
  - ✍️ **Signature**: Where the signer signs.
  - 📝 **Initials**: For initials on each page.
  - 📅 **Date**: Auto-fills the date of signing.
  - 👤 **Name**: Auto-fills the signer's name.
  - 🔤 **Text / Number**: Text inputs or numbers.
  - ☑️ **Checkbox / Radio / Dropdown**: Options and selections.
- Click on any placed field to assign it to a specific signer or make it required/optional.

### C. Sending the Document
- Click **"Send Document"**.
- In local development mode, outgoing emails are captured locally inside `.data/outbox/` (as JSON files) so you do not need an external email provider to test.
- You can copy the signing link directly from the document's dashboard card or inspect the captured email to open the signing URL.

### D. Signing the Document (Signer Experience)
1. Open the signing link in an incognito window or browser tab.
2. Agree to the Electronic Record and Signature Disclosure.
3. Click on the fields to fill them out.
4. Click the **Signature** field:
   - **Draw**: Draw signature with mouse or touch screen.
   - **Type**: Type name with customizable script styles.
5. Click **"Finish"** to submit the signed document.

### E. Download Sealed PDF & Audit Trail
1. Once all signers finish, return to your dashboard.
2. Open the completed document.
3. Click **"Download Signed PDF"** — includes the tamper-evident digital seal.
4. Click **"Download Audit Certificate"** — includes full chronological timestamps, IP addresses, consent records, and SHA-256 cryptographic checksums.

### F. Verifying Signed Documents
- Anyone holding a signed PDF can visit **[http://localhost:3000/verify](http://localhost:3000/verify)**.
- Drag and drop the PDF onto the page: SignuDoc checks the cryptographic seal and hash against the audit record to prove it has not been modified.

---

## 4. How to Start and Stop the Project in VS Code

Your project is located at:
`C:\Users\DELL\.gemini\antigravity\scratch\SignuDoc`

Whenever you open the project in VS Code, open the built-in terminal (`Ctrl + \``) and run:

```bash
npm run dev
```

### What `npm run dev` Does:
1. **Starts the Database**: Automatically starts the built-in embedded PostgreSQL server on `127.0.0.1:5432` (data is saved safely in `.data/postgres/`).
2. **Applies Migrations**: Automatically verifies and applies all 20 SQL database tables.
3. **Starts Next.js**: Boots the application at `http://localhost:3000`.

To stop the servers at any time, press `Ctrl + C` in the terminal.

---

## 5. Later: Deploying to Production
When you are ready to deploy to the cloud:
1. Push your repository to **GitHub**.
2. Go to [Vercel](https://vercel.com) and import the repository.
3. Add the free database and storage integrations:
   - **Neon** (Postgres Database)
   - **Vercel Blob** (Encrypted PDF storage)
   - **Resend** (Real transactional email delivery)
4. Click **Deploy**. Vercel will build and launch your live custom e-signature portal!
