import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { BadgeCheck, Droplet, Phone, ShieldCheck, User } from 'lucide-react';
import BarcodeSvg from '../BarcodeSvg';
import { DEFAULT_ID_RULES, formatDisplayDate } from '../../utils/documentDefaults';

export function StudentCardFront({ data, verifyUrl, cardRef }) {
  return (
    <div
      ref={cardRef}
      className="relative w-[476px] h-[300px] bg-white rounded-xl overflow-hidden border border-indigo-200 shadow-sm flex flex-col justify-between select-none"
      style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
    >
      {/* Subtle geometric background accent */}
      <div
        className="absolute -right-12 -bottom-12 w-44 h-44 rounded-full pointer-events-none"
        style={{ backgroundColor: 'rgba(79, 70, 229, 0.06)' }}
      />

      {/* Indigo Header */}
      <div
        className="px-4 py-2.5 text-white flex items-center justify-between gap-2"
        style={{
          background: 'linear-gradient(135deg, #312e81 0%, #4338ca 100%)',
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
              <ShieldCheck className="w-5 h-5 text-amber-300" />
            </div>
          )}
          <div className="min-w-0">
            <h3 className="text-[11px] font-extrabold uppercase tracking-wide leading-tight truncate">
              {data.instituteName || 'APEX INSTITUTE OF COMPUTER EDUCATION'}
            </h3>
            <p className="text-[8.5px] text-indigo-200 tracking-wider uppercase">
              Student Identity Card
            </p>
          </div>
        </div>

        {/* Verified Badge */}
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-300/50 text-emerald-100 text-[9px] font-bold uppercase shrink-0">
          <BadgeCheck className="w-3 h-3 text-emerald-300" />
          Verified
        </span>
      </div>

      {/* Card Body */}
      <div className="relative z-10 flex-1 px-4 py-3 flex items-center gap-3.5">
        {/* Photo */}
        <div className="flex flex-col items-center shrink-0">
          <div className="w-[92px] h-[112px] rounded-lg border-2 border-indigo-600 bg-slate-100 overflow-hidden flex items-center justify-center shadow-sm">
            {data.studentPhoto ? (
              <img
                src={data.studentPhoto}
                alt={data.studentName || 'Student'}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center text-slate-400">
                <User className="w-9 h-9" />
                <span className="text-[8px] uppercase mt-0.5">Photo</span>
              </div>
            )}
          </div>
          <span className="mt-1.5 text-[9px] font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
            {data.uniqueId || 'EDU-2026-8841'}
          </span>
        </div>

        {/* Student Details */}
        <div className="flex-1 min-w-0 space-y-1.5">
          <div>
            <p className="text-[9px] uppercase font-bold tracking-wider text-indigo-500">
              Student Name
            </p>
            <h4 className="text-[16px] font-extrabold text-slate-900 leading-tight truncate">
              {data.studentName || 'Aarav Sharma'}
            </h4>
          </div>

          <div>
            <p className="text-[8.5px] uppercase font-semibold text-slate-400">
              Course / Program
            </p>
            <p className="text-[11px] font-bold text-slate-800 leading-snug line-clamp-2">
              {data.course || 'Advance Diploma in Computer Application (ADCA)'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <div>
              <p className="text-[8.5px] uppercase font-semibold text-slate-400">
                Roll No
              </p>
              <p className="text-[10.5px] font-mono font-bold text-slate-800 truncate">
                {data.rollNo || 'APEX-2026-0418'}
              </p>
            </div>
            <div>
              <p className="text-[8.5px] uppercase font-semibold text-slate-400">
                Valid Upto
              </p>
              <p className="text-[10.5px] font-bold text-rose-700">
                {formatDisplayDate(data.validUpto)}
              </p>
            </div>
          </div>
        </div>

        {/* Live QR Code */}
        <div className="flex flex-col items-center justify-center shrink-0 bg-white border border-indigo-100 rounded-lg p-1.5 shadow-sm">
          <QRCodeSVG
            value={verifyUrl}
            size={74}
            level="M"
            bgColor="#ffffff"
            fgColor="#312e81"
          />
          <span className="text-[7.5px] font-bold text-indigo-700 uppercase tracking-wider mt-1">
            Scan Verify
          </span>
        </div>
      </div>

      {/* Bottom Indigo Accent Strip */}
      <div className="px-4 py-1.5 bg-indigo-50 border-t border-indigo-100 flex items-center justify-between text-[9px] text-indigo-900 font-medium">
        <span>DOB: {formatDisplayDate(data.dob)}</span>
        <span className="font-semibold">
          S/O: {data.fatherName || 'Rajesh Sharma'}
        </span>
      </div>
    </div>
  );
}

export function StudentCardBack({ data, cardRef }) {
  const rulesText = (data.rules || DEFAULT_ID_RULES)
    .split('\n')
    .filter((line) => line.trim());

  return (
    <div
      ref={cardRef}
      className="relative w-[476px] h-[300px] bg-white rounded-xl overflow-hidden border border-indigo-200 shadow-sm flex flex-col justify-between select-none"
      style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
    >
      {/* Indigo Back Header */}
      <div
        className="px-4 py-2 text-white flex items-center justify-between"
        style={{
          background: 'linear-gradient(135deg, #312e81 0%, #4338ca 100%)',
        }}
      >
        <span className="text-[11px] font-extrabold uppercase tracking-[0.16em]">
          INSTRUCTIONS &amp; DETAILS
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500 text-white text-[9.5px] font-extrabold">
          <Droplet className="w-3 h-3" />
          Blood: {data.bloodGroup || 'O+'}
        </span>
      </div>

      {/* Main Back Content */}
      <div className="flex-1 px-4 py-2.5 flex flex-col justify-between gap-1.5">
        {/* Address & Emergency */}
        <div className="grid grid-cols-12 gap-2 text-[10px] bg-slate-50 border border-slate-200 rounded-lg p-2">
          <div className="col-span-8">
            <span className="text-[8px] font-bold uppercase text-slate-400 block">
              Residential Address
            </span>
            <p className="font-semibold text-slate-800 leading-tight line-clamp-2">
              {data.address ||
                '24, Vidya Vihar Colony, Sector 14, Gurugram, Haryana - 122001'}
            </p>
          </div>
          <div className="col-span-4 border-l border-slate-200 pl-2">
            <span className="text-[8px] font-bold uppercase text-rose-600 flex items-center gap-1">
              <Phone className="w-2.5 h-2.5" /> Emergency
            </span>
            <p className="font-bold text-slate-900 mt-0.5 text-[10px]">
              {data.emergencyContact || '+91 98765 43210'}
            </p>
          </div>
        </div>

        {/* Institutional Rules */}
        <div className="px-1">
          <p className="text-[8.5px] font-bold uppercase tracking-wider text-indigo-700 mb-0.5">
            Institutional Rules &amp; Guidelines
          </p>
          <ul className="space-y-0.5 text-[9px] text-slate-700 leading-tight">
            {rulesText.slice(0, 3).map((rule, idx) => (
              <li key={idx} className="truncate">
                {rule}
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom Row: Scannable Barcode + Stamp + Principal Sign */}
        <div className="flex items-end justify-between gap-2 pt-1 border-t border-slate-200">
          <div className="bg-white border border-slate-200 rounded px-1.5 py-0.5 max-w-[205px]">
            <BarcodeSvg
              value={data.uniqueId || 'EDU-2026-8841'}
              height={26}
              barColor="#1e1b4b"
            />
          </div>

          {/* Circular Stamp */}
          <div className="flex items-center gap-2.5">
            <div className="w-14 h-14 rounded-full border-2 border-dashed border-indigo-700/70 flex flex-col items-center justify-center text-indigo-800 rotate-[-10deg]">
              <span className="text-[6.5px] font-extrabold uppercase tracking-wider">
                VERIFIED
              </span>
              <span className="text-[6px] font-bold uppercase text-indigo-600">
                INSTITUTE
              </span>
              <span className="text-[6px] font-mono">STAMP</span>
            </div>

            {/* Principal Signature */}
            <div className="flex flex-col items-center min-w-[108px]">
              <div className="h-8 flex items-end justify-center">
                {data.principalSignature ? (
                  <img
                    src={data.principalSignature}
                    alt="Principal Signature"
                    className="max-h-8 max-w-[100px] object-contain"
                  />
                ) : (
                  <span
                    className="text-sm text-indigo-900 italic"
                    style={{ fontFamily: '"Brush Script MT", Georgia, serif' }}
                  >
                    Dr. R. K. Verma
                  </span>
                )}
              </div>
              <div className="w-28 border-t border-slate-700 text-center pt-0.5">
                <p className="text-[8px] font-bold uppercase text-slate-700">
                  Principal Signature
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StudentCard({
  data,
  verifyUrl,
  showFront = true,
  showBack = true,
  frontRef,
  backRef,
}) {
  return (
    <div className="flex flex-wrap gap-6 justify-center items-start">
      {showFront && <StudentCardFront data={data} verifyUrl={verifyUrl} cardRef={frontRef} />}
      {showBack && <StudentCardBack data={data} cardRef={backRef} />}
    </div>
  );
}
