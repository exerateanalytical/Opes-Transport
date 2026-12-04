import React from 'react';
import {
  AgencyLetterheadConfig,
  OfficialLetterheadBanner,
  OfficialStampAndSignatureBlock,
  StatusLabel,
} from '../ui/SharedPrimitives';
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
  | 'SAFETY_CERTIFICATE';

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
}

export function triggerCleanDocumentPrint() {
  document.body.classList.add('printing-document-modal');
  const cleanup = () => {
    document.body.classList.remove('printing-document-modal');
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.print();
  setTimeout(cleanup, 1200);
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
};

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
  const salaryAllowed = canSeeRestrictedSalary(roleCode);
  const subtotal = doc.lineItems.reduce((s, li) => s + li.totalXaf, 0);

  const handleDownloadSnapshot = () => {
    const html = [
      '<!doctype html><html><head><meta charset="utf-8">',
      `<title>${doc.docRef} - ${KIND_LABELS[doc.kind]}</title>`,
      '<style>body{font-family:Arial,sans-serif;padding:24px;color:#172B3A}table{width:100%;border-collapse:collapse;margin:16px 0}th,td{border:1px solid #D6DFE7;padding:8px;text-align:left}th{background:#EDF2F6}</style>',
      '</head><body>',
      `<h2>${letterhead.agencyName}</h2>`,
      `<p>${letterhead.poBox} · ${letterhead.city} · Tel: ${letterhead.phone} · NIU: ${letterhead.niuTaxId}</p>`,
      `<hr/><h3>${KIND_LABELS[doc.kind]} — Ref: ${doc.docRef}</h3>`,
      `<p><strong>Recipient:</strong> ${doc.recipientTitle}</p>`,
      `<p><strong>Subject:</strong> ${doc.subjectLine}</p>`,
      doc.lineItems.length > 0 && (!isConfidentialSalary || salaryAllowed)
        ? `<table><thead><tr><th>Description</th><th>Qty</th><th>Unit (XAF)</th><th>Total (XAF)</th></tr></thead><tbody>${doc.lineItems
            .map(
              (li) =>
                `<tr><td>${li.description}</td><td>${li.qty}</td><td>${li.unitPriceXaf}</td><td>${li.totalXaf}</td></tr>`
            )
            .join('')}</tbody></table>`
        : '',
      `<p><em>${letterhead.stampText} — Signed: ${letterhead.signatureName}</em></p>`,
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
      className="fixed inset-0 bg-[#172B3A]/45 z-50 flex items-center justify-center p-4 printable-document-overlay"
    >
      <div className="bg-white border border-[#D6DFE7] rounded-[12px] max-w-4xl w-full max-h-[92vh] overflow-y-auto printable-document-sheet">
        <div className="sticky top-0 bg-[#EDF2F6] border-b border-[#D6DFE7] px-5 py-3 flex flex-wrap items-center justify-between gap-3 z-10 no-print">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#17446B]" aria-hidden="true" />
            <h2 id="doc-template-modal-title" className="text-base font-bold text-[#172B3A]">
              {KIND_LABELS[doc.kind]}
            </h2>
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
              onClick={handleDownloadSnapshot}
              className="erp-btn-secondary min-h-[40px] px-3 text-xs inline-flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={triggerCleanDocumentPrint}
              className="erp-btn-primary min-h-[40px] px-4 text-xs inline-flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>Print Clean Copy</span>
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

        <div className="p-6 sm:p-8 space-y-6 bg-white">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#F6F8FA] border border-[#D6DFE7] rounded-[8px] p-4 printable-section-keep">
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase text-[#465A69]">Prepared For</div>
              <div className="font-bold text-[#172B3A]">{doc.recipientTitle}</div>
              {doc.recipientSubtitle && <div className="text-xs text-[#465A69]">{doc.recipientSubtitle}</div>}
            </div>
            <div className="space-y-1 sm:text-right">
              <div className="text-xs font-bold uppercase text-[#465A69]">Document Details</div>
              <div className="text-xs text-[#172B3A]">
                Issued: <strong className="tabular-nums">{doc.issueDate}</strong>
              </div>
              {doc.validUntilOrPeriod && (
                <div className="text-xs text-[#172B3A]">
                  Period / Validity: <strong className="tabular-nums">{doc.validUntilOrPeriod}</strong>
                </div>
              )}
              <div className="pt-1">
                <StatusLabel tone="success" label="QR Authenticated" />
              </div>
            </div>
          </div>

          <div className="text-sm font-semibold text-[#172B3A] border-l-4 border-[#17446B] pl-3 py-1">
            {doc.subjectLine}
          </div>

          {doc.metaFields && doc.metaFields.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs printable-section-keep">
              {doc.metaFields.map((mf) => (
                <div key={mf.label} className="border border-[#D6DFE7] rounded-[6px] p-3 flex justify-between gap-2">
                  <span className="text-[#465A69]">{mf.label}</span>
                  <strong className="text-[#172B3A] text-right">{mf.value}</strong>
                </div>
              ))}
            </div>
          )}

          {isConfidentialSalary && !salaryAllowed ? (
            <div className="p-4 bg-[#FFF4DB] border border-[#E8CF96] rounded-[8px] text-sm text-[#7A4600] font-semibold">
              Compensation figures are restricted to HR Manager and Payroll Officer roles. Contact Payroll to view salary details.
            </div>
          ) : (
            doc.lineItems.length > 0 && (
              <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] printable-section-keep">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#EDF2F6] text-[#465A69]">
                    <tr>
                      <th className="p-3 font-semibold">Line Item / Description</th>
                      <th className="p-3 font-semibold text-right">Qty</th>
                      <th className="p-3 font-semibold text-right">Unit Amount</th>
                      <th className="p-3 font-semibold text-right">Total (XAF)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDF2F6]">
                    {doc.lineItems.map((li, idx) => (
                      <tr key={idx}>
                        <td className="p-3 font-medium text-[#172B3A]">{li.description}</td>
                        <td className="p-3 text-right tabular-nums">{li.qty}</td>
                        <td className="p-3 text-right tabular-nums">{formatXaf(li.unitPriceXaf, locale)}</td>
                        <td className="p-3 text-right tabular-nums font-bold">{formatXaf(li.totalXaf, locale)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-[#EDF2F6] font-bold text-sm">
                      <td colSpan={3} className="p-3 text-right">Total Document Amount (XAF)</td>
                      <td className="p-3 text-right tabular-nums text-[#17446B]">{formatXaf(subtotal, locale)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )
          )}

          {doc.notes && (
            <div className="text-xs text-[#465A69] bg-[#F6F8FA] border border-[#D6DFE7] rounded-[6px] p-3 printable-section-keep">
              <strong className="text-[#172B3A]">Terms & Notes: </strong>
              {doc.notes}
            </div>
          )}

          <OfficialStampAndSignatureBlock config={letterhead} />
        </div>
      </div>
    </div>
  );
};
