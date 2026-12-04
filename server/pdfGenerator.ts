import PDFDocument from 'pdfkit';
import fs from 'node:fs';
import path from 'node:path';

export interface PdfSpec {
  outputPath: string;
  title: string;
  subtitle: string;
  badge: string;
  metaLines: string[];
  sections: { heading: string; bullets: string[] }[];
  footerNote?: string;
}

export function ensurePdfExists(spec: PdfSpec): Promise<number> {
  return new Promise((resolve, reject) => {
    const dir = path.dirname(spec.outputPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (fs.existsSync(spec.outputPath)) {
      const stat = fs.statSync(spec.outputPath);
      if (stat.size > 500) {
        resolve(Math.max(1, Math.round(stat.size / 1024)));
        return;
      }
    }

    const doc = new PDFDocument({ margin: 48, size: 'A4' });
    const stream = fs.createWriteStream(spec.outputPath);
    doc.pipe(stream);

    // Header Banner
    doc.rect(0, 0, doc.page.width, 108).fill('#0b1530');
    doc
      .fillColor('#93c5fd')
      .fontSize(10)
      .font('Helvetica-Bold')
      .text(spec.badge.toUpperCase(), 48, 26);

    doc
      .fillColor('#ffffff')
      .fontSize(20)
      .font('Helvetica-Bold')
      .text(spec.title, 48, 44, { width: doc.page.width - 96 });

    doc
      .fillColor('#cbd5e1')
      .fontSize(10.5)
      .font('Helvetica')
      .text(spec.subtitle, 48, 76, { width: doc.page.width - 96 });

    doc.y = 128;

    // Metadata Box
    doc.rect(48, doc.y, doc.page.width - 96, 22 + spec.metaLines.length * 16).fillAndStroke('#eff6ff', '#bfdbfe');
    let my = doc.y + 10;
    doc.fillColor('#1e3a8a').fontSize(10).font('Helvetica-Bold');
    for (const line of spec.metaLines) {
      doc.text(line, 60, my, { width: doc.page.width - 120 });
      my += 16;
    }
    doc.y = my + 16;

    // Content Sections
    for (const sec of spec.sections) {
      if (doc.y > doc.page.height - 130) {
        doc.addPage();
      }
      doc
        .fillColor('#1d4ed8')
        .fontSize(13)
        .font('Helvetica-Bold')
        .text(sec.heading, 48, doc.y);
      doc.moveDown(0.35);

      doc.fillColor('#1e293b').fontSize(10.5).font('Helvetica');
      for (const b of sec.bullets) {
        if (doc.y > doc.page.height - 80) {
          doc.addPage();
        }
        doc.text(`•  ${b}`, 56, doc.y, { width: doc.page.width - 104, lineGap: 3 });
        doc.moveDown(0.3);
      }
      doc.moveDown(0.6);
    }

    // Footer
    doc
      .fillColor('#64748b')
      .fontSize(9)
      .text(
        spec.footerNote || 'Coaching Demo • Academic Resource (Classes 1–12 • CBSE / NCERT & BSEB)',
        48,
        doc.page.height - 46,
        { align: 'center', width: doc.page.width - 96 }
      );

    doc.end();

    stream.on('finish', () => {
      const stat = fs.statSync(spec.outputPath);
      resolve(Math.max(1, Math.round(stat.size / 1024)));
    });
    stream.on('error', reject);
  });
}

export function streamFeeReceiptPdf(
  res: any,
  receipt: {
    receiptNumber: string;
    studentName: string;
    rollNumber: string;
    classLevel: string;
    board: string;
    parentName: string;
    feeTitle: string;
    feeType: string;
    amount: number;
    paidAmount: number;
    paidDate: string;
    paymentMethod: string;
  }
) {
  const doc = new PDFDocument({ margin: 48, size: 'A4' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="Receipt-${receipt.receiptNumber}.pdf"`
  );
  doc.pipe(res);

  doc.rect(0, 0, doc.page.width, 100).fill('#070e24');
  doc.fillColor('#60a5fa').fontSize(10).font('Helvetica-Bold').text('OFFICIAL FEE PAYMENT RECEIPT', 48, 24);
  doc.fillColor('#ffffff').fontSize(22).font('Helvetica-Bold').text('COACHING DEMO INSTITUTE', 48, 42);
  doc.fillColor('#cbd5e1').fontSize(10).font('Helvetica').text('Classes 1 to 12 • CBSE (NCERT) & BSEB Excellence Center', 48, 70);

  doc.y = 124;
  doc.fillColor('#0f172a').fontSize(12).font('Helvetica-Bold').text(`Receipt No: ${receipt.receiptNumber}`, 48);
  doc.fontSize(10.5).font('Helvetica').fillColor('#334155').text(`Payment Date: ${receipt.paidDate}   |   Method: ${receipt.paymentMethod}`);
  doc.moveDown(1);

  const boxTop = doc.y;
  doc.rect(48, boxTop, doc.page.width - 96, 170).fillAndStroke('#f8fafc', '#cbd5e1');
  let y = boxTop + 16;
  const rows = [
    ['Student Name', receipt.studentName],
    ['Roll Number', receipt.rollNumber],
    ['Board & Class', `${receipt.board} • ${receipt.classLevel}`],
    ['Parent / Guardian', receipt.parentName],
    ['Fee Description', `${receipt.feeTitle} (${receipt.feeType})`],
    ['Total Fee Amount', `INR ${receipt.amount.toLocaleString('en-IN')}`],
    ['Paid Amount', `INR ${receipt.paidAmount.toLocaleString('en-IN')}`],
  ];
  for (const [k, v] of rows) {
    doc.fillColor('#475569').fontSize(10).font('Helvetica-Bold').text(k, 64, y, { width: 160 });
    doc.fillColor('#0f172a').fontSize(10.5).font('Helvetica').text(v, 230, y, { width: 280 });
    y += 21;
  }

  doc.y = boxTop + 195;
  doc.fillColor('#059669').fontSize(13).font('Helvetica-Bold').text('STATUS: PAID & VERIFIED', 48);
  doc.moveDown(1.5);
  doc.fillColor('#64748b').fontSize(9.5).font('Helvetica').text('This is a digitally generated fee receipt from Coaching Demo.');

  doc.end();
}
