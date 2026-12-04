import React from 'react';
import QRCode from 'qrcode';
import {
  AgencyLetterheadConfig,
  OfficialLetterheadBanner,
  OfficialStampAndSignatureBlock,
} from '../ui/SharedPrimitives';
import { buildVerifyUrl } from '../ui/QrCodeDisplay';
import { LocaleCode, formatXaf } from '../../i18n/translations';
import { canSeeRestrictedSalary } from '../../auth/rbacEngine';
import { Printer, Download, ShieldCheck, X, FileText } from 'lucide-react';

export type DocumentTemplateKind =
  | 'QUOTATION'
  | 'PROFORMA_INVOICE'
  | 'PURCHASE_ORDER'
  | 'EMPLOYMENT_CONTRACT'
  | 'PAYSLIP'
  | 'PROJECT_CHARTER'
  | 'PARCEL_WAYBILL'
  | 'SAFETY_CERTIFICATE'
  | 'BOARDING_PASS'
  | 'TRIP_MANIFEST'
  | 'FILLED_FORM';

export interface DocumentTemplatePayload {
  kind: DocumentTemplateKind;
  docRef: string;
  recipientTitle: string;
  recipientSubtitle?: string;
  subjectLine: string;
  issueDate: string;
  validUntilOrPeriod?: string;
  lineItems: { description: string; qty: number; unitPriceXaf: number; totalXaf: number }[];
  notes?: string;
  metaFields?: { label: string; value: string }[];
  confidentialSalaryAmountXaf?: number;
  isSelfServiceOwnDoc?: boolean;
}

export function triggerCleanDocumentPrint() {
  const sheetNode = document.getElementById('cam-official-doc-sheet');
  if (!sheetNode) {
    document.body.classList.add('printing-document-modal');
    const cleanupFallback = () => {
      document.body.classList.remove('printing-document-modal');
      window.removeEventListener('afterprint', cleanupFallback);
    };
    window.addEventListener('afterprint', cleanupFallback);
    window.print();
    setTimeout(cleanupFallback, 1500);
    return;
  }

  const existingStage = document.getElementById('cam-doc-print-stage');
  if (existingStage) existingStage.remove();

  const stage = document.createElement('div');
  stage.id = 'cam-doc-print-stage';
  stage.className = 'printable-doc-stage hidden';
  const clone = sheetNode.cloneNode(true) as HTMLElement;
  clone.removeAttribute('id');
  stage.appendChild(clone);
  document.body.appendChild(stage);
  document.body.classList.add('printing-document-modal');

  const cleanup = () => {
    document.body.classList.remove('printing-document-modal');
    stage.remove();
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.print();
  setTimeout(cleanup, 1500);
}

export function triggerInlineReceiptPrint(targetEl?: HTMLElement | null) {
  const receiptNode = targetEl || (document.querySelector('.print-receipt') as HTMLElement | null);
  if (!receiptNode) {
    triggerCleanDocumentPrint();
    return;
  }
  const existingStage = document.getElementById('cam-inline-print-stage');
  if (existingStage) existingStage.remove();

  const stage = document.createElement('div');
  stage.id = 'cam-inline-print-stage';
  stage.className = 'printable-inline-stage hidden';
  const clone = receiptNode.cloneNode(true) as HTMLElement;
  stage.appendChild(clone);
  document.body.appendChild(stage);
  document.body.classList.add('printing-inline-receipt');

  const cleanup = () => {
    document.body.classList.remove('printing-inline-receipt');
    stage.remove();
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.print();
  setTimeout(cleanup, 1500);
}

const KIND_LABELS: Record<DocumentTemplateKind, string> = {
  QUOTATION: 'Commercial Quotation (Devis)',
  PROFORMA_INVOICE: 'Proforma Invoice (Facture Proforma)',
  PURCHASE_ORDER: 'Supplier Purchase Order (Bon de Commande)',
  EMPLOYMENT_CONTRACT: 'Employment Contract (Contrat de Travail CDI)',
  PAYSLIP: 'Monthly Certified Payslip (Bulletin de Paie)',
  PROJECT_CHARTER: 'Capital Project Charter & Budget Sheet',
  PARCEL_WAYBILL: 'Official Parcel Custody Waybill',
  SAFETY_CERTIFICATE: 'Fleet Safety & Roadworthiness Release Certificate',
  BOARDING_PASS: 'Interurban Passenger Boarding Pass & E-Ticket',
  TRIP_MANIFEST: 'Official Departure Crew & Passenger Manifest',
  FILLED_FORM: 'Certified Operational Form Submission',
};

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const DocumentTemplateModal: React.FC<{
  open: boolean;
  doc: DocumentTemplatePayload | null;
  letterhead: AgencyLetterheadConfig;
  roleCode: string;
  locale: LocaleCode;
  onClose: () => void;
  onVerifyQr: (docRef: string, docType: string) => void;
}> = ({ open, doc, letterhead, roleCode, locale, onClose, onVerifyQr }) => {
  if (!open || !doc) return null;

  const isConfidentialSalary = doc.kind === 'PAYSLIP' || doc.kind === 'EMPLOYMENT_CONTRACT';
  const salaryAllowed = canSeeRestrictedSalary(roleCode) || Boolean(doc.isSelfServiceOwnDoc);
  const subtotal = doc.lineItems.reduce((s, li) => s + li.totalXaf, 0);
  const verifyUrl = buildVerifyUrl(doc.docRef, doc.kind);

  const handleDownloadSnapshot = async () => {
    let qrDataUrl = '';
    try {
      qrDataUrl = await QRCode.toDataURL(verifyUrl, {
        width: 180,
        margin: 1,
        color: { dark: '#0F172A', light: '#FFFFFF' },
      });
    } catch {
      qrDataUrl = '';
    }

    const logoBlock = letterhead.logoUrl
      ? `<img src="${letterhead.logoUrl}" alt="Logo" style="width:62px;height:62px;object-fit:contain;border:1px solid #CBD5E1;border-radius:4px;padding:4px;background:#fff;" />`
      : `<div style="width:62px;height:62px;background:#17446B;color:#fff;border-radius:6px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:18px;">CT</div>`;

    const metaHtml =
      doc.metaFields && doc.metaFields.length > 0
        ? `<div class="doc-meta-grid">${doc.metaFields
            .map(
              (mf) =>
                `<div class="doc-meta-cell"><span style="color:#475569;">${escapeHtml(mf.label)}</span><strong style="color:#0F172A;text-align:right;">${escapeHtml(mf.value)}</strong></div>`
            )
            .join('')}</div>`
        : '';

    const stampHtml = letterhead.stampUrl
      ? `<img src="${letterhead.stampUrl}" alt="Stamp" style="height:78px;width:136px;object-fit:contain;border:1px solid #CBD5E1;border-radius:4px;padding:4px;background:#fff;" />`
      : `<div style="border:1px dashed #17446B;padding:10px 14px;border-radius:4px;display:inline-block;color:#17446B;font-weight:700;font-size:10px;text-align:center;width:190px;"><div>${escapeHtml(letterhead.stampText)}</div><div style="color:#475569;font-weight:400;margin-top:3px;">${escapeHtml(letterhead.city)}</div></div>`;

    const sigHtml = letterhead.signatureUrl
      ? `<img src="${letterhead.signatureUrl}" alt="Signature" style="height:54px;width:180px;object-fit:contain;border-bottom:1px solid #0F172A;padding-bottom:4px;background:#fff;" />`
      : `<div style="font-style:italic;font-family:Georgia,serif;color:#17446B;font-size:16px;border-bottom:1px solid #0F172A;padding-bottom:4px;width:210px;text-align:right;">${escapeHtml(letterhead.signatureName)}</div>`;

    const html = [
      '<!doctype html><html><head><meta charset="utf-8">',
      `<title>${escapeHtml(doc.docRef)} - ${escapeHtml(KIND_LABELS[doc.kind])}</title>`,
      '<style>',
      '@page{size:A4 portrait;margin:12mm;}',
      '*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;}',
      'body{font-family:Arial,Helvetica,sans-serif;padding:24px;color:#0F172A;background:#FFFFFF;font-size:13px;line-height:1.45;max-width:794px;margin:0 auto;}',
      '.doc-header-grid{display:grid;grid-template-columns:1fr auto;gap:20px;align-items:start;padding-bottom:14px;border-bottom:2px solid #17446B;margin-bottom:16px;}',
      '.doc-party-grid{display:grid;grid-template-columns:1fr 1fr;border:1px solid #CBD5E1;margin-bottom:14px;}',
      '.doc-party-cell{padding:12px 14px;}',
      '.doc-party-cell+.doc-party-cell{border-left:1px solid #CBD5E1;}',
      '.doc-subject{border-top:1px solid #17446B;border-bottom:1px solid #CBD5E1;padding:10px 0;margin-bottom:14px;}',
      '.doc-meta-grid{display:grid;grid-template-columns:1fr 1fr;border-top:1px solid #CBD5E1;border-left:1px solid #CBD5E1;margin-bottom:16px;}',
      '.doc-meta-cell{padding:8px 12px;border-right:1px solid #CBD5E1;border-bottom:1px solid #CBD5E1;display:flex;justify-content:space-between;gap:12px;font-size:12px;}',
      'table{width:100%;border-collapse:collapse;margin:14px 0;font-size:12px;}',
      'thead{display:table-header-group;}tfoot{display:table-footer-group;}tr{break-inside:avoid;}',
      'th,td{border:1px solid #CBD5E1;padding:9px 12px;text-align:left;color:#0F172A;}',
      'th{background:#F1F5F9;color:#0F172A;font-weight:700;}',
      '.doc-signatory-grid{display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:end;margin-top:20px;padding-top:16px;border-top:1px solid #CBD5E1;break-inside:avoid;}',
      '</style>',
      '</head><body>',
      '<div class="doc-header-grid">',
      `<div style="display:flex;gap:14px;align-items:flex-start;">${logoBlock}<div style="font-size:11px;line-height:1.4;"><div style="font-size:17px;font-weight:700;color:#17446B;margin-bottom:2px;">${escapeHtml(letterhead.agencyName)}</div><div style="color:#475569;">${escapeHtml(letterhead.slogan || '')}</div><div style="color:#475569;">${escapeHtml(letterhead.poBox)} · ${escapeHtml(letterhead.city)}</div><div style="color:#475569;">Tel: ${escapeHtml(letterhead.phone)} · Email: ${escapeHtml(letterhead.email)}</div><div style="font-weight:600;color:#0F172A;margin-top:2px;">NIU: ${escapeHtml(letterhead.niuTaxId)} · RCCM: ${escapeHtml(letterhead.rccmNumber)}</div></div></div>`,
      `<div style="display:flex;gap:14px;align-items:flex-start;"><div style="text-align:right;"><div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#17446B;">${escapeHtml(KIND_LABELS[doc.kind])}</div><div style="font-family:monospace;font-size:12px;font-weight:700;margin-top:3px;">Ref: ${escapeHtml(doc.docRef)}</div><div style="font-size:10px;color:#475569;margin-top:2px;">Authentic QR Record</div></div>${qrDataUrl ? `<img src="${qrDataUrl}" width="76" height="76" alt="QR" style="border:1px solid #CBD5E1;padding:3px;border-radius:4px;" />` : ''}</div>`,
      '</div>',
      '<div class="doc-party-grid">',
      `<div class="doc-party-cell"><div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#475569;margin-bottom:4px;">Prepared For / Addressee</div><div style="font-size:14px;font-weight:700;color:#0F172A;">${escapeHtml(doc.recipientTitle)}</div>${doc.recipientSubtitle ? `<div style="font-size:11px;color:#475569;margin-top:2px;">${escapeHtml(doc.recipientSubtitle)}</div>` : ''}</div>`,
      `<div class="doc-party-cell" style="text-align:right;"><div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#475569;margin-bottom:4px;">Issuance &amp; Registry</div><div style="font-size:12px;">Issued: <strong>${escapeHtml(doc.issueDate)}</strong></div>${doc.validUntilOrPeriod ? `<div style="font-size:12px;margin-top:2px;">Validity / Period: <strong>${escapeHtml(doc.validUntilOrPeriod)}</strong></div>` : ''}<div style="font-size:11px;font-weight:600;color:#176448;margin-top:4px;">Status: Authentic &amp; QR Registered</div></div>`,
      '</div>',
      `<div class="doc-subject"><div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#475569;margin-bottom:2px;">Subject / Object</div><div style="font-size:14px;font-weight:700;color:#0F172A;">${escapeHtml(doc.subjectLine)}</div></div>`,
      metaHtml,
      doc.lineItems.length > 0 && (!isConfidentialSalary || salaryAllowed)
        ? `<table><thead><tr><th>Description</th><th style="text-align:right">Qty</th><th style="text-align:right">Unit (XAF)</th><th style="text-align:right">Total (XAF)</th></tr></thead><tbody>${doc.lineItems
            .map(
              (li) =>
                `<tr><td>${escapeHtml(li.description)}</td><td style="text-align:right">${li.qty}</td><td style="text-align:right">${li.unitPriceXaf.toLocaleString()}</td><td style="text-align:right"><strong>${li.totalXaf.toLocaleString()}</strong></td></tr>`
            )
            .join('')}</tbody><tfoot><tr style="background:#F8FAFC;font-weight:700;"><td colspan="3" style="text-align:right;border-top:2px solid #17446B;">Total Document Amount (XAF)</td><td style="text-align:right;border-top:2px solid #17446B;color:#17446B;">${subtotal.toLocaleString()} XAF</td></tr></tfoot></table>`
        : '',
      doc.notes
        ? `<div style="border-top:1px solid #CBD5E1;padding-top:10px;margin-top:12px;font-size:12px;color:#475569;"><strong style="color:#0F172A;">Terms &amp; Notes:</strong> ${escapeHtml(doc.notes)}</div>`
        : '',
      `<div class="doc-signatory-grid"><div><div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#475569;margin-bottom:6px;">Official Agency Stamp</div>${stampHtml}</div><div style="display:flex;flex-direction:column;align-items:flex-end;text-align:right;"><div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#475569;margin-bottom:6px;">Authorized Signature</div>${sigHtml}<div style="font-size:12px;font-weight:700;margin-top:4px;">${escapeHtml(letterhead.signatureName)}</div><div style="font-size:11px;color:#475569;">${escapeHtml(letterhead.signatureTitle)}</div></div></div>`,
      `<div style="margin-top:16px;padding-top:8px;border-top:1px solid #E2E8F0;font-size:10px;color:#475569;display:flex;justify-content:space-between;gap:12px;"><span>Verify document authenticity via QR scan or registry URL:</span><a href="${verifyUrl}" style="color:#17446B;">${escapeHtml(verifyUrl)}</a></div>`,
      '</body></html>',
    ].join('');
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.docRef.toLowerCase()}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="doc-template-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 bg-[#0F172A]/60 z-50 flex items-center justify-center p-2 sm:p-4 printable-document-overlay"
    >
      <div className="bg-[#E2E8F0] border border-[#CBD5E1] rounded-[10px] max-w-[920px] w-full max-h-[94vh] flex flex-col overflow-hidden">
        <div className="bg-white border-b border-[#CBD5E1] px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0 no-print">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="w-5 h-5 text-[#17446B] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2 id="doc-template-modal-title" className="text-sm sm:text-base font-bold text-[#0F172A] truncate">
                {KIND_LABELS[doc.kind]}
              </h2>
              <div className="text-xs text-[#475569] tabular-nums">A4 Print-Exact Preview · Ref {doc.docRef}</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onVerifyQr(doc.docRef, doc.kind);
              }}
              className="erp-btn-secondary min-h-[40px] px-3 text-xs inline-flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4 text-[#176448]" aria-hidden="true" />
              <span>Verify QR</span>
            </button>
            <button
              type="button"
              onClick={() => void handleDownloadSnapshot()}
              className="erp-btn-secondary min-h-[40px] px-3 text-xs inline-flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download File</span>
            </button>
            <button
              type="button"
              onClick={triggerCleanDocumentPrint}
              className="erp-btn-primary min-h-[40px] px-4 text-xs inline-flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>Print / Save Exact PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close document preview"
              className="erp-btn-secondary min-h-[40px] px-3 text-xs inline-flex items-center gap-1"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Close</span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 sm:p-6 bg-[#E2E8F0]">
          <article id="cam-official-doc-sheet" className="official-doc-sheet space-y-4">
            <OfficialLetterheadBanner
              config={letterhead}
              docRef={doc.docRef}
              docType={doc.kind}
              docTitle={KIND_LABELS[doc.kind]}
              onVerifyQr={(r, tp) => {
                onClose();
                onVerifyQr(r, tp);
              }}
            />

            <div className="doc-party-grid doc-keep-together">
              <div className="doc-party-cell space-y-0.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#475569]">
                  Prepared For / Addressee
                </div>
                <div className="text-[14px] font-bold text-[#0F172A]">{doc.recipientTitle}</div>
                {doc.recipientSubtitle && (
                  <div className="text-[11px] text-[#475569]">{doc.recipientSubtitle}</div>
                )}
              </div>
              <div className="doc-party-cell text-right space-y-0.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#475569]">
                  Issuance &amp; Registry
                </div>
                <div className="text-[12px] text-[#0F172A]">
                  Issued: <strong className="tabular-nums">{doc.issueDate}</strong>
                </div>
                {doc.validUntilOrPeriod && (
                  <div className="text-[12px] text-[#0F172A]">
                    Validity / Period: <strong className="tabular-nums">{doc.validUntilOrPeriod}</strong>
                  </div>
                )}
                <div className="text-[11px] font-semibold text-[#176448]">
                  Status: Authentic · QR Registered
                </div>
              </div>
            </div>

            <div className="border-t border-b border-[#17446B]/40 py-2.5 doc-keep-together">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#475569]">
                Subject / Object
              </div>
              <div className="text-[14px] font-bold text-[#0F172A] mt-0.5">{doc.subjectLine}</div>
            </div>

            {doc.metaFields && doc.metaFields.length > 0 && (
              <div className="doc-meta-grid doc-keep-together">
                {doc.metaFields.map((mf) => (
                  <div key={mf.label} className="doc-meta-cell">
                    <span className="text-[#475569]">{mf.label}</span>
                    <strong className="text-[#0F172A] text-right tabular-nums">{mf.value}</strong>
                  </div>
                ))}
              </div>
            )}

            {isConfidentialSalary && !salaryAllowed ? (
              <div className="p-3.5 border border-[#CBD5E1] bg-[#F8FAFC] text-[12px] text-[#7A4600] font-semibold doc-keep-together">
                Compensation figures are restricted to HR Manager, Payroll Officer, or the signed-in Employee viewing their own statement.
              </div>
            ) : (
              doc.lineItems.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[12px] border-collapse">
                    <thead>
                      <tr className="bg-[#F1F5F9] text-[#0F172A]">
                        <th className="border border-[#CBD5E1] px-3 py-2 font-bold">Line Item / Description</th>
                        <th className="border border-[#CBD5E1] px-3 py-2 font-bold text-right">Qty</th>
                        <th className="border border-[#CBD5E1] px-3 py-2 font-bold text-right">Unit (XAF)</th>
                        <th className="border border-[#CBD5E1] px-3 py-2 font-bold text-right">Total (XAF)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {doc.lineItems.map((li, idx) => (
                        <tr key={idx} className={idx % 2 === 1 ? 'bg-[#F8FAFC]' : 'bg-white'}>
                          <td className="border border-[#CBD5E1] px-3 py-2 font-medium text-[#0F172A]">
                            {li.description}
                          </td>
                          <td className="border border-[#CBD5E1] px-3 py-2 text-right tabular-nums text-[#0F172A]">
                            {li.qty}
                          </td>
                          <td className="border border-[#CBD5E1] px-3 py-2 text-right tabular-nums text-[#0F172A]">
                            {formatXaf(li.unitPriceXaf, locale)}
                          </td>
                          <td className="border border-[#CBD5E1] px-3 py-2 text-right tabular-nums font-bold text-[#0F172A]">
                            {formatXaf(li.totalXaf, locale)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-[#F8FAFC] font-bold text-[13px]">
                        <td
                          colSpan={3}
                          className="border border-[#CBD5E1] border-t-2 border-t-[#17446B] px-3 py-2.5 text-right text-[#0F172A]"
                        >
                          Total Document Amount (XAF)
                        </td>
                        <td className="border border-[#CBD5E1] border-t-2 border-t-[#17446B] px-3 py-2.5 text-right tabular-nums text-[#17446B]">
                          {formatXaf(subtotal, locale)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )
            )}

            {doc.notes && (
              <div className="border-t border-[#CBD5E1] pt-2.5 text-[12px] text-[#475569] doc-keep-together">
                <strong className="text-[#0F172A]">Terms &amp; Notes: </strong>
                {doc.notes}
              </div>
            )}

            <OfficialStampAndSignatureBlock config={letterhead} />

            <div className="pt-2.5 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#475569] doc-keep-together">
              <span>Digital Registry Verification URL:</span>
              <span className="font-mono text-[#17446B] break-all">{verifyUrl}</span>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};
