import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Award, ShieldCheck, User } from 'lucide-react';
import {
  calculateGrade,
  calculateTranscriptSummary,
  DEFAULT_TRANSCRIPT_SUBJECTS,
  formatDisplayDate,
} from '../../utils/documentDefaults';

function CornerOrnament({ className = '' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`w-12 h-12 text-[#c59b27] ${className}`}
      fill="none"
    >
      <path
        d="M4 4 H44 C26 8 12 22 8 44 V4 Z"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <path
        d="M4 4 H52 M4 4 V52 M12 12 H38 M12 12 V38"
        stroke="currentColor"
        strokeWidth="2.5"
      />
      <circle cx="12" cy="12" r="4" fill="#1e3a8a" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function EmbossedGoldSeal({ instituteName }) {
  const shortName = (instituteName || 'APEX INSTITUTE').slice(0, 26).toUpperCase();
  return (
    <div className="relative flex items-center justify-center w-28 h-28 select-none">
      <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-sm">
        <defs>
          <radialGradient id="goldSealGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="45%" stopColor="#d4af37" />
            <stop offset="100%" stopColor="#9a6e11" />
          </radialGradient>
        </defs>
        {/* Scalloped outer seal */}
        <circle
          cx="60"
          cy="60"
          r="54"
          fill="url(#goldSealGrad)"
          stroke="#78520a"
          strokeWidth="2"
          strokeDasharray="6 3"
        />
        <circle
          cx="60"
          cy="60"
          r="46"
          fill="none"
          stroke="#fef9c3"
          strokeWidth="1.5"
        />
        <circle
          cx="60"
          cy="60"
          r="35"
          fill="#1e3a8a"
          stroke="#fde047"
          strokeWidth="1.8"
        />
        <text
          x="60"
          y="54"
          textAnchor="middle"
          fill="#fde047"
          fontSize="8.5"
          fontWeight="800"
          letterSpacing="1.2"
        >
          OFFICIAL
        </text>
        <text
          x="60"
          y="65"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="7"
          fontWeight="700"
          letterSpacing="0.9"
        >
          VERIFIED SEAL
        </text>
        <text
          x="60"
          y="75"
          textAnchor="middle"
          fill="#fef08a"
          fontSize="5.2"
          fontWeight="600"
        >
          {shortName.slice(0, 14)}
        </text>
      </svg>
    </div>
  );
}

export function DegreeFront({ data, verifyUrl, cardRef }) {
  const subjects =
    Array.isArray(data.subjects) && data.subjects.length > 0
      ? data.subjects
      : DEFAULT_TRANSCRIPT_SUBJECTS;
  const summary = calculateTranscriptSummary(subjects);

  return (
    <div
      ref={cardRef}
      className="relative w-[1123px] h-[794px] guilloche-bg text-slate-900 overflow-hidden select-none shadow-sm"
      style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
    >
      {/* Royal Blue Outer Ornamental Border */}
      <div className="absolute inset-4 border-[6px] border-[#1e3a8a] pointer-events-none" />
      {/* Gold Inner Ornamental Double Border */}
      <div className="absolute inset-[26px] border-[3px] border-[#c59b27] pointer-events-none" />
      <div className="absolute inset-[34px] border border-[#1e3a8a]/40 pointer-events-none" />

      {/* Corner Ornaments */}
      <CornerOrnament className="absolute top-[28px] left-[28px]" />
      <CornerOrnament className="absolute top-[28px] right-[28px] rotate-90" />
      <CornerOrnament className="absolute bottom-[28px] right-[28px] rotate-180" />
      <CornerOrnament className="absolute bottom-[28px] left-[28px] -rotate-90" />

      {/* Subtle Center Watermark */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.045]">
        <Award className="w-[420px] h-[420px] text-[#1e3a8a]" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 h-full flex flex-col justify-between px-16 py-14">
        {/* Header Row */}
        <div className="flex items-start justify-between gap-6">
          <div className="w-28 flex items-center justify-start">
            {data.instituteLogo ? (
              <img
                src={data.instituteLogo}
                alt="Institute Logo"
                className="w-24 h-24 object-contain rounded-lg border-2 border-[#c59b27]/70 bg-white p-1"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-[#1e3a8a] border-[3px] border-[#c59b27] flex flex-col items-center justify-center text-white shadow">
                <Award className="w-10 h-10 text-[#fde047]" />
                <span className="text-[8px] font-sans font-bold tracking-widest mt-0.5 text-[#fef08a]">
                  ESTD. 2012
                </span>
              </div>
            )}
          </div>

          <div className="flex-1 text-center">
            <p className="text-[11px] font-sans font-bold tracking-[0.28em] text-[#9a6e11] uppercase mb-1">
              {data.instituteTagline ||
                'ISO 9001:2015 Certified • Recognized Skill & Technical Training Center'}
            </p>
            <h1 className="text-[31px] font-extrabold tracking-wide text-[#1e3a8a] uppercase leading-tight">
              {data.instituteName || 'APEX INSTITUTE OF COMPUTER EDUCATION'}
            </h1>
            <div className="mt-3 inline-flex items-center gap-3 px-6 py-1.5 rounded-full bg-[#1e3a8a] text-[#fef08a] border border-[#c59b27]">
              <span className="w-2 h-2 rounded-full bg-[#fde047]" />
              <span className="text-[15px] font-bold tracking-[0.24em] uppercase font-sans">
                CERTIFICATE OF COMPLETION
              </span>
              <span className="w-2 h-2 rounded-full bg-[#fde047]" />
            </div>
          </div>

          {/* Student Photo in Gold Frame */}
          <div className="w-28 flex flex-col items-center">
            <div className="w-[104px] h-[126px] p-1 bg-gradient-to-br from-[#fde047] via-[#c59b27] to-[#855e0d] rounded shadow-md">
              <div className="w-full h-full bg-slate-100 rounded-sm overflow-hidden flex items-center justify-center border border-white">
                {data.studentPhoto ? (
                  <img
                    src={data.studentPhoto}
                    alt={data.studentName || 'Student'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center text-slate-400">
                    <User className="w-10 h-10" />
                    <span className="text-[9px] font-sans uppercase mt-1">Photo</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Certificate Body */}
        <div className="text-center max-w-4xl mx-auto my-2 space-y-3">
          <div className="flex items-center justify-center gap-6 text-xs font-sans font-semibold text-slate-600 uppercase tracking-wider">
            <span>
              Roll No:{' '}
              <strong className="text-[#1e3a8a] font-mono">
                {data.rollNo || 'APEX-2026-0418'}
              </strong>
            </span>
            <span className="text-[#c59b27]">•</span>
            <span>
              Certificate ID:{' '}
              <strong className="text-[#1e3a8a] font-mono">
                {data.uniqueId || 'EDU-2026-8841'}
              </strong>
            </span>
            <span className="text-[#c59b27]">•</span>
            <span>
              DOB: <strong className="text-slate-800">{formatDisplayDate(data.dob)}</strong>
            </span>
          </div>

          <p className="text-[19px] italic text-slate-700 pt-1">
            This is to proudly certify that
          </p>

          <div className="py-1">
            <h2 className="text-[40px] font-bold text-[#0f2460] tracking-wide border-b-2 border-[#c59b27] inline-block px-10 pb-1">
              {data.studentName || 'Aarav Sharma'}
            </h2>
          </div>

          <p className="text-[17px] text-slate-700">
            Son / Daughter of{' '}
            <span className="font-bold text-slate-900 underline decoration-[#c59b27]/70 underline-offset-4">
              {data.fatherName || 'Rajesh Sharma'}
            </span>
          </p>

          <p className="text-[17px] text-slate-700 leading-relaxed max-w-3xl mx-auto pt-1">
            has successfully completed all prescribed academic, practical, and project
            requirements for the program
          </p>

          <div className="py-1">
            <div className="inline-block px-8 py-2 rounded-lg bg-[#1e3a8a]/[0.06] border border-[#1e3a8a]/25">
              <p className="text-[22px] font-bold text-[#1e3a8a] tracking-wide">
                {data.course || 'Advance Diploma in Computer Application (ADCA)'}
              </p>
            </div>
          </div>

          <p className="text-[15px] text-slate-700 font-sans">
            Secured Grade{' '}
            <strong className="text-[#1e3a8a]">{summary.overallGrade}</strong> with{' '}
            <strong className="text-[#1e3a8a]">{summary.percentage}%</strong> ({' '}
            CGPA <strong className="text-[#1e3a8a]">{summary.cgpa}</strong> ) — Awarded on{' '}
            <strong className="text-slate-900">{formatDisplayDate(data.issueDate)}</strong>.
          </p>
        </div>

        {/* Footer Row: QR Code, Gold Seal, Authorized Signature */}
        <div className="flex items-end justify-between pt-2">
          {/* Verification QR */}
          <div className="flex items-center gap-3 bg-white/90 border border-[#c59b27]/60 rounded-lg p-2.5 shadow-sm">
            <QRCodeSVG
              value={verifyUrl}
              size={76}
              level="M"
              bgColor="#ffffff"
              fgColor="#0f2460"
            />
            <div className="font-sans text-left">
              <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5" />
                QR Verified
              </div>
              <p className="text-[10px] text-slate-600 mt-0.5 font-mono">
                {data.uniqueId || 'EDU-2026-8841'}
              </p>
              <p className="text-[9px] text-slate-500 max-w-[115px] leading-tight mt-0.5">
                Scan to verify authenticity online
              </p>
            </div>
          </div>

          {/* Golden Embossed Seal */}
          <div className="flex flex-col items-center">
            <EmbossedGoldSeal instituteName={data.instituteName} />
          </div>

          {/* Authorized Signatory */}
          <div className="flex flex-col items-center min-w-[230px]">
            <div className="h-14 flex items-end justify-center mb-1">
              {data.principalSignature ? (
                <img
                  src={data.principalSignature}
                  alt="Authorized Signature"
                  className="max-h-14 max-w-[180px] object-contain"
                />
              ) : (
                <span
                  className="text-2xl text-[#1e3a8a] italic opacity-85"
                  style={{ fontFamily: '"Brush Script MT", Georgia, serif' }}
                >
                  Dr. R. K. Verma
                </span>
              )}
            </div>
            <div className="w-56 border-t-2 border-[#1e3a8a] pt-1 text-center font-sans">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#1e3a8a]">
                Authorized Signatory / Principal
              </p>
              <p className="text-[9px] text-slate-500">
                Issued: {formatDisplayDate(data.issueDate)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DegreeBack({ data, verifyUrl, cardRef }) {
  const subjects =
    Array.isArray(data.subjects) && data.subjects.length > 0
      ? data.subjects
      : DEFAULT_TRANSCRIPT_SUBJECTS;
  const summary = calculateTranscriptSummary(subjects);

  return (
    <div
      ref={cardRef}
      className="relative w-[1123px] h-[794px] bg-[#fffef9] security-watermark-bg text-slate-900 overflow-hidden select-none shadow-sm"
      style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
    >
      {/* Matching Royal Blue & Gold Double Border */}
      <div className="absolute inset-4 border-[5px] border-[#1e3a8a] pointer-events-none" />
      <div className="absolute inset-[25px] border-[2.5px] border-[#c59b27] pointer-events-none" />

      {/* Diagonal Security Watermark */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
        <div className="-rotate-[25deg] text-[54px] font-black tracking-[0.22em] text-[#1e3a8a]/[0.045] uppercase whitespace-nowrap">
          OFFICIAL ACADEMIC TRANSCRIPT • VERIFIED
        </div>
      </div>

      <div className="relative z-10 h-full flex flex-col justify-between px-14 py-11">
        {/* Top Header */}
        <div>
          <div className="flex items-center justify-between border-b-2 border-[#c59b27] pb-3">
            <div className="flex items-center gap-3">
              {data.instituteLogo ? (
                <img
                  src={data.instituteLogo}
                  alt="Logo"
                  className="w-14 h-14 object-contain rounded border border-[#c59b27]/60 bg-white p-0.5"
                />
              ) : (
                <div className="w-14 h-14 rounded-lg bg-[#1e3a8a] text-[#fde047] flex items-center justify-center border border-[#c59b27]">
                  <Award className="w-8 h-8" />
                </div>
              )}
              <div>
                <h2 className="text-[20px] font-extrabold text-[#1e3a8a] uppercase tracking-wide">
                  {data.instituteName || 'APEX INSTITUTE OF COMPUTER EDUCATION'}
                </h2>
                <p className="text-[11px] font-semibold tracking-[0.2em] text-[#9a6e11] uppercase">
                  Academic Transcript & Statement of Marks (Reverse Side)
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="inline-block px-3 py-1 rounded bg-[#1e3a8a] text-[#fef08a] text-[11px] font-bold tracking-widest uppercase">
                OFFICIAL TRANSCRIPT
              </span>
              <p className="text-[11px] font-mono text-slate-600 mt-1">
                Doc ID: {data.uniqueId || 'EDU-2026-8841'}
              </p>
            </div>
          </div>

          {/* Student Info Grid */}
          <div className="grid grid-cols-3 gap-x-6 gap-y-2 bg-[#1e3a8a]/[0.04] border border-[#1e3a8a]/20 rounded-lg px-5 py-3 mt-4 text-[12px]">
            <div>
              <span className="text-slate-500 uppercase text-[10px] font-semibold block">
                Candidate Name
              </span>
              <span className="font-bold text-slate-900">
                {data.studentName || 'Aarav Sharma'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 uppercase text-[10px] font-semibold block">
                Father&apos;s Name
              </span>
              <span className="font-bold text-slate-900">
                {data.fatherName || 'Rajesh Sharma'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 uppercase text-[10px] font-semibold block">
                Roll Number
              </span>
              <span className="font-bold font-mono text-[#1e3a8a]">
                {data.rollNo || 'APEX-2026-0418'}
              </span>
            </div>
            <div className="col-span-2">
              <span className="text-slate-500 uppercase text-[10px] font-semibold block">
                Program / Course
              </span>
              <span className="font-bold text-slate-900">
                {data.course || 'Advance Diploma in Computer Application (ADCA)'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 uppercase text-[10px] font-semibold block">
                Date of Birth
              </span>
              <span className="font-bold text-slate-900">
                {formatDisplayDate(data.dob)}
              </span>
            </div>
          </div>
        </div>

        {/* Marks Table */}
        <div className="my-3">
          <table className="w-full border-collapse text-[13px] bg-white/95 shadow-sm rounded overflow-hidden">
            <thead>
              <tr className="bg-[#1e3a8a] text-white text-[11px] uppercase tracking-wider">
                <th className="py-2.5 px-3 text-left border border-[#1e3a8a]">Code</th>
                <th className="py-2.5 px-4 text-left border border-[#1e3a8a]">
                  Subject / Module Name
                </th>
                <th className="py-2.5 px-3 text-center border border-[#1e3a8a]">
                  Max Marks
                </th>
                <th className="py-2.5 px-3 text-center border border-[#1e3a8a]">
                  Marks Obtained
                </th>
                <th className="py-2.5 px-3 text-center border border-[#1e3a8a]">
                  Percentage
                </th>
                <th className="py-2.5 px-3 text-center border border-[#1e3a8a]">Grade</th>
                <th className="py-2.5 px-3 text-center border border-[#1e3a8a]">Result</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map((sub, idx) => {
                const max = Number(sub.maxMarks) || 100;
                const obt = Math.min(Number(sub.obtainedMarks) || 0, max);
                const pct = max > 0 ? (obt / max) * 100 : 0;
                const grade = calculateGrade(pct);
                const pass = pct >= 40;
                return (
                  <tr
                    key={sub.code || idx}
                    className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/80'}
                  >
                    <td className="py-2 px-3 border border-slate-200 font-mono text-xs text-slate-600">
                      {sub.code || `SUB-10${idx + 1}`}
                    </td>
                    <td className="py-2 px-4 border border-slate-200 font-semibold text-slate-900">
                      {sub.name}
                    </td>
                    <td className="py-2 px-3 border border-slate-200 text-center text-slate-700">
                      {max}
                    </td>
                    <td className="py-2 px-3 border border-slate-200 text-center font-bold text-[#1e3a8a]">
                      {obt}
                    </td>
                    <td className="py-2 px-3 border border-slate-200 text-center text-slate-700">
                      {pct.toFixed(1)}%
                    </td>
                    <td className="py-2 px-3 border border-slate-200 text-center font-bold text-slate-900">
                      {grade}
                    </td>
                    <td className="py-2 px-3 border border-slate-200 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          pass
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {pass ? 'PASS' : 'FAIL'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-[#fef9c3]/60 font-bold text-slate-900 border-t-2 border-[#c59b27]">
                <td colSpan={2} className="py-2.5 px-4 border border-slate-200 uppercase text-xs">
                  Grand Total & Overall Assessment
                </td>
                <td className="py-2.5 px-3 border border-slate-200 text-center">
                  {summary.totalMax}
                </td>
                <td className="py-2.5 px-3 border border-slate-200 text-center text-[#1e3a8a] text-sm">
                  {summary.totalObtained}
                </td>
                <td className="py-2.5 px-3 border border-slate-200 text-center text-[#1e3a8a]">
                  {summary.percentage}%
                </td>
                <td className="py-2.5 px-3 border border-slate-200 text-center text-[#1e3a8a]">
                  {summary.overallGrade} (CGPA: {summary.cgpa})
                </td>
                <td className="py-2.5 px-3 border border-slate-200 text-center">
                  <span className="px-2.5 py-0.5 rounded bg-[#1e3a8a] text-[#fde047] text-[11px]">
                    {summary.resultStatus}
                  </span>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Bottom Section: Grading Scale + QR + Signature */}
        <div className="flex items-end justify-between gap-6 pt-1">
          {/* Grading Scale Box */}
          <div className="border border-[#1e3a8a]/30 rounded-lg bg-white/95 p-3 w-[440px]">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#1e3a8a] mb-1.5">
              Grading Scale & Evaluation Key
            </h4>
            <div className="grid grid-cols-3 gap-x-3 gap-y-1 text-[10px] text-slate-700">
              <span><strong>A+</strong> : 90% – 100% (Outstanding)</span>
              <span><strong>A</strong> : 80% – 89% (Excellent)</span>
              <span><strong>B+</strong> : 70% – 79% (Very Good)</span>
              <span><strong>B</strong> : 60% – 69% (Good)</span>
              <span><strong>C</strong> : 50% – 59% (Average)</span>
              <span><strong>F</strong> : Below 40% (Fail)</span>
            </div>
            <p className="text-[9px] text-slate-500 mt-1.5 border-t border-slate-100 pt-1">
              Note: CGPA is computed on a 10.0 point scale (Percentage / 9.5). Verify digital record via QR.
            </p>
          </div>

          {/* Verification QR */}
          <div className="flex items-center gap-2.5 border border-[#c59b27]/60 bg-white rounded-lg p-2">
            <QRCodeSVG
              value={verifyUrl}
              size={64}
              level="M"
              bgColor="#ffffff"
              fgColor="#0f2460"
            />
            <div className="text-left">
              <p className="text-[9px] font-bold text-[#1e3a8a] uppercase">
                Transcript QR
              </p>
              <p className="text-[9px] font-mono text-slate-600">
                {data.uniqueId || 'EDU-2026-8841'}
              </p>
              <p className="text-[8px] text-slate-400">Scan to verify marks</p>
            </div>
          </div>

          {/* Controller Signature */}
          <div className="flex flex-col items-center min-w-[210px]">
            <div className="h-11 flex items-end justify-center mb-1">
              {data.principalSignature ? (
                <img
                  src={data.principalSignature}
                  alt="Controller Signature"
                  className="max-h-11 max-w-[160px] object-contain"
                />
              ) : (
                <span
                  className="text-xl text-[#1e3a8a] italic opacity-85"
                  style={{ fontFamily: '"Brush Script MT", Georgia, serif' }}
                >
                  Dr. R. K. Verma
                </span>
              )}
            </div>
            <div className="w-52 border-t border-[#1e3a8a] pt-1 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#1e3a8a]">
                Controller of Examinations
              </p>
              <p className="text-[9px] text-slate-500">
                Date: {formatDisplayDate(data.issueDate)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DegreeTemplate({
  data,
  verifyUrl,
  showFront = true,
  showBack = true,
  frontRef,
  backRef,
}) {
  return (
    <div className="flex flex-col gap-6 items-center">
      {showFront && <DegreeFront data={data} verifyUrl={verifyUrl} cardRef={frontRef} />}
      {showBack && <DegreeBack data={data} verifyUrl={verifyUrl} cardRef={backRef} />}
    </div>
  );
}
