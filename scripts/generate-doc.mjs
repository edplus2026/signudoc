import fs from "node:fs";
import path from "node:path";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
  ShadingType,
} from "docx";

const PRIMARY_COLOR = "0F172A"; // Slate 900
const ACCENT_COLOR = "2563EB";  // Blue 600
const MUTED_COLOR = "475569";   // Slate 600
const BORDER_COLOR = "CBD5E1";  // Slate 300
const BG_HEADER = "F1F5F9";     // Slate 100
const BG_ZEBRA = "F8FAFC";      // Slate 50

function createHeading1(text) {
  return new Paragraph({
    text: text,
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 400, after: 150 },
  });
}

function createHeading2(text) {
  return new Paragraph({
    text: text,
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 300, after: 120 },
  });
}

function createHeading3(text) {
  return new Paragraph({
    text: text,
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 200, after: 80 },
  });
}

function createPara(text, options = {}) {
  return new Paragraph({
    spacing: { after: 120, line: 280 },
    children: [
      new TextRun({
        text,
        size: 22, // 11pt
        font: "Calibri",
        color: options.color || "1E293B",
        bold: options.bold || false,
        italics: options.italics || false,
      }),
    ],
  });
}

function createBullet(text, boldPrefix = "") {
  const children = [];
  if (boldPrefix) {
    children.push(
      new TextRun({
        text: boldPrefix,
        bold: true,
        size: 22,
        font: "Calibri",
        color: "0F172A",
      })
    );
  }
  children.push(
    new TextRun({
      text: text,
      size: 22,
      font: "Calibri",
      color: "334155",
    })
  );
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 80, line: 260 },
    children,
  });
}

function createCallout(title, body) {
  const table = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.NONE },
      bottom: { style: BorderStyle.NONE },
      right: { style: BorderStyle.NONE },
      left: { style: BorderStyle.SINGLE, size: 24, color: ACCENT_COLOR },
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { fill: "F0F7FF", type: ShadingType.CLEAR },
            margins: { top: 140, bottom: 140, left: 180, right: 180 },
            children: [
              new Paragraph({
                spacing: { after: 60 },
                children: [
                  new TextRun({
                    text: `💡 ${title}`,
                    bold: true,
                    size: 22,
                    font: "Calibri",
                    color: ACCENT_COLOR,
                  }),
                ],
              }),
              new Paragraph({
                spacing: { after: 0 },
                children: [
                  new TextRun({
                    text: body,
                    size: 20,
                    font: "Calibri",
                    color: "334155",
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
  return table;
}

function createTable(headers, rows) {
  const tableRows = [
    new TableRow({
      tableHeader: true,
      children: headers.map(
        (h) =>
          new TableCell({
            shading: { fill: BG_HEADER, type: ShadingType.CLEAR },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
              bottom: { style: BorderStyle.SINGLE, size: 12, color: BORDER_COLOR },
              left: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
              right: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
            },
            margins: { top: 120, bottom: 120, left: 140, right: 140 },
            children: [
              new Paragraph({
                alignment: AlignmentType.LEFT,
                children: [
                  new TextRun({
                    text: h,
                    bold: true,
                    size: 20,
                    font: "Calibri",
                    color: PRIMARY_COLOR,
                  }),
                ],
              }),
            ],
          })
      ),
    }),
  ];

  rows.forEach((row, rowIndex) => {
    tableRows.push(
      new TableRow({
        children: row.map(
          (cell) =>
            new TableCell({
              shading: {
                fill: rowIndex % 2 === 1 ? BG_ZEBRA : "FFFFFF",
                type: ShadingType.CLEAR,
              },
              borders: {
                top: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
                bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
                left: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
                right: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
              },
              margins: { top: 100, bottom: 100, left: 140, right: 140 },
              children: [
                new Paragraph({
                  spacing: { after: 0 },
                  children: [
                    new TextRun({
                      text: cell,
                      size: 20,
                      font: "Calibri",
                      color: "334155",
                    }),
                  ],
                }),
              ],
            })
        ),
      })
    );
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: tableRows,
  });
}

async function buildDoc() {
  const doc = new Document({
    creator: "SignuDoc Engineering",
    title: "SignuDoc - Project Documentation and Workflow Guide",
    description: "Comprehensive Technical and Operational Workflow Documentation for SignuDoc e-Signature Platform",
    sections: [
      {
        properties: {},
        children: [
          // TITLE SECTION
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 300, after: 100 },
            children: [
              new TextRun({
                text: "SIGNUDOC",
                bold: true,
                size: 56, // 28pt
                font: "Calibri",
                color: PRIMARY_COLOR,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: "Open-Source, Self-Hosted Electronic Signature Platform",
                bold: true,
                size: 28,
                font: "Calibri",
                color: ACCENT_COLOR,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
            children: [
              new TextRun({
                text: "Full Project Documentation, Architecture Breakdown & End-to-End Workflow Manual",
                italics: true,
                size: 22,
                font: "Calibri",
                color: MUTED_COLOR,
              }),
            ],
          }),

          createCallout(
            "Project Summary",
            "SignuDoc is a modern, enterprise-grade e-signature web platform engineered as an open-source alternative to DocuSign. It delivers document preparation, visual drag-and-drop field assignment, sequential signing workflows, cryptographic PAdES PDF sealing, tamper-evident hash-chained audit trails, and independent document verification."
          ),
          new Paragraph({ spacing: { after: 200 } }),

          // SECTION 1
          createHeading1("1. Project Overview & Core Value Proposition"),
          createPara(
            "Commercial e-signature services like DocuSign and Adobe Sign impose steep per-user licensing fees ($30 to $45 per user per month) while severely restricting monthly envelope quotas. SignuDoc replaces this model with a self-hosted, MIT-licensed platform that runs at $0/month on free-tier cloud infrastructure or completely offline in private environments."
          ),
          createBullet("SignuDoc has zero seat limitations. Fifty team members cost the exact same as one.", "No Per-Seat Fees: "),
          createBullet("All signed PDFs, cryptographic keys, and database entries remain in your private custody.", "Complete Data Ownership: "),
          createBullet("Every finalized agreement is cryptographically sealed (PAdES format) and comes with a hash-chained audit certificate.", "Tamper-Evident Evidence: "),
          createBullet("Signers can review and sign agreements on desktop, tablet, or mobile without registering an account.", "Zero-Friction Signing: "),
          new Paragraph({ spacing: { after: 160 } }),

          createHeading2("SignuDoc vs. DocuSign Feature Comparison"),
          createTable(
            ["Feature / Capability", "SignuDoc", "DocuSign eSignature"],
            [
              ["License Model", "Open Source (MIT)", "Proprietary / Closed Source"],
              ["Cost for 15-person Team", "$0 - $20 / month", "$5,400 - $8,100 / year"],
              ["Data Storage Location", "Your private database / blob store", "DocuSign Multi-Tenant Cloud"],
              ["Sign Without Account", "Yes (via secure token)", "Yes"],
              ["Sequential Signing Order", "Yes (up to 10 signers)", "Yes"],
              ["Field Types", "Signature, Initials, Date, Text, Checkbox, Dropdown", "Signature, Initials, Date, Text, Checkbox, Dropdown"],
              ["Cryptographic PDF Sealing", "PAdES digital signature seal with RFC 3161 timestamps", "Proprietary digital signature"],
              ["Audit Trail", "Hash-chained chronological event log", "Certificate of Completion"],
              ["Public Verification Portal", "Built-in (/verify)", "External verification tool"],
              ["Self-Hosting & Local Run", "Supported (Node.js + Postgres)", "Not Supported"]
            ]
          ),
          new Paragraph({ spacing: { after: 240 } }),

          // SECTION 2
          createHeading1("2. Technical Stack & System Architecture"),
          createPara(
            "The architecture is designed for high performance, zero operational maintenance, and instant portability across local, on-premise, and cloud hosting environments."
          ),
          createBullet("Next.js 16 (App Router with Turbopack bundler) + React 19.", "Frontend Framework: "),
          createBullet("TailwindCSS v4 with Radix UI accessible primitives and Lucide Icons.", "Styling & UI Components: "),
          createBullet("TypeScript 5 (full strict typing, Zod schema validation).", "Language & Typing: "),
          createBullet("Node.js 24 runtime with Native Fetch and ES Modules.", "Backend Runtime: "),
          createBullet("PostgreSQL (version 16/17) using connection pooling (`pg`) and advisory locks for zero-conflict migrations.", "Database: "),
          createBullet("Better-Auth for secure credential storage, session management, and role-based permissions.", "Authentication: "),
          createBullet("pdf-lib, @signpdf/signpdf, @signpdf/signer-p12, and harfbuzzjs for CJK/Cyrillic font rendering.", "PDF & Crypto Engine: "),
          createBullet("Local Disk / Vercel Blob (PDF documents) and Capture Driver / Resend API (Emails).", "Storage & Mail Adapters: "),
          new Paragraph({ spacing: { after: 240 } }),

          // SECTION 3
          createHeading1("3. Comprehensive System Workflow"),
          createPara(
            "The lifecycle of a document in SignuDoc flows through five distinct operational phases, ensuring security, legal enforceability, and user ease."
          ),

          createHeading2("Phase 1: Installation & Tenant Initialization"),
          createBullet("The application detects whether an administrative account exists via `isFreshInstall()`.", "Fresh Install Detection: "),
          createBullet("When opening `/setup`, the primary tenant sets up Organization Name, Support Email, and Master Admin credentials.", "First-Run Setup: "),
          createBullet("The admin configures corporate logo, brand colors, custom terms of service, and retention policies.", "Branding Customization: "),
          new Paragraph({ spacing: { after: 120 } }),

          createHeading2("Phase 2: Document Preparation & Field Mapping"),
          createBullet("Sender uploads an original PDF agreement. The server computes a SHA-256 fingerprint (`source_pdf_hash`) immediately.", "1. Upload & Hashing: "),
          createBullet("Sender specifies up to 10 signers, assigning sequential signing orders (Signer 1 signs first, then Signer 2, etc.). Copy-only recipients can also be designated.", "2. Recipient Definition: "),
          createBullet("An interactive HTML5 canvas allows drag-and-drop placement of fields (Signature, Initials, Date, Text, Checkboxes, Dropdowns) tied to specific signers.", "3. Visual Field Editor: "),
          createBullet("Fields can be toggled Required or Optional, with custom font scaling and alignment rules.", "4. Validation Rules: "),
          new Paragraph({ spacing: { after: 120 } }),

          createHeading2("Phase 3: Dispatch & Signing Experience"),
          createBullet("SignuDoc generates cryptographic single-use signing tokens and notifies Signer 1 via email.", "1. Dispatch & Tokenization: "),
          createBullet("Signer clicks the link and is presented with a legal Electronic Record and Signature Disclosure agreement.", "2. Legal Consent: "),
          createBullet("The signer navigates the document with auto-scroll guides. Signatures can be drawn with mouse/touch or typed using stylized vector fonts.", "3. Interactive Execution: "),
          createBullet("Once Signer 1 finishes, Signer 2 is automatically notified. Earlier signatures are locked and viewable by subsequent signers.", "4. Sequential Turn Handoff: "),
          new Paragraph({ spacing: { after: 120 } }),

          createHeading2("Phase 4: Cryptographic Sealing & Evidence Assembly"),
          createBullet("When the final signer completes their turn, the server flattens all entered text and signatures onto the PDF canvas.", "1. Document Flattening: "),
          createBullet("A PAdES (PDF Advanced Electronic Signatures) digital seal is applied using PKCS#12 certificates and optional RFC 3161 timestamps.", "2. Digital PAdES Sealing: "),
          createBullet("A formal Audit Certificate is generated containing the full chronological event log, signer IP addresses, user agents, and SHA-256 hashes.", "3. Audit Certificate: "),
          createBullet("Every audit event contains `previous_hash` and `current_hash` (blockchain-style hash chaining), making database tampering mathematically impossible to hide.", "4. Hash Chaining: "),
          createBullet("The completed sealed PDF and certificate are automatically delivered to all signers and copy recipients.", "5. Distribution: "),
          new Paragraph({ spacing: { after: 120 } }),

          createHeading2("Phase 5: Public Document Verification"),
          createPara(
            "Anyone holding a copy of a signed PDF can navigate to `/verify` on the website. The PDF is processed locally inside the browser using client-side SHA-256 hashing. The fingerprint is validated against the registry without ever uploading the confidential file over the network."
          ),
          new Paragraph({ spacing: { after: 240 } }),

          // SECTION 4
          createHeading1("4. Database Architecture & Schema"),
          createPara(
            "SignuDoc maintains relational integrity across several primary entities in PostgreSQL:"
          ),
          createTable(
            ["Table Name", "Primary Purpose", "Key Attributes"],
            [
              ["user", "Stores registered account holders and admins", "id, name, email, emailVerified, createdAt"],
              ["session", "User authentication session records", "id, token, userId, ipAddress, userAgent, expiresAt"],
              ["envelopes", "Main document container and state machine", "id, title, status, source_pdf_hash, signed_pdf_key, evidence_key"],
              ["envelope_pages", "Dimensions and page count of uploaded PDFs", "id, envelope_id, page_number, width_pt, height_pt"],
              ["signers", "Signer identity, order, and status", "id, envelope_id, name, email, sign_order, status, signing_token_hash"],
              ["fields", "Placed fields on the document pages", "id, envelope_id, signer_id, type, page_number, x, y, width, height, value"],
              ["audit_events", "Immutable hash-chained log of all actions", "id, envelope_id, event_type, signer_id, ip_address, hash, previous_hash"],
              ["settings", "Organization branding and config key-values", "key, value, updated_at"]
            ]
          ),
          new Paragraph({ spacing: { after: 240 } }),

          // SECTION 5
          createHeading1("5. Local Development & Operational Guide"),
          createPara(
            "The repository has been configured with a zero-friction, embedded database so developers can run and review the entire application locally on Windows without installing Docker or external database servers."
          ),
          createBullet("Contains database connection strings, application URL, and capture drivers.", "`.env` Configuration: "),
          createBullet("Embedded PostgreSQL running on 127.0.0.1:5432 with persistent storage in `.data/postgres/`.", "Local Embedded Database: "),
          createBullet("Runs `scripts/dev.mjs`, which starts both the database daemon and Next.js in a single unified process.", "`npm run dev`: "),
          createBullet("Emails sent in local mode are saved to `.data/outbox/` as JSON files for instant inspection.", "Email Simulation: "),
          new Paragraph({ spacing: { after: 120 } }),

          createCallout(
            "How to Launch in VS Code",
            "1. Open the project folder in VS Code: C:\\Users\\DELL\\.gemini\\antigravity\\scratch\\SignuDoc\n2. Open the terminal (Ctrl + `)\n3. Run: npm run dev\n4. Open your browser at: http://localhost:3000/setup"
          ),
          new Paragraph({ spacing: { after: 240 } }),

          // SECTION 6
          createHeading1("6. Cloud Deployment Guide (Vercel & Neon)"),
          createPara(
            "When ready to transition from local review to live production, SignuDoc supports automated 1-click cloud deployment:"
          ),
          createBullet("Push the project repository to GitHub (Private or Public).", "1. GitHub Push: "),
          createBullet("Sign into Vercel and import the repository.", "2. Vercel Import: "),
          createBullet("Add the free integrations provided by Vercel: Neon Postgres, Vercel Blob, and Resend.", "3. Cloud Add-ons: "),
          createBullet("Click Deploy. Database migrations run automatically during the build step.", "4. Live Deployment: "),
          createBullet("Set up your custom domain DNS records in Settings -> Organization.", "5. Custom Domain: "),
          new Paragraph({ spacing: { after: 200 } }),

          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 200, after: 100 },
            children: [
              new TextRun({
                text: "— End of Documentation —",
                bold: true,
                size: 20,
                font: "Calibri",
                color: MUTED_COLOR,
              }),
            ],
          }),
        ],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  const outputPath = path.resolve("./SignuDoc_Project_Documentation_and_Workflow.docx");
  fs.writeFileSync(outputPath, buffer);
  console.log(`Word Document generated successfully at: ${outputPath}`);
}

buildDoc().catch(console.error);
