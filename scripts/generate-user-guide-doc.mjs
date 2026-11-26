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
const SUCCESS_COLOR = "16A34A"; // Green 600
const MUTED_COLOR = "475569";   // Slate 600
const BORDER_COLOR = "CBD5E1";  // Slate 300
const BG_HEADER = "F1F5F9";     // Slate 100
const BG_ZEBRA = "F8FAFC";      // Slate 50

function createH1(text) {
  return new Paragraph({
    text: text,
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 400, after: 150 },
  });
}

function createH2(text) {
  return new Paragraph({
    text: text,
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 100 },
  });
}

function createH3(text) {
  return new Paragraph({
    text: text,
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 180, after: 60 },
  });
}

function createP(text, options = {}) {
  return new Paragraph({
    spacing: { after: 120, line: 280 },
    children: [
      new TextRun({
        text,
        size: 22,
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
        color: PRIMARY_COLOR,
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
    spacing: { after: 70, line: 260 },
    children,
  });
}

function createBox(title, body, color = ACCENT_COLOR) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.NONE },
      bottom: { style: BorderStyle.NONE },
      right: { style: BorderStyle.NONE },
      left: { style: BorderStyle.SINGLE, size: 24, color: color },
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
                    text: title,
                    bold: true,
                    size: 22,
                    font: "Calibri",
                    color: color,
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
}

function createCustomTable(headers, rows) {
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
    title: "SignuDoc - End-User Experience & Workflow Guide",
    description: "Detailed step-by-step guide explaining how Senders and Signers use SignuDoc",
    sections: [
      {
        properties: {},
        children: [
          // TITLE
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 300, after: 80 },
            children: [
              new TextRun({
                text: "SIGNUDOC",
                bold: true,
                size: 52,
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
                text: "Complete End-User Workflow & Experience Manual",
                bold: true,
                size: 28,
                font: "Calibri",
                color: ACCENT_COLOR,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 350 },
            children: [
              new TextRun({
                text: "How Senders and Signers Interact With the Document Platform (Step-by-Step)",
                italics: true,
                size: 22,
                font: "Calibri",
                color: MUTED_COLOR,
              }),
            ],
          }),

          createBox(
            "📌 Core Principle: Zero Friction for Signers",
            "SignuDoc is designed around a single guiding philosophy: The person who sends agreements has full administrative power, while the person who signs agreements faces ZERO friction. Signers never need to create an account, remember a password, download an app, or pay a single cent."
          ),
          new Paragraph({ spacing: { after: 200 } }),

          // SECTION 1
          createH1("1. The Two Types of Users"),
          createP(
            "In every document transaction, there are two distinct user roles:"
          ),
          createCustomTable(
            ["User Role", "Who They Are", "Key Capabilities & Requirements"],
            [
              [
                "User 1: The Sender",
                "You, your manager, HR staff, or sales executives.",
                "Has an account. Uploads PDFs, places signature/date fields, sets sequential signing orders, sends reminders, and tracks document status."
              ],
              [
                "User 2: The Signer",
                "Your client, customer, partner, or employee.",
                "NO account required. Opens link on any phone or PC, agrees to electronic consent, draws or types their signature, and clicks Finish in under 60 seconds."
              ]
            ]
          ),
          new Paragraph({ spacing: { after: 200 } }),

          // SECTION 2
          createH1("2. How It Works for User 1: The Sender (You)"),
          createP(
            "The sender manages the agreement lifecycle from the desktop dashboard through four simple steps:"
          ),

          createH2("Step 1: Dashboard & Document Organization"),
          createP(
            "Upon logging in, the sender is greeted by an intuitive central dashboard categorized by real-time envelope status:"
          ),
          createBullet("Documents you are currently drafting and configuring.", "🟡 Drafts: "),
          createBullet("Agreements actively dispatched and awaiting client signatures.", "🔵 Sent / Out for Signature: "),
          createBullet("Fully signed agreements, complete with tamper-evident cryptographic seals.", "🟢 Completed: "),
          createBullet("Documents that were declined by a signer or voided by the sender.", "🔴 Declined / Voided: "),
          new Paragraph({ spacing: { after: 120 } }),

          createH2("Step 2: Uploading the PDF Agreement"),
          createBullet("Click the 'New Document' or 'Upload PDF' button on the dashboard."),
          createBullet("Select any standard PDF agreement, contract, offer letter, or quotation from your device."),
          createBullet("The server immediately computes a mathematical SHA-256 fingerprint of the original file, establishing an immutable baseline."),
          new Paragraph({ spacing: { after: 120 } }),

          createH2("Step 3: Defining Recipients & Signing Sequence"),
          createBullet("Add Signer 1: Name and Email (e.g. John Doe, john@example.com)."),
          createBullet("Add Signer 2 & 3 (Optional): If multiple parties must sign, set the signing order (Signer 1 signs first -> Signer 2 signs next)."),
          createBullet("Add Copy Recipients: People who do not sign but should automatically receive a finalized copy once completed (e.g. your accountant or lawyer)."),
          new Paragraph({ spacing: { after: 120 } }),

          createH2("Step 4: Drag-and-Drop Visual Field Editor"),
          createP(
            "The PDF is rendered on screen. The sender drags visual tags from the sidebar directly onto the document:"
          ),
          createBullet("Designates where the client must sign.", "✍️ Signature Field: "),
          createBullet("For placing initials on each contract page.", "📝 Initials Field: "),
          createBullet("Automatically stamps the exact date the signer completes the document.", "📅 Date Field: "),
          createBullet("Auto-populates the signer's full legal name.", "👤 Name Field: "),
          createBullet("Text, numbers, checkboxes, radio groups, and dropdown selectors.", "🔤 Custom Fields: "),
          new Paragraph({ spacing: { after: 120 } }),

          createH2("Step 5: Dispatch & Tracking"),
          createBullet("Click 'Send Document'."),
          createBullet("The server generates a unique, tamper-resistant cryptographic token link and emails it to Signer 1."),
          createBullet("The sender can monitor views in real-time, change deadlines (3 to 90 days), and send instant reminder nudges if someone is slow."),
          new Paragraph({ spacing: { after: 200 } }),

          // SECTION 3
          createH1("3. How It Works for User 2: The Signer (Your Client)"),
          createP(
            "The signer's journey is engineered for speed, simplicity, and zero friction on any mobile phone, tablet, or desktop browser:"
          ),

          createH2("Step 1: Receiving the Invitation"),
          createP(
            "The client receives an email with your organization's logo and title: 'Please review and sign Consulting Agreement'. Alternatively, you can copy the secure link and send it via WhatsApp, SMS, or Slack."
          ),

          createH2("Step 2: Opening Without Login"),
          createP(
            "When the client taps the link on their smartphone or laptop, the document opens immediately. They are NEVER asked to sign up, create a password, or download an application."
          ),

          createH2("Step 3: Legal Electronic Consent"),
          createP(
            "Before signing, the signer is presented with a legal disclosure conforming to the US ESIGN Act, UETA, EU eIDAS, and Indian IT Act 2000: 'I agree to use electronic records and signatures'. The client taps 'I Agree'."
          ),

          createH2("Step 4: Interactive Guided Signing"),
          createBullet("The document automatically scrolls the client directly to the first required signature field."),
          createBullet("When tapping the signature box, the signer has two intuitive choices:"),
          createBullet("Draw signature with finger (on mobile/touchscreen) or mouse.", "  • Draw Mode: "),
          createBullet("Type name and choose a stylized vector calligraphy font.", "  • Type Mode: "),
          createBullet("Any required dates or names are automatically filled."),
          new Paragraph({ spacing: { after: 120 } }),

          createH2("Step 5: Finish & Instant Access"),
          createP(
            "The client clicks the prominent green 'Finish' button. A confirmation screen appears immediately, allowing them to download their signed copy on the spot."
          ),
          new Paragraph({ spacing: { after: 200 } }),

          // SECTION 4
          createH1("4. What Happens Automatically in the Background"),
          createP(
            "Behind the scenes, SignuDoc executes bank-grade security operations the instant the final signature is collected:"
          ),
          createBullet("All entered text and signatures are permanently flattened onto the PDF canvas.", "1. Document Flattening: "),
          createBullet("A PAdES (PDF Advanced Electronic Signatures) digital certificate seal is applied. Adobe Acrobat Reader inspects this seal and verifies that no pixels have been altered.", "2. Cryptographic Digital Sealing: "),
          createBullet("A formal multi-page certificate is appended showing exact second-by-second timestamps, IP addresses, browser strings, and SHA-256 checksums.", "3. Audit Certificate Generation: "),
          createBullet("Every audit event links mathematically to the previous event (`previous_hash` -> `current_hash`). If anyone edits a database row, the entire cryptographic chain breaks visibly.", "4. Hash-Chained Audit Trail: "),
          createBullet("Both the sender and all signers receive the final sealed PDF automatically.", "5. Distribution: "),
          new Paragraph({ spacing: { after: 200 } }),

          // SECTION 5
          createH1("5. Public Verification Portal (/verify)"),
          createP(
            "Anyone holding a copy of a signed PDF (a bank, a court, a client, or a business partner) can visit `/verify` on your website. They drop the PDF onto the screen. The browser computes its SHA-256 fingerprint locally and compares it with your platform registry to verify 100% authenticity without uploading confidential files."
          ),
          new Paragraph({ spacing: { after: 200 } }),

          // SECTION 6
          createH1("6. Real-World Business Scenarios"),
          createCustomTable(
            ["Industry / Use Case", "Sender Workflow", "Signer Experience"],
            [
              [
                "Sales & Client Deals",
                "Account Executive uploads quotation/contract, drags signature and payment term fields, sends to client.",
                "Client opens link on phone while traveling, draws signature with finger, deal closed in 2 minutes."
              ],
              [
                "HR & Hiring",
                "HR Manager sends Job Offer Letter & NDA in sequential order (Candidate signs first, then CEO countersigns).",
                "Candidate signs on phone; CEO receives notification and signs on laptop with 1 tap."
              ],
              [
                "Freelancers & Agencies",
                "Uploads Statement of Work (SOW) before starting work.",
                "Client approves scope of work and signs legally before project kickoff."
              ],
              [
                "Real Estate & Rental",
                "Landlord uploads rental agreement and places tenant signature fields.",
                "Tenant signs from home without traveling or printing paperwork."
              ]
            ]
          ),
          new Paragraph({ spacing: { after: 250 } }),

          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: "— End of User Guide —",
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
  const outputPath = path.resolve("./SignuDoc_User_Guide_and_Workflow_Manual.docx");
  fs.writeFileSync(outputPath, buffer);
  console.log(`User Guide Word Document generated at: ${outputPath}`);
}

buildDoc().catch(console.error);
