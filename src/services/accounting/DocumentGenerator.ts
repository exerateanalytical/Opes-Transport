import QRCode from 'qrcode';
import { AgencyLetterheadConfig } from '../../components/ui/SharedPrimitives';
import { buildVerifyUrl } from '../../components/ui/QrCodeDisplay';
import {
  DOCUMENT_KIND_LABELS,
  DocumentTemplatePayload,
} from '../../components/documents/DocumentTemplateModal';
import { StructuredDocumentTable } from '../../utils/documentExporters';
import {
  ComputedSyscohadaStatements,
  JOURNAL_CODE_LABELS,
  ProjectionMonthRow,
  SyscohadaGlAccount,
  SyscohadaJournalEntry,
} from '../../data/syscohadaData';

export type PdfOrientation = 'portrait' | 'landscape';
export type PdfWatermark = 'NONE' | 'ORIGINAL' | 'COPIE CERTIFIÉE' | 'PROJET / DRAFT';

export type FinancialSummaryReportType =
  | 'BILAN'
  | 'COMPTE_RESULTAT'
  | 'CASH_FLOW'
  | 'TRIAL_BALANCE'
  | 'NOTES_ANNEXES'
  | 'TVA_DGI'
  | 'COMPLETE_LIASSE';

export interface CompanyBrandingProfile extends AgencyLetterheadConfig {
  website?: string;
}

export interface PdfGenerationOptions {
  orientation?: PdfOrientation;
  watermark?: PdfWatermark;
  includeStampAndSignature?: boolean;
  includeQrCode?: boolean;
  pageBreakBetweenTables?: boolean;
  filenamePrefix?: string;
}

export interface GeneratedDocumentRecord {
  id: string;
  docRef: string;
  kind: string;
  title: string;
  orientation: PdfOrientation;
  watermark: PdfWatermark;
  generatedAtIso: string;
  fingerprint: string;
  deliveryMode: 'BRANDED_PDF_PRINT' | 'STANDALONE_A4_HTML' | 'PREVIEW_MODAL';
}

export interface AuditTrailPrintableRow {
  timestamp: string;
  eventId: string;
  category: string;
  actor: string;
  role: string;
  action: string;
  entityRef: string;
  amountLabel: string;
  decision: string;
  detail: string;
  digest: string;
}

function escapeHtml(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function computeDocFingerprint(seed: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b1;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 16777619);
    h2 = Math.imul(h2 ^ ch, 2246822519);
  }
  return (
    (h1 >>> 0).toString(16).padStart(8, '0') +
    (h2 >>> 0).toString(16).padStart(8, '0') +
    ((h1 ^ h2) >>> 0).toString(16).padStart(8, '0')
  ).toUpperCase();
}

function formatAmount(val: number): string {
  return Math.round(val).toLocaleString('fr-FR');
}

const STANDARD_COMPANY_LOGO_SVG = `<svg viewBox="0 0 64 64" width="60" height="60" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Company Logo" style="display:block;flex-shrink:0;">
  <rect x="2" y="2" width="60" height="60" rx="10" fill="#17446B" />
  <rect x="10" y="16" width="44" height="24" rx="4" fill="#FFFFFF" />
  <rect x="14" y="20" width="16" height="10" rx="2" fill="#245E9B" />
  <rect x="34" y="20" width="16" height="10" rx="2" fill="#245E9B" />
  <circle cx="20" cy="44" r="5" fill="#FFFFFF" />
  <circle cx="44" cy="44" r="5" fill="#FFFFFF" />
  <circle cx="20" cy="44" r="2.2" fill="#17446B" />
  <circle cx="44" cy="44" r="2.2" fill="#17446B" />
</svg>`;

/**
 * Renders a branded, letterhead-compliant HTML sheet utilizing the application's
 * established `.official-doc-sheet`, `.doc-header-grid`, `.doc-party-grid`,
 * `.doc-meta-grid`, `.doc-signatory-grid`, and `@media print` CSS styles.
 */
export async function renderOfficialSheetHtml(
  doc: DocumentTemplatePayload,
  letterhead: CompanyBrandingProfile,
  options: PdfGenerationOptions = {}
): Promise<{ html: string; fingerprint: string; verifyUrl: string }> {
  const orientation = options.orientation ?? 'portrait';
  const watermark = options.watermark ?? 'NONE';
  const includeStampAndSignature = options.includeStampAndSignature ?? true;
  const includeQrCode = options.includeQrCode ?? true;
  const pageBreakBetweenTables = options.pageBreakBetweenTables ?? false;

  const kindLabel = DOCUMENT_KIND_LABELS[doc.kind] || doc.kind;
  const verifyUrl = buildVerifyUrl(doc.docRef, doc.kind);
  const generatedIso = new Date().toISOString();
  const fingerprint = computeDocFingerprint(
    `${doc.docRef}|${doc.kind}|${doc.issueDate}|${letterhead.niuTaxId}|${generatedIso}`
  );

  let qrDataUrl = '';
  if (includeQrCode) {
    try {
      qrDataUrl = await QRCode.toDataURL(verifyUrl, {
        width: 144,
        margin: 1,
        color: { dark: '#0F172A', light: '#FFFFFF' },
      });
    } catch {
      qrDataUrl = '';
    }
  }

  const logoHtml = letterhead.logoUrl
    ? `<img src="${escapeHtml(letterhead.logoUrl)}" alt="${escapeHtml(letterhead.agencyName)} Logo" style="width:62px;height:62px;object-fit:contain;border:1px solid #CBD5E1;border-radius:4px;padding:3px;background:#FFFFFF;flex-shrink:0;" />`
    : STANDARD_COMPANY_LOGO_SVG;

  const contactLine = [
    letterhead.phone ? `Tél: ${letterhead.phone}` : '',
    letterhead.email ? `Email: ${letterhead.email}` : '',
    letterhead.website ? `Web: ${letterhead.website}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const metaHtml =
    doc.metaFields && doc.metaFields.length > 0
      ? `<div class="doc-meta-grid doc-keep-together">
          ${doc.metaFields
            .map(
              (mf) => `<div class="doc-meta-cell">
                <span style="color:#475569;">${escapeHtml(mf.label)}</span>
                <strong class="tabular-nums" style="color:#0F172A;text-align:right;">${escapeHtml(mf.value)}</strong>
              </div>`
            )
            .join('')}
        </div>`
      : '';

  const structuredTablesHtml = (doc.structuredTables || [])
    .map((tbl, tIdx) => {
      const breakClass = pageBreakBetweenTables && tIdx > 0 ? 'doc-page-break' : '';
      const alignAt = (idx: number) => tbl.alignments?.[idx] || 'left';
      return `<div class="${breakClass}" style="margin-top:14px;">
        ${
          tbl.title
            ? `<h3 style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#17446B;border-bottom:1px solid #CBD5E1;padding-bottom:4px;margin:0 0 6px 0;">${escapeHtml(tbl.title)}</h3>`
            : ''
        }
        <table style="width:100%;border-collapse:collapse;font-size:11px;">
          <thead>
            <tr style="background:#17446B;color:#FFFFFF;">
              ${tbl.headers
                .map(
                  (h, hIdx) =>
                    `<th style="border:1px solid #17446B;padding:6px 8px;font-weight:700;text-align:${alignAt(hIdx)};">${escapeHtml(h)}</th>`
                )
                .join('')}
            </tr>
          </thead>
          <tbody>
            ${tbl.rows
              .map((r, rIdx) => {
                const bg = r.isGrandTotal
                  ? '#EAF2FA'
                  : r.isSubtotal
                    ? '#EDF2F6'
                    : rIdx % 2 === 1
                      ? '#F8FAFC'
                      : '#FFFFFF';
                const weight = r.isGrandTotal || r.isSubtotal ? '700' : '400';
                const color = r.isGrandTotal ? '#17446B' : '#0F172A';
                const borderTop = r.isGrandTotal ? '2px solid #17446B' : '1px solid #CBD5E1';
                return `<tr style="background:${bg};font-weight:${weight};color:${color};">
                  ${r.cells
                    .map((cell, cIdx) => {
                      const align = alignAt(cIdx);
                      const display = typeof cell === 'number' ? formatAmount(cell) : String(cell ?? '');
                      const monoClass = align === 'right' || align === 'center' ? 'tabular-nums' : '';
                      return `<td class="${monoClass}" style="border:1px solid #CBD5E1;border-top:${borderTop};padding:5px 8px;text-align:${align};">${escapeHtml(display)}</td>`;
                    })
                    .join('')}
                </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>`;
    })
    .join('');

  const subtotal = (doc.lineItems || []).reduce((s, li) => s + li.totalXaf, 0);
  const lineItemsHtml =
    doc.lineItems && doc.lineItems.length > 0
      ? `<div style="margin-top:14px;">
          <table style="width:100%;border-collapse:collapse;font-size:11.5px;">
            <thead>
              <tr style="background:#17446B;color:#FFFFFF;">
                <th style="border:1px solid #17446B;padding:7px 9px;text-align:left;font-weight:700;">Description / Poste</th>
                <th style="border:1px solid #17446B;padding:7px 9px;text-align:right;font-weight:700;">Qté</th>
                <th style="border:1px solid #17446B;padding:7px 9px;text-align:right;font-weight:700;">Unitaire (XAF)</th>
                <th style="border:1px solid #17446B;padding:7px 9px;text-align:right;font-weight:700;">Total (XAF)</th>
              </tr>
            </thead>
            <tbody>
              ${doc.lineItems
                .map(
                  (li, idx) => `<tr style="background:${idx % 2 === 1 ? '#F8FAFC' : '#FFFFFF'};">
                    <td style="border:1px solid #CBD5E1;padding:6px 9px;font-weight:500;">${escapeHtml(li.description)}</td>
                    <td class="tabular-nums" style="border:1px solid #CBD5E1;padding:6px 9px;text-align:right;">${li.qty}</td>
                    <td class="tabular-nums" style="border:1px solid #CBD5E1;padding:6px 9px;text-align:right;">${formatAmount(li.unitPriceXaf)} XAF</td>
                    <td class="tabular-nums" style="border:1px solid #CBD5E1;padding:6px 9px;text-align:right;font-weight:700;">${formatAmount(li.totalXaf)} XAF</td>
                  </tr>`
                )
                .join('')}
            </tbody>
            <tfoot>
              <tr style="background:#EAF2FA;font-weight:700;">
                <td colspan="3" style="border:1px solid #CBD5E1;border-top:2px solid #17446B;padding:7px 9px;text-align:right;">TOTAL GÉNÉRAL (XAF)</td>
                <td class="tabular-nums" style="border:1px solid #CBD5E1;border-top:2px solid #17446B;padding:7px 9px;text-align:right;color:#17446B;">${formatAmount(subtotal)} XAF</td>
              </tr>
            </tfoot>
          </table>
        </div>`
      : '';

  const stampSignatureHtml = includeStampAndSignature
    ? `<div class="doc-signatory-grid doc-keep-together">
        <div>
          <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#475569;margin-bottom:6px;">
            Cachet Officiel / Official Stamp
          </div>
          ${
            letterhead.stampUrl
              ? `<img src="${escapeHtml(letterhead.stampUrl)}" alt="Official stamp" style="height:68px;object-fit:contain;" />`
              : `<div style="border:1.5px dashed #17446B;padding:10px 14px;display:inline-block;text-align:center;color:#17446B;min-width:190px;border-radius:4px;">
                  <div style="font-size:11px;font-weight:700;letter-spacing:0.04em;">${escapeHtml(letterhead.stampText)}</div>
                  <div style="font-size:10px;color:#475569;margin-top:2px;">${escapeHtml(letterhead.city)} · NIU ${escapeHtml(letterhead.niuTaxId)}</div>
                </div>`
          }
        </div>
        <div style="text-align:right;">
          <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#475569;margin-bottom:6px;">
            Signature Autorisée / Authorized Signatory
          </div>
          ${
            letterhead.signatureUrl
              ? `<img src="${escapeHtml(letterhead.signatureUrl)}" alt="Signature" style="height:56px;object-fit:contain;margin-left:auto;" />`
              : `<div style="font-family:Georgia,serif;font-style:italic;font-size:18px;color:#17446B;border-bottom:1px solid #0F172A;padding-bottom:3px;display:inline-block;min-width:200px;">${escapeHtml(letterhead.signatureName)}</div>`
          }
          <div style="font-size:12px;font-weight:700;color:#0F172A;margin-top:4px;">${escapeHtml(letterhead.signatureName)}</div>
          <div style="font-size:11px;color:#475569;">${escapeHtml(letterhead.signatureTitle)}</div>
        </div>
      </div>`
    : '';

  const watermarkHtml =
    watermark !== 'NONE' ? `<div class="doc-watermark">${escapeHtml(watermark)}</div>` : '';

  const html = `<article class="official-doc-sheet ${orientation === 'landscape' ? 'landscape-sheet' : ''}" style="position:relative;">
    ${watermarkHtml}
    <div style="position:relative;z-index:1;">
      <div class="doc-header-grid">
        <div style="display:flex;align-items:flex-start;gap:14px;min-width:0;">
          ${logoHtml}
          <div style="min-width:0;font-size:11px;line-height:1.4;color:#0F172A;">
            <div style="font-size:17px;font-weight:700;color:#17446B;line-height:1.2;">${escapeHtml(letterhead.agencyName)}</div>
            ${letterhead.slogan ? `<div style="font-size:11px;font-weight:500;color:#475569;margin-top:1px;">${escapeHtml(letterhead.slogan)}</div>` : ''}
            <div style="font-size:11px;color:#475569;">${escapeHtml(letterhead.poBox)} · ${escapeHtml(letterhead.city)}</div>
            ${contactLine ? `<div style="font-size:11px;color:#475569;">${escapeHtml(contactLine)}</div>` : ''}
            <div style="font-size:11px;font-weight:700;color:#0F172A;margin-top:2px;">NIU: ${escapeHtml(letterhead.niuTaxId)} · RCCM: ${escapeHtml(letterhead.rccmNumber)}</div>
          </div>
        </div>
        <div style="display:flex;align-items:flex-start;gap:12px;text-align:right;">
          <div style="font-size:11px;line-height:1.35;">
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#17446B;max-width:220px;">${escapeHtml(kindLabel)}</div>
            <div class="tabular-nums" style="font-size:12px;font-weight:700;color:#0F172A;margin-top:3px;">Réf: ${escapeHtml(doc.docRef)}</div>
            <div class="tabular-nums" style="font-size:10px;color:#475569;margin-top:2px;">Émis le ${escapeHtml(doc.issueDate)}</div>
            <div style="font-size:10px;font-weight:600;color:#176448;margin-top:2px;">SYSCOHADA Révisé · XAF</div>
          </div>
          ${
            qrDataUrl
              ? `<img src="${qrDataUrl}" alt="QR Verification" width="66" height="66" style="border:1px solid #CBD5E1;padding:2px;background:#FFFFFF;flex-shrink:0;" />`
              : ''
          }
        </div>
      </div>

      <div class="doc-party-grid doc-keep-together" style="margin-top:14px;">
        <div class="doc-party-cell">
          <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#475569;">Destinataire / Périmètre</div>
          <div style="font-size:14px;font-weight:700;color:#0F172A;margin-top:2px;">${escapeHtml(doc.recipientTitle)}</div>
          ${doc.recipientSubtitle ? `<div style="font-size:11px;color:#475569;margin-top:2px;">${escapeHtml(doc.recipientSubtitle)}</div>` : ''}
        </div>
        <div class="doc-party-cell" style="text-align:right;">
          <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#475569;">Conformité &amp; Certification</div>
          <div style="font-size:12px;color:#0F172A;margin-top:2px;">Date d&apos;édition : <strong class="tabular-nums">${escapeHtml(doc.issueDate)}</strong></div>
          ${doc.validUntilOrPeriod ? `<div style="font-size:12px;color:#0F172A;">Période / Exercice : <strong class="tabular-nums">${escapeHtml(doc.validUntilOrPeriod)}</strong></div>` : ''}
          <div class="tabular-nums" style="font-size:10px;font-weight:600;color:#176448;margin-top:2px;">Empreinte PDF : ${fingerprint}</div>
        </div>
      </div>

      <div class="doc-keep-together" style="border-top:1px solid rgba(23,68,107,0.4);border-bottom:1px solid rgba(23,68,107,0.4);padding:8px 0;margin-top:12px;">
        <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#475569;">Objet / Intitulé de l&apos;État</div>
        <div style="font-size:14px;font-weight:700;color:#0F172A;margin-top:2px;">${escapeHtml(doc.subjectLine)}</div>
      </div>

      ${metaHtml ? `<div style="margin-top:12px;">${metaHtml}</div>` : ''}
      ${structuredTablesHtml}
      ${lineItemsHtml}

      ${
        doc.notes
          ? `<div class="doc-keep-together" style="border-top:1px solid #CBD5E1;padding-top:10px;margin-top:14px;font-size:11.5px;color:#475569;">
              <strong style="color:#0F172A;">Notes &amp; Mentions Légales OHADA : </strong>${escapeHtml(doc.notes)}
            </div>`
          : ''
      }

      ${stampSignatureHtml}

      <div class="doc-pdf-footer doc-keep-together">
        <span>Document officiel généré par ${escapeHtml(letterhead.agencyName)} · ${escapeHtml(letterhead.city)} · ${escapeHtml(letterhead.phone)}</span>
        <span class="tabular-nums">Vérification : ${escapeHtml(verifyUrl)} · Hash ${fingerprint}</span>
      </div>
    </div>
  </article>`;

  return { html, fingerprint, verifyUrl };
}

/**
 * Generates and prints a formal branded PDF directly via the existing `.official-doc-sheet`
 * print stage and `@media print` CSS rules (100% iframe-safe, no popups).
 */
export async function generateBrandedPdf(
  doc: DocumentTemplatePayload,
  letterhead: CompanyBrandingProfile,
  options: PdfGenerationOptions = {}
): Promise<GeneratedDocumentRecord> {
  const orientation = options.orientation ?? 'portrait';
  const watermark = options.watermark ?? 'NONE';
  const { html, fingerprint } = await renderOfficialSheetHtml(doc, letterhead, options);

  const existingStage = document.getElementById('cam-doc-print-stage');
  if (existingStage) existingStage.remove();

  const stage = document.createElement('div');
  stage.id = 'cam-doc-print-stage';
  stage.className = 'printable-doc-stage hidden';
  stage.innerHTML = html;
  document.body.appendChild(stage);

  const previousTitle = document.title;
  const safePrefix = (options.filenamePrefix || letterhead.agencyName.split(' ')[0] || 'CAMTRANSPORT')
    .replace(/[^A-Z0-9_-]/gi, '')
    .toUpperCase();
  const safeRef = doc.docRef.replace(/[^A-Z0-9_-]/gi, '_');
  document.title = `${safePrefix}_${safeRef}`;

  document.body.classList.add('printing-document-modal');
  if (orientation === 'landscape') {
    document.body.classList.add('printing-landscape');
  }

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    document.title = previousTitle;
    document.body.classList.remove('printing-document-modal', 'printing-landscape');
    stage.remove();
    window.removeEventListener('afterprint', cleanup);
  };

  window.addEventListener('afterprint', cleanup);
  window.print();
  setTimeout(cleanup, 1800);

  return {
    id: `PDF-${Date.now()}`,
    docRef: doc.docRef,
    kind: doc.kind,
    title: doc.subjectLine,
    orientation,
    watermark,
    generatedAtIso: new Date().toISOString(),
    fingerprint,
    deliveryMode: 'BRANDED_PDF_PRINT',
  };
}

/**
 * Downloads a self-contained branded A4 HTML archive embedding all `.official-doc-sheet`
 * print CSS rules, company logo, contact details, and QR code.
 */
export async function downloadStandalonePrintableDocument(
  doc: DocumentTemplatePayload,
  letterhead: CompanyBrandingProfile,
  options: PdfGenerationOptions = {}
): Promise<GeneratedDocumentRecord> {
  const orientation = options.orientation ?? 'portrait';
  const watermark = options.watermark ?? 'NONE';
  const { html, fingerprint } = await renderOfficialSheetHtml(doc, letterhead, options);
  const kindLabel = DOCUMENT_KIND_LABELS[doc.kind] || doc.kind;

  const standalone = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(doc.docRef)} — ${escapeHtml(kindLabel)}</title>
  <style>
    @page { size: A4 ${orientation}; margin: 12mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { margin: 0; padding: 24px; background: #E2E8F0; color: #0F172A; font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; }
    .tabular-nums { font-variant-numeric: tabular-nums; font-family: 'JetBrains Mono', ui-monospace, monospace; }
    .toolbar { max-width: ${orientation === 'landscape' ? '1122px' : '794px'}; margin: 0 auto 16px auto; display: flex; justify-content: space-between; align-items: center; background: #17446B; color: #FFFFFF; padding: 12px 16px; border-radius: 6px; font-size: 13px; }
    .toolbar button { background: #FFFFFF; color: #17446B; border: none; padding: 8px 14px; border-radius: 5px; font-weight: 700; cursor: pointer; }
    .official-doc-sheet { position: relative; width: 100%; max-width: ${orientation === 'landscape' ? '1122px' : '794px'}; margin: 0 auto; background: #FFFFFF; padding: 34px 38px; border: 1px solid #CBD5E1; border-radius: 4px; font-size: 13px; line-height: 1.45; }
    .doc-header-grid { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 20px; align-items: start; padding-bottom: 14px; border-bottom: 2px solid #17446B; }
    .doc-party-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); border: 1px solid #CBD5E1; }
    .doc-party-cell { padding: 12px 14px; }
    .doc-party-cell + .doc-party-cell { border-left: 1px solid #CBD5E1; }
    .doc-meta-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); border-top: 1px solid #CBD5E1; border-left: 1px solid #CBD5E1; }
    .doc-meta-cell { padding: 8px 12px; border-right: 1px solid #CBD5E1; border-bottom: 1px solid #CBD5E1; display: flex; justify-content: space-between; gap: 12px; font-size: 12px; }
    .doc-signatory-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; align-items: end; padding-top: 16px; margin-top: 18px; border-top: 1px solid #CBD5E1; }
    .doc-watermark { position: absolute; top: 42%; left: 50%; transform: translate(-50%, -50%) rotate(-32deg); font-size: 54px; font-weight: 800; letter-spacing: 0.14em; color: rgba(23, 68, 107, 0.07); pointer-events: none; white-space: nowrap; }
    .doc-pdf-footer { margin-top: 14px; padding-top: 8px; border-top: 1px solid #CBD5E1; display: flex; justify-content: space-between; font-size: 10px; color: #475569; }
    .doc-keep-together { break-inside: avoid; page-break-inside: avoid; }
    .doc-page-break { break-before: page; page-break-before: always; }
    table { width: 100%; border-collapse: collapse; }
    thead { display: table-header-group; }
    tr { break-inside: avoid; page-break-inside: avoid; }
    @media print {
      body { background: #FFFFFF; padding: 0; }
      .toolbar { display: none !important; }
      .official-doc-sheet { border: none; max-width: 100%; padding: 0; border-radius: 0; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span><strong>${escapeHtml(letterhead.agencyName)}</strong> — Archive Officielle A4 (${escapeHtml(doc.docRef)})</span>
    <button onclick="window.print()">Imprimer / Enregistrer en PDF</button>
  </div>
  ${html}
</body>
</html>`;

  const blob = new Blob(['\uFEFF' + standalone], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${doc.docRef.toLowerCase()}-official-a4.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  return {
    id: `HTML-${Date.now()}`,
    docRef: doc.docRef,
    kind: doc.kind,
    title: doc.subjectLine,
    orientation,
    watermark,
    generatedAtIso: new Date().toISOString(),
    fingerprint,
    deliveryMode: 'STANDALONE_A4_HTML',
  };
}

// ============================================================================
// SYSCOHADA FINANCIAL SUMMARY & LEDGER ENTRY DOCUMENT TRANSFORMERS
// ============================================================================

export function buildBilanPdfDocument(
  statements: ComputedSyscohadaStatements,
  periodLabel = 'Exercice Clos Décembre 2026'
): DocumentTemplatePayload {
  const today = new Date().toISOString().slice(0, 10);
  return {
    kind: 'BILAN_SYSCOHADA',
    docRef: `BILAN-SYS-2026-12`,
    recipientTitle: 'Direction Générale, Commissaire aux Comptes & DGI Cameroun',
    recipientSubtitle: 'États Financiers de Synthèse — Système Normal SYSCOHADA Révisé',
    subjectLine: `Bilan Patrimonial (Actif & Passif) — ${periodLabel}`,
    issueDate: today,
    validUntilOrPeriod: periodLabel,
    metaFields: [
      { label: 'Total Actif Net', value: `${formatAmount(statements.totalActifNet)} XAF` },
      { label: 'Total Passif Net', value: `${formatAmount(statements.totalPassif)} XAF` },
      { label: 'Capitaux Propres', value: `${formatAmount(statements.bilanPassif.find((l) => l.ref === 'CP')?.netXaf ?? 0)} XAF` },
      { label: 'Équilibre Actif = Passif', value: statements.bilanBalanced ? 'CONFORME (ÉCART 0 XAF)' : 'À RÉGULARISER' },
    ],
    structuredTables: [
      {
        title: 'BILAN — ACTIF (EMPLOIS EN XAF)',
        headers: ['Réf', 'Postes d\'Actif', 'Note', 'Brut (XAF)', 'Amort./Prov.', 'Net (XAF)'],
        alignments: ['center', 'left', 'center', 'right', 'right', 'right'],
        rows: statements.bilanActif.map((l) => ({
          cells: [l.ref, l.label, l.note, l.brutXaf ?? 0, l.amortXaf ?? 0, l.netXaf],
          isSubtotal: l.isSubtotal,
          isGrandTotal: l.isGrandTotal,
        })),
      },
      {
        title: 'BILAN — PASSIF (RESSOURCES EN XAF)',
        headers: ['Réf', 'Postes de Passif', 'Note', 'Net (XAF)'],
        alignments: ['center', 'left', 'center', 'right'],
        rows: statements.bilanPassif.map((l) => ({
          cells: [l.ref, l.label, l.note, l.netXaf],
          isSubtotal: l.isSubtotal,
          isGrandTotal: l.isGrandTotal,
        })),
      },
    ],
    lineItems: [],
    notes: 'Établi conformément à l\'Acte Uniforme OHADA relatif au droit comptable et à l\'information financière (SYSCOHADA Révisé).',
  };
}

export function buildCompteResultatPdfDocument(
  statements: ComputedSyscohadaStatements,
  periodLabel = 'Exercice 2026'
): DocumentTemplatePayload {
  const today = new Date().toISOString().slice(0, 10);
  return {
    kind: 'COMPTE_RESULTAT_SYSCOHADA',
    docRef: `CDR-SYS-2026-12`,
    recipientTitle: 'Conseil d\'Administration & Direction Financière',
    recipientSubtitle: 'Compte de Résultat en Liste & Soldes Intermédiaires de Gestion (SIG)',
    subjectLine: `Compte de Résultat SYSCOHADA — ${periodLabel}`,
    issueDate: today,
    validUntilOrPeriod: periodLabel,
    metaFields: [
      { label: 'Chiffre d\'Affaires Net (XB)', value: `${formatAmount(statements.kpis.chiffreAffairesXaf)} XAF` },
      { label: 'Excédent Brut d\'Exploitation (XD)', value: `${formatAmount(statements.kpis.ebeXaf)} XAF` },
      { label: 'Résultat Net (XI)', value: `${formatAmount(statements.kpis.resultatNetXaf)} XAF` },
      { label: 'Marge Nette', value: `${statements.kpis.netMarginPct.toFixed(1)} %` },
    ],
    structuredTables: [
      {
        title: 'COMPTE DE RÉSULTAT & SOLDES INTERMÉDIAIRES DE GESTION (XAF)',
        headers: ['Réf', 'Libellé des Produits, Charges & SIG', 'Signe', 'Montant (XAF)'],
        alignments: ['center', 'left', 'center', 'right'],
        rows: statements.compteResultat.map((l) => ({
          cells: [l.ref, l.label, l.sign, l.amountXaf],
          isSubtotal: l.isSubtotal,
          isGrandTotal: l.isGrandTotal || l.ref === 'XI',
        })),
      },
    ],
    lineItems: [],
    notes: 'TVA collectée (19,25%) neutralisée hors chiffre d\'affaires net (Classe 7). Dotations aux amortissements intégrées en Classe 681.',
  };
}

export function buildCashFlowPdfDocument(
  statements: ComputedSyscohadaStatements,
  periodLabel = 'Exercice 2026'
): DocumentTemplatePayload {
  const today = new Date().toISOString().slice(0, 10);
  return {
    kind: 'FLUX_TRESORERIE',
    docRef: `TFT-OHADA-2026-12`,
    recipientTitle: 'Direction Générale, Banques Partenaires & Trésorerie',
    recipientSubtitle: 'Tableau des Flux de Trésorerie (TFT — Méthode Directe/Indirecte OHADA)',
    subjectLine: `Tableau des Flux de Trésorerie (TFT) — ${periodLabel}`,
    issueDate: today,
    validUntilOrPeriod: periodLabel,
    metaFields: [
      { label: 'Trésorerie Nette de Clôture', value: `${formatAmount(statements.kpis.tresorerieNetteXaf)} XAF` },
      { label: 'Ratio de Liquidité Générale', value: `${statements.kpis.currentRatio.toFixed(2)}x` },
      { label: 'Capacité d\'Autofinancement (EBE)', value: `${formatAmount(statements.kpis.ebeXaf)} XAF` },
      { label: 'Devise de Consolidation', value: 'Franc CFA (XAF)' },
    ],
    structuredTables: [
      {
        title: 'TABLEAU DES FLUX DE TRÉSORERIE SYSCOHADA (XAF)',
        headers: ['Réf', 'Nature des Flux de Trésorerie', 'Montant (XAF)'],
        alignments: ['center', 'left', 'right'],
        rows: statements.cashFlow.map((l) => ({
          cells: [l.ref, l.label, l.amountXaf],
          isSubtotal: l.isSubtotal,
          isGrandTotal: l.isGrandTotal,
        })),
      },
    ],
    lineItems: [],
    notes: 'Rapprochement direct avec les comptes de trésorerie Classe 5 (521 Banques, 522 Mobile Money, 571 Caisses Agences).',
  };
}

export function buildTrialBalancePdfDocument(
  statements: ComputedSyscohadaStatements,
  periodLabel = 'Décembre 2026'
): DocumentTemplatePayload {
  const today = new Date().toISOString().slice(0, 10);
  return {
    kind: 'BALANCE_GENERALE',
    docRef: `BAL6-SYS-2026-12`,
    recipientTitle: 'Chef Comptable, Contrôle de Gestion & Auditeurs',
    recipientSubtitle: 'Balance Générale des Comptes — 6 Colonnes (Classes 1 à 8)',
    subjectLine: `Balance Générale SYSCOHADA 6 Colonnes — ${periodLabel}`,
    issueDate: today,
    validUntilOrPeriod: periodLabel,
    metaFields: [
      { label: 'Comptes Mouvementés', value: `${statements.trialBalance.length} comptes` },
      { label: 'Total Mouvements Débit', value: `${formatAmount(statements.tbTotals.periodDebit)} XAF` },
      { label: 'Total Mouvements Crédit', value: `${formatAmount(statements.tbTotals.periodCredit)} XAF` },
      { label: 'Équilibre Balance', value: statements.tbTotals.closingDebit === statements.tbTotals.closingCredit ? 'ÉQUILIBRÉE (0 XAF)' : 'ÉCART DÉTECTÉ' },
    ],
    structuredTables: [
      {
        title: 'BALANCE GÉNÉRALE DES COMPTES — 6 COLONNES (XAF)',
        headers: ['Compte', 'Intitulé', 'Ouv. Débit', 'Ouv. Crédit', 'Mvt Débit', 'Mvt Crédit', 'Solde Déb.', 'Solde Créd.'],
        alignments: ['center', 'left', 'right', 'right', 'right', 'right', 'right', 'right'],
        rows: [
          ...statements.trialBalance.map((r) => ({
            cells: [
              r.code,
              r.name,
              r.openingDebit,
              r.openingCredit,
              r.periodDebit,
              r.periodCredit,
              r.closingDebit,
              r.closingCredit,
            ],
          })),
          {
            cells: [
              'TOTAL',
              'TOTAUX GÉNÉRAUX BALANCE',
              statements.tbTotals.openingDebit,
              statements.tbTotals.openingCredit,
              statements.tbTotals.periodDebit,
              statements.tbTotals.periodCredit,
              statements.tbTotals.closingDebit,
              statements.tbTotals.closingCredit,
            ],
            isGrandTotal: true,
          },
        ],
      },
    ],
    lineItems: [],
    notes: 'Recommandation d\'impression : Format A4 Paysage (Landscape) pour lisibilité optimale des 6 colonnes.',
  };
}

export function buildGeneralLedgerPdfDocument(
  accounts: SyscohadaGlAccount[],
  journals: SyscohadaJournalEntry[],
  periodLabel = 'Exercice 2026',
  accountFilter = 'ALL'
): DocumentTemplatePayload {
  const today = new Date().toISOString().slice(0, 10);
  const acctMap = new Map(accounts.map((a) => [a.code, a]));
  const posted = journals
    .filter((j) => j.status === 'POSTED')
    .sort((a, b) => a.postingDate.localeCompare(b.postingDate));

  const runningByAcct = new Map<string, number>();
  accounts.forEach((a) => runningByAcct.set(a.code, a.openingDebitXaf - a.openingCreditXaf));

  const rows: StructuredDocumentTable['rows'] = [];
  let sumD = 0;
  let sumC = 0;

  posted.forEach((j) => {
    j.lines.forEach((ln) => {
      const prev = runningByAcct.get(ln.accountCode) ?? 0;
      const next = prev + ln.debitXaf - ln.creditXaf;
      runningByAcct.set(ln.accountCode, next);

      if (accountFilter !== 'ALL' && ln.accountCode !== accountFilter) return;
      sumD += ln.debitXaf;
      sumC += ln.creditXaf;
      rows.push({
        cells: [
          j.postingDate,
          j.journalNo,
          j.journalCode,
          ln.accountCode,
          `${ln.label} (${ln.costCenter})`,
          ln.lettrage || '—',
          ln.debitXaf,
          ln.creditXaf,
          next,
        ],
      });
    });
  });

  rows.push({
    cells: ['TOTAL', `${rows.length} lignes`, '', '', 'TOTAUX EXTRAIT GRAND LIVRE', '', sumD, sumC, sumD - sumC],
    isGrandTotal: true,
  });

  const targetAcct = accountFilter !== 'ALL' ? acctMap.get(accountFilter) : null;

  return {
    kind: 'GRAND_LIVRE',
    docRef: `GL-${accountFilter === 'ALL' ? 'COMPLET' : accountFilter}-2026`,
    recipientTitle: 'Direction Comptable & Commissaire aux Comptes',
    recipientSubtitle: targetAcct
      ? `Extrait Grand Livre — Compte ${targetAcct.code} (${targetAcct.name})`
      : 'Grand Livre Général Chronologique (Toutes Classes 1–8)',
    subjectLine: `Grand Livre Général SYSCOHADA — ${periodLabel}`,
    issueDate: today,
    validUntilOrPeriod: periodLabel,
    metaFields: [
      { label: 'Périmètre Compte', value: targetAcct ? `${targetAcct.code} — ${targetAcct.name}` : 'Tous les comptes (1–8)' },
      { label: 'Écritures Validées', value: `${posted.length} pièces comptables` },
      { label: 'Total Débit Extrait', value: `${formatAmount(sumD)} XAF` },
      { label: 'Total Crédit Extrait', value: `${formatAmount(sumC)} XAF` },
    ],
    structuredTables: [
      {
        title: 'GRAND LIVRE GÉNÉRAL — MOUVEMENTS & SOLDE PROGRESSIF (XAF)',
        headers: ['Date', 'Pièce N°', 'Jrn', 'Compte', 'Libellé & Centre', 'Lettr.', 'Débit', 'Crédit', 'Solde Cum.'],
        alignments: ['center', 'left', 'center', 'center', 'left', 'center', 'right', 'right', 'right'],
        rows,
      },
    ],
    lineItems: [],
    notes: 'Extrait certifié conforme au Grand Livre immuable SYSCOHADA avec lettrage et solde progressif.',
  };
}

export function buildJournalVoucherPdfDocument(
  entry: SyscohadaJournalEntry,
  accounts: SyscohadaGlAccount[]
): DocumentTemplatePayload {
  const acctName = (code: string) => accounts.find((a) => a.code === code)?.name || code;
  const totalD = entry.lines.reduce((s, l) => s + l.debitXaf, 0);
  const totalC = entry.lines.reduce((s, l) => s + l.creditXaf, 0);

  return {
    kind: 'JOURNAL_VOUCHER',
    docRef: entry.journalNo,
    recipientTitle: `Journal Auxiliaire : ${JOURNAL_CODE_LABELS[entry.journalCode]}`,
    recipientSubtitle: `Agence ${entry.branchId} · Origine ${entry.sourceModule} (${entry.sourceDocRef})`,
    subjectLine: entry.description,
    issueDate: entry.postingDate,
    validUntilOrPeriod: `Période fiscale ${entry.periodCode}`,
    metaFields: [
      { label: 'N° Pièce Comptable', value: entry.journalNo },
      { label: 'Statut Validation', value: entry.reversedByNo ? `CONTRE-PASSÉE (${entry.reversedByNo})` : entry.status },
      { label: 'Saisi Par (Maker)', value: entry.makerName },
      { label: 'Approuvé Par (Checker)', value: entry.approverName || 'En attente de visa' },
      { label: 'Total Débit / Crédit', value: `${formatAmount(totalD)} XAF` },
      { label: 'Empreinte SHA-256', value: entry.hashDigest.slice(0, 16) },
    ],
    structuredTables: [
      {
        title: 'DÉTAIL DES IMPUTATIONS COMPTABLES (PARTIE DOUBLE SYSCOHADA)',
        headers: ['Compte', 'Intitulé du Compte', 'Libellé Ligne', 'Analytique', 'Lettr.', 'Débit (XAF)', 'Crédit (XAF)'],
        alignments: ['center', 'left', 'left', 'center', 'center', 'right', 'right'],
        rows: [
          ...entry.lines.map((ln) => ({
            cells: [
              ln.accountCode,
              acctName(ln.accountCode),
              ln.label,
              ln.costCenter,
              ln.lettrage || '—',
              ln.debitXaf,
              ln.creditXaf,
            ],
          })),
          {
            cells: ['TOTAL', 'ÉQUILIBRE PIÈCE COMPTABLE', '', '', '', totalD, totalC],
            isGrandTotal: true,
          },
        ],
      },
    ],
    lineItems: [],
    notes: `Pièce comptable immuable chaînée (Hash précédent : ${entry.prevHashDigest.slice(0, 12)} → Digest : ${entry.hashDigest.slice(0, 16)}). Toute correction requiert une contre-passation officielle.`,
  };
}

export function buildNotesAnnexesPdfDocument(
  statements: ComputedSyscohadaStatements,
  periodLabel = 'Exercice 2026'
): DocumentTemplatePayload {
  const today = new Date().toISOString().slice(0, 10);
  return {
    kind: 'BILAN_SYSCOHADA',
    docRef: `NOTES-ANNEXES-2026`,
    recipientTitle: 'Commissaire aux Comptes, Conseil d\'Administration & DGI',
    recipientSubtitle: 'Notes Annexes Obligatoires N1 à N10 — Acte Uniforme SYSCOHADA Révisé',
    subjectLine: `Notes Annexes aux États Financiers — ${periodLabel}`,
    issueDate: today,
    validUntilOrPeriod: periodLabel,
    metaFields: [
      { label: 'Référentiel', value: 'SYSCOHADA Révisé (Système Normal)' },
      { label: 'Devise & Pays', value: 'XAF · République du Cameroun' },
      { label: 'Total Bilan Net', value: `${formatAmount(statements.totalActifNet)} XAF` },
      { label: 'Résultat Net (XI)', value: `${formatAmount(statements.kpis.resultatNetXaf)} XAF` },
    ],
    structuredTables: [
      {
        title: 'SYNTHÈSE DES NOTES ANNEXES N1 À N10',
        headers: ['Note', 'Thème Réglementaire OHADA', 'Explication & Montant Clé'],
        alignments: ['center', 'left', 'left'],
        rows: [
          { cells: ['N1', 'Principes & Méthodes Comptables', 'Coût historique, amortissement linéaire flotte 7–10 ans, TVA Cameroun 19,25% (17,5% + CAC 10%).'] },
          { cells: ['N2', 'Immobilisations & Amortissements (Cl. 2)', `Actif immobilisé net intégré au Bilan (Matériel transport autocars VIP, bâtiments agences, logiciels ERP).`] },
          { cells: ['N3', 'Créances Clients & Échéancier (411)', 'Comptes entreprises corporate et conventions agences, suivis par balance âgée 0-30 / 31-60 / 61-90 / >90j.'] },
          { cells: ['N4', 'Trésorerie & Équivalents (Cl. 5)', `Trésorerie nette clôture : ${formatAmount(statements.kpis.tresorerieNetteXaf)} XAF (Banques 521, Mobile Money 522, Caisses 571).`] },
          { cells: ['N5', 'Capitaux Propres & Réserves (Cl. 1)', `Capitaux propres : ${formatAmount(statements.bilanPassif.find((l) => l.ref === 'CP')?.netXaf ?? 0)} XAF dont capital social libéré et résultat net de l'exercice.`] },
          { cells: ['N6', 'Emprunts & Dettes Financières (162)', 'Financements flotte autocars auprès des banques CEMAC, échéanciers à jour sans incident.'] },
          { cells: ['N7', 'Dettes Fiscales & Sociales (43/44)', `TVA nette à reverser : ${formatAmount(statements.tvaSummary.tvaNetAPayerXaf)} XAF · Cotisations CNPS (${formatAmount(statements.tvaSummary.cnpsPayableXaf)} XAF) & IRPP déclarés mensuellement.`] },
          { cells: ['N8', 'Chiffre d\'Affaires par Activité (706)', `CA Net ${formatAmount(statements.kpis.chiffreAffairesXaf)} XAF (Billetterie Interurbaine VIP/Classique, Messagerie Colis, Affrètements).`] },
          { cells: ['N9', 'Charges de Personnel & Effectifs (66)', 'Salaires conducteurs, agents guichets, mécaniciens et encadrement + charges patronales CNPS.'] },
          { cells: ['N10', 'Engagements Hors-Bilan & Risques', 'Aucun litige non provisionné susceptible d\'affecter la continuité d\'exploitation.'] },
        ],
      },
    ],
    lineItems: [],
    notes: 'Les présentes notes font partie intégrante des états financiers annuels SYSCOHADA.',
  };
}

export function buildTvaDeclarationPdfDocument(
  statements: ComputedSyscohadaStatements,
  periodLabel = 'Décembre 2026'
): DocumentTemplatePayload {
  const today = new Date().toISOString().slice(0, 10);
  const { tvaCollecteeXaf, tvaDeductibleXaf, tvaNetAPayerXaf, isProvisionXaf } = statements.tvaSummary;

  return {
    kind: 'TVA_DECLARATION',
    docRef: `DGI-TVA-2026-12`,
    recipientTitle: 'Direction Générale des Impôts (DGI) — Centre des Impôts des Moyennes Entreprises',
    recipientSubtitle: 'Déclaration Mensuelle TVA (19,25% = 17,5% + CAC 10%) & Acompte IS',
    subjectLine: `Synthèse Fiscale TVA & Impôts — ${periodLabel}`,
    issueDate: today,
    validUntilOrPeriod: `Échéance légale : 15 du mois suivant (${periodLabel})`,
    metaFields: [
      { label: 'Chiffre d\'Affaires Taxable HT', value: `${formatAmount(statements.kpis.chiffreAffairesXaf)} XAF` },
      { label: 'TVA Collectée (443200)', value: `${formatAmount(tvaCollecteeXaf)} XAF` },
      { label: 'TVA Déductible (445200)', value: `${formatAmount(tvaDeductibleXaf)} XAF` },
      { label: 'TVA Nette à Reverser (444100)', value: `${formatAmount(tvaNetAPayerXaf)} XAF` },
    ],
    structuredTables: [
      {
        title: 'LIQUIDATION TVA CAMEROUN (19,25%) & PROVISION IS',
        headers: ['Ligne DGI', 'Compte OHADA', 'Assiette / Base (XAF)', 'Taux', 'Impôt / Taxe (XAF)'],
        alignments: ['center', 'center', 'right', 'center', 'right'],
        rows: [
          { cells: ['TVA-01', '443200', statements.kpis.chiffreAffairesXaf, '19,25%', tvaCollecteeXaf] },
          { cells: ['TVA-02', '445200', Math.round(tvaDeductibleXaf / 0.1925), '19,25%', -tvaDeductibleXaf] },
          { cells: ['TVA-NET', '444100', statements.kpis.chiffreAffairesXaf, 'Solde', tvaNetAPayerXaf], isSubtotal: true },
          { cells: ['IS-EST', '441000', Math.max(0, statements.kpis.resultatNetXaf), 'Provision', isProvisionXaf] },
          { cells: ['TOTAL', '44xxxx', statements.kpis.chiffreAffairesXaf, '—', tvaNetAPayerXaf + isProvisionXaf], isGrandTotal: true },
        ],
      },
    ],
    lineItems: [],
    notes: 'Document préparatoire à la télédéclaration DGI (Harmony / OTP). Contrôlé par la Balance Générale des comptes 443/444/445.',
  };
}

export function buildProjectionsPdfDocument(
  projections: ProjectionMonthRow[],
  scenarioLabel: string
): DocumentTemplatePayload {
  const today = new Date().toISOString().slice(0, 10);
  const sumRev = projections.reduce((s, p) => s + p.revenueXaf, 0);
  const sumExp = projections.reduce((s, p) => s + p.opexXaf, 0);
  const sumNet = projections.reduce((s, p) => s + p.netIncomeXaf, 0);
  const endCash = projections[projections.length - 1]?.cashBalanceXaf ?? 0;

  return {
    kind: 'FINANCIAL_PROJECTIONS',
    docRef: `PROJ-12M-2027`,
    recipientTitle: 'Comité Exécutif, Conseil d\'Administration & Partenaires Financiers',
    recipientSubtitle: `Modèle Prévisionnel Glissant 12 Mois · Scénario : ${scenarioLabel}`,
    subjectLine: `Projections Financières & Plan de Trésorerie 12 Mois (${scenarioLabel})`,
    issueDate: today,
    validUntilOrPeriod: 'Horizon 12 Mois (Janvier – Décembre 2027)',
    metaFields: [
      { label: 'Chiffre d\'Affaires Projeté', value: `${formatAmount(sumRev)} XAF` },
      { label: 'Charges OPEX Projetées', value: `${formatAmount(sumExp)} XAF` },
      { label: 'Résultat Net Projeté', value: `${formatAmount(sumNet)} XAF` },
      { label: 'Trésorerie Fin d\'Horizon', value: `${formatAmount(endCash)} XAF` },
    ],
    structuredTables: [
      {
        title: 'PLAN PRÉVISIONNEL MENSUEL D\'EXPLOITATION & TRÉSORERIE (XAF)',
        headers: ['Mois', 'CA Projeté', 'OPEX Proj.', 'EBE (EBITDA)', 'Résultat Net', 'Trésorerie Cum.'],
        alignments: ['left', 'right', 'right', 'right', 'right', 'right'],
        rows: [
          ...projections.map((p) => ({
            cells: [
              p.month,
              p.revenueXaf,
              p.opexXaf,
              p.ebitdaXaf,
              p.netIncomeXaf,
              p.cashBalanceXaf,
            ],
          })),
          {
            cells: ['TOTAL 12M', sumRev, sumExp, projections.reduce((s, p) => s + p.ebitdaXaf, 0), sumNet, endCash],
            isGrandTotal: true,
          },
        ],
      },
    ],
    lineItems: [],
    notes: 'Projections calculées à partir de la base comptable réalisée SYSCOHADA 2026 et des hypothèses de croissance / carburant / flotte.',
  };
}

export function buildAuditTrailPdfDocument(
  rows: AuditTrailPrintableRow[],
  filterSummary: string,
  integrityLabel: string
): DocumentTemplatePayload {
  const today = new Date().toISOString().slice(0, 10);
  const denyCount = rows.filter((r) => r.decision === 'DENY' || r.decision === 'ALERT').length;

  return {
    kind: 'AUDIT_TRACEABILITY_REPORT',
    docRef: `AUDIT-TRAIL-${today.replace(/-/g, '')}`,
    recipientTitle: 'Auditeur Interne, Commissaire aux Comptes & Inspection DGI',
    recipientSubtitle: 'Piste d\'Audit Fiable (PAF) — Journal Chronologique & Chaîne Cryptographique SHA-256',
    subjectLine: `Rapport Officiel de Piste d'Audit Comptable (${rows.length} événements tracés)`,
    issueDate: today,
    validUntilOrPeriod: filterSummary,
    metaFields: [
      { label: 'Événements Exportés', value: `${rows.length} entrées` },
      { label: 'Intégrité Chaîne Hash', value: integrityLabel },
      { label: 'Alertes / Refus SoD', value: `${denyCount} événement(s)` },
      { label: 'Fuseau Horodatage', value: 'Africa/Douala (WAT UTC+1)' },
    ],
    structuredTables: [
      {
        title: 'JOURNAL CHRONOLOGIQUE COMPLET DE TRAÇABILITÉ COMPTABLE',
        headers: ['Horodatage', 'ID / Réf', 'Catégorie', 'Acteur (Rôle)', 'Action / Événement', 'Montant', 'Statut', 'Hash'],
        alignments: ['center', 'left', 'center', 'left', 'left', 'right', 'center', 'center'],
        rows: rows.map((r) => ({
          cells: [
            r.timestamp,
            r.entityRef || r.eventId,
            r.category,
            `${r.actor} (${r.role})`,
            `${r.action} — ${r.detail}`,
            r.amountLabel,
            r.decision,
            r.digest.slice(0, 12),
          ],
        })),
      },
    ],
    lineItems: [],
    notes: 'Journal immuable généré automatiquement par le module Comptabilité SYSCOHADA. Recommandation : Format A4 Paysage (Landscape).',
  };
}

export function buildCompleteLiassePdfDocument(
  statements: ComputedSyscohadaStatements,
  periodLabel = 'Exercice Clos Décembre 2026'
): DocumentTemplatePayload {
  const today = new Date().toISOString().slice(0, 10);
  const bilanDoc = buildBilanPdfDocument(statements, periodLabel);
  const cdrDoc = buildCompteResultatPdfDocument(statements, periodLabel);
  const tftDoc = buildCashFlowPdfDocument(statements, periodLabel);
  const tbDoc = buildTrialBalancePdfDocument(statements, periodLabel);
  const notesDoc = buildNotesAnnexesPdfDocument(statements, periodLabel);

  return {
    kind: 'BILAN_SYSCOHADA',
    docRef: `LIASSE-SYSCOHADA-2026`,
    recipientTitle: 'Direction Générale des Impôts (DGI), Conseil d\'Administration & Commissaire aux Comptes',
    recipientSubtitle: 'Liasse Fiscale & Financière Complète — Système Normal SYSCOHADA Révisé',
    subjectLine: `Liasse Financière Complète SYSCOHADA (Bilan, Compte de Résultat, TFT, Balance, Notes Annexes) — ${periodLabel}`,
    issueDate: today,
    validUntilOrPeriod: periodLabel,
    metaFields: [
      { label: 'Total Actif = Passif', value: `${formatAmount(statements.totalActifNet)} XAF` },
      { label: 'Chiffre d\'Affaires Net', value: `${formatAmount(statements.kpis.chiffreAffairesXaf)} XAF` },
      { label: 'Résultat Net (XI)', value: `${formatAmount(statements.kpis.resultatNetXaf)} XAF` },
      { label: 'Trésorerie Nette Clôture', value: `${formatAmount(statements.kpis.tresorerieNetteXaf)} XAF` },
    ],
    structuredTables: [
      ...(bilanDoc.structuredTables || []),
      ...(cdrDoc.structuredTables || []),
      ...(tftDoc.structuredTables || []),
      ...(tbDoc.structuredTables || []),
      ...(notesDoc.structuredTables || []),
    ],
    lineItems: [],
    notes: 'Liasse financière consolidée prête pour dépôt statutaire, audit légal et certification bancaire (Sauts de page automatiques par état).',
  };
}

/**
 * Class-based & singleton DocumentGenerator facade providing a unified API for
 * transforming SYSCOHADA ledger entries and financial summaries into branded PDFs.
 */
export class AccountingDocumentGenerator {
  fromLedgerEntries(
    accounts: SyscohadaGlAccount[],
    journals: SyscohadaJournalEntry[],
    periodLabel = 'Exercice 2026',
    accountFilter = 'ALL'
  ): DocumentTemplatePayload {
    return buildGeneralLedgerPdfDocument(accounts, journals, periodLabel, accountFilter);
  }

  fromJournalEntry(
    entry: SyscohadaJournalEntry,
    accounts: SyscohadaGlAccount[]
  ): DocumentTemplatePayload {
    return buildJournalVoucherPdfDocument(entry, accounts);
  }

  fromFinancialSummary(
    statements: ComputedSyscohadaStatements,
    reportType: FinancialSummaryReportType,
    periodLabel = 'Exercice 2026'
  ): DocumentTemplatePayload {
    switch (reportType) {
      case 'BILAN':
        return buildBilanPdfDocument(statements, periodLabel);
      case 'COMPTE_RESULTAT':
        return buildCompteResultatPdfDocument(statements, periodLabel);
      case 'CASH_FLOW':
        return buildCashFlowPdfDocument(statements, periodLabel);
      case 'TRIAL_BALANCE':
        return buildTrialBalancePdfDocument(statements, periodLabel);
      case 'NOTES_ANNEXES':
        return buildNotesAnnexesPdfDocument(statements, periodLabel);
      case 'TVA_DGI':
        return buildTvaDeclarationPdfDocument(statements, periodLabel);
      case 'COMPLETE_LIASSE':
      default:
        return buildCompleteLiassePdfDocument(statements, periodLabel);
    }
  }

  fromProjections(projections: ProjectionMonthRow[], scenarioLabel: string): DocumentTemplatePayload {
    return buildProjectionsPdfDocument(projections, scenarioLabel);
  }

  fromAuditTrail(
    rows: AuditTrailPrintableRow[],
    filterSummary: string,
    integrityLabel: string
  ): DocumentTemplatePayload {
    return buildAuditTrailPdfDocument(rows, filterSummary, integrityLabel);
  }

  renderOfficialSheetHtml(
    doc: DocumentTemplatePayload,
    branding: CompanyBrandingProfile,
    options?: PdfGenerationOptions
  ) {
    return renderOfficialSheetHtml(doc, branding, options);
  }

  generatePdf(
    doc: DocumentTemplatePayload,
    branding: CompanyBrandingProfile,
    options?: PdfGenerationOptions
  ): Promise<GeneratedDocumentRecord> {
    return generateBrandedPdf(doc, branding, options);
  }

  downloadPrintableArchive(
    doc: DocumentTemplatePayload,
    branding: CompanyBrandingProfile,
    options?: PdfGenerationOptions
  ): Promise<GeneratedDocumentRecord> {
    return downloadStandalonePrintableDocument(doc, branding, options);
  }
}

export const DocumentGenerator = new AccountingDocumentGenerator();
