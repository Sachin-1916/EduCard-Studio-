import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { BookOpen, BookMarked, Phone, User } from 'lucide-react';
import BarcodeSvg from '../BarcodeSvg';
import { DEFAULT_LIBRARY_RULES, formatDisplayDate } from '../../utils/documentDefaults';

export function LibraryCardFront({ data, verifyUrl, cardRef }) {
  return (
    <div
      ref={cardRef}
      className="relative w-[476px] h-[300px] bg-white rounded-xl overflow-hidden border border-emerald-200 shadow-sm flex flex-col justify-between select-none"
      style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
    >
      {/* Decorative circle */}
      <div
        className="absolute -right-10 -bottom-10 w-40 h-40 rounded-full pointer-events-none"
        style={{ backgroundColor: 'rgba(5, 150, 105, 0.07)' }}
      />

      {/* Emerald Green Header */}
      <div
        className="px-4 py-2.5 text-white flex items-center justify-between gap-2"
        style={{
          background: 'linear-gradient(135deg, #064e3b 0%, #059669 100%)',
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {data.instituteLogo ? (
            <img
              src={data.instituteLogo}
              alt="Logo"
              className="w-9 h-9 rounded-md object-contain bg-white p-0.5 shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-md bg-white/15 border border-white/30 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5 text-emerald-200" />
            </div>
          )}
          <div className="min-w-0">
            <h3 className="text-[11px] font-extrabold uppercase tracking-wide leading-tight truncate">
              {data.instituteName || 'APEX INSTITUTE OF COMPUTER EDUCATION'}
            </h3>
            <p className="text-[8.5px] text-emerald-100 tracking-wider uppercase">
              Central Library Member Card
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 border border-emerald-200/40 text-white text-[9px] font-bold uppercase shrink-0">
          <BookMarked className="w-3 h-3" />
          Member
        </span>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 px-4 py-3 flex items-center gap-3.5">
        {/* Photo */}
        <div className="flex flex-col items-center shrink-0">
          <div className="w-[90px] h-[110px] rounded-lg border-2 border-emerald-600 bg-slate-100 overflow-hidden flex items-center justify-center shadow-sm">
            {data.studentPhoto ? (
              <img
                src={data.studentPhoto}
                alt={data.studentName || 'Member'}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center text-slate-400">
                <User className="w-9 h-9" />
                <span className="text-[8px] uppercase mt-0.5">Photo</span>
              </div>
            )}
          </div>
          <span className="mt-1.5 text-[9px] font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            {data.libraryBarcode || 'LIB-2026-8841'}
          </span>
        </div>

        {/* Member Info */}
        <div className="flex-1 min-w-0 space-y-1.5">
          <div>
            <p className="text-[8.5px] uppercase font-bold tracking-wider text-emerald-700">
              Member Name
            </p>
            <h4 className="text-[16px] font-extrabold text-slate-900 leading-tight truncate">
              {data.studentName || 'Aarav Sharma'}
            </h4>
          </div>

          <div>
            <p className="text-[8.5px] uppercase font-semibold text-slate-400">
              Course / Department
            </p>
            <p className="text-[11px] font-bold text-slate-800 leading-snug line-clamp-2">
              {data.course || 'Advance Diploma in Computer Application (ADCA)'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="text-[8.5px] uppercase font-semibold text-slate-400">
                Member ID
              </p>
              <p className="text-[10.5px] font-mono font-bold text-emerald-800 truncate">
                {data.libraryBarcode || data.uniqueId || 'LIB-2026-8841'}
              </p>
            </div>
            <div>
              <p className="text-[8.5px] uppercase font-semibold text-slate-400">
                Roll No
              </p>
              <p className="text-[10.5px] font-mono font-bold text-slate-800 truncate">
                {data.rollNo || 'APEX-2026-0418'}
              </p>
            </div>
          </div>

          {/* Highlighted Book Issue Limit Badge */}
          <div className="pt-0.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-600 text-white text-[10px] font-bold tracking-wide shadow-sm">
              <BookOpen className="w-3 h-3" />
              Book Issue Limit: Max 2 Books
            </span>
          </div>
        </div>

        {/* QR Code */}
        <div className="flex flex-col items-center justify-center shrink-0 bg-white border border-emerald-200 rounded-lg p-1.5 shadow-sm">
          <QRCodeSVG
            value={verifyUrl}
            size={68}
            level="M"
            bgColor="#ffffff"
            fgColor="#065f46"
          />
          <span className="text-[7.5px] font-bold text-emerald-700 uppercase mt-1">
            Verify ID
          </span>
        </div>
      </div>

      {/* Footer Strip */}
      <div className="px-4 py-1.5 bg-emerald-50 border-t border-emerald-100 flex items-center justify-between text-[9px] text-emerald-900 font-medium">
        <span>Issued: {formatDisplayDate(data.issueDate)}</span>
        <span className="font-bold text-emerald-800">
          Valid Upto: {formatDisplayDate(data.validUpto)}
        </span>
      </div>
    </div>
  );
}

export function LibraryCardBack({ data, cardRef }) {
  const rulesText = (data.libraryRules || DEFAULT_LIBRARY_RULES)
    .split('\n')
    .filter((line) => line.trim());

  return (
    <div
      ref={cardRef}
      className="relative w-[476px] h-[300px] bg-white rounded-xl overflow-hidden border border-emerald-200 shadow-sm flex flex-col justify-between select-none"
      style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
    >
      {/* Emerald Back Header */}
      <div
        className="px-4 py-2 text-white flex items-center justify-between"
        style={{
          background: 'linear-gradient(135deg, #064e3b 0%, #059669 100%)',
        }}
      >
        <span className="text-[11px] font-extrabold uppercase tracking-[0.14em]">
          LIBRARY RULES &amp; RETURN LOG
        </span>
        <span className="inline-flex items-center gap-1 text-[9.5px] font-bold text-emerald-100">
          <Phone className="w-3 h-3" />
          {data.emergencyContact || '+91 98765 43210'}
        </span>
      </div>

      {/* Body */}
      <div className="flex-1 px-4 py-2 flex flex-col justify-between gap-1.5">
        {/* Library Rules */}
        <div>
          <p className="text-[8.5px] font-bold uppercase tracking-wider text-emerald-800 mb-0.5">
            Rules &amp; Terms of Borrowing
          </p>
          <ul className="space-y-0.5 text-[9px] text-slate-700 leading-tight">
            {rulesText.slice(0, 4).map((rule, idx) => (
              <li key={idx} className="truncate">
                {rule}
              </li>
            ))}
          </ul>
        </div>

        {/* Return Stamp Placeholder Boxes */}
        <div>
          <p className="text-[8px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Issue &amp; Return Stamp Log
          </p>
          <div className="grid grid-cols-4 gap-1.5">
            {['Book 1 Issue', 'Book 1 Return', 'Book 2 Issue', 'Book 2 Return'].map(
              (label) => (
                <div
                  key={label}
                  className="h-11 rounded border border-dashed border-emerald-400 bg-emerald-50/40 flex flex-col items-center justify-between py-1 px-1"
                >
                  <span className="text-[7px] font-bold uppercase text-emerald-800">
                    {label}
                  </span>
                  <span className="text-[7px] text-slate-400">Date / Stamp</span>
                </div>
              )
            )}
          </div>
        </div>

        {/* Barcode + Librarian Signature */}
        <div className="flex items-end justify-between gap-3 pt-1 border-t border-slate-200">
          <div className="bg-white border border-slate-200 rounded px-1.5 py-0.5 max-w-[235px]">
            <BarcodeSvg
              value={data.libraryBarcode || 'LIB-2026-8841'}
              height={26}
              barColor="#064e3b"
            />
          </div>

          <div className="flex flex-col items-center min-w-[125px]">
            <div className="h-8 flex items-end justify-center">
              {data.principalSignature ? (
                <img
                  src={data.principalSignature}
                  alt="Librarian Signature"
                  className="max-h-8 max-w-[110px] object-contain"
                />
              ) : (
                <span
                  className="text-sm text-emerald-900 italic"
                  style={{ fontFamily: '"Brush Script MT", Georgia, serif' }}
                >
                  S. K. Tiwari
                </span>
              )}
            </div>
            <div className="w-32 border-t border-slate-700 text-center pt-0.5">
              <p className="text-[8px] font-bold uppercase text-slate-700">
                Chief Librarian Sign
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LibraryCard({
  data,
  verifyUrl,
  showFront = true,
  showBack = true,
  frontRef,
  backRef,
}) {
  return (
    <div className="flex flex-wrap gap-6 justify-center items-start">
      {showFront && <LibraryCardFront data={data} verifyUrl={verifyUrl} cardRef={frontRef} />}
      {showBack && <LibraryCardBack data={data} cardRef={backRef} />}
    </div>
  );
}
