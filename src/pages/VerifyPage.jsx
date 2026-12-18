import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Loader2,
  Search,
  ShieldCheck,
  User,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { getDocumentRecordById } from '../firebase';
import {
  calculateGrade,
  calculateTranscriptSummary,
  formatDisplayDate,
} from '../utils/documentDefaults';

export default function VerifyPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lookupId, setLookupId] = useState(id || '');

  useEffect(() => {
    let active = true;
    setLoading(true);
    getDocumentRecordById(id)
      .then((res) => {
        if (active) {
          setRecord(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setRecord(null);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [id]);

  function handleLookupSubmit(e) {
    e.preventDefault();
    if (!lookupId.trim()) return;
    navigate(`/verify/${encodeURIComponent(lookupId.trim())}`);
  }

  const summary = record?.subjects
    ? calculateTranscriptSummary(record.subjects)
    : null;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <Navbar isGenerator={false} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-indigo-700"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to EduCard Studio
          </Link>

          <form onSubmit={handleLookupSubmit} className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Verify another ID..."
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
            >
              Verify
            </button>
          </form>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center shadow-sm">
            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              Verifying credential record <span className="font-mono">{id}</span>...
            </p>
          </div>
        ) : !record ? (
          <div className="bg-white rounded-2xl border border-rose-200 p-10 text-center shadow-sm">
            <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Credential Record Not Found
            </h1>
            <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto">
              No saved record matches ID{' '}
              <span className="font-mono font-bold text-slate-900">{id}</span>. Make
              sure the document has been saved to Firebase / Storage from the Studio
              before scanning the QR code.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <Link
                to="/"
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700"
              >
                Open Generator
              </Link>
              <Link
                to="/dashboard"
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
              >
                View Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-emerald-200 shadow-sm overflow-hidden">
            {/* Verified Banner */}
            <div className="bg-gradient-to-r from-emerald-700 to-teal-700 px-6 py-5 text-white flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white/15 border border-white/30 flex items-center justify-center">
                  <ShieldCheck className="w-7 h-7 text-emerald-200" />
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Authentic Digital Credential
                  </div>
                  <h1 className="text-lg sm:text-xl font-extrabold">
                    {record.instituteName || 'APEX INSTITUTE OF COMPUTER EDUCATION'}
                  </h1>
                </div>
              </div>

              <div className="text-right">
                <span className="inline-block px-3 py-1 rounded-full bg-white text-emerald-800 text-xs font-extrabold font-mono">
                  ID: {record.uniqueId}
                </span>
                <p className="text-[11px] text-emerald-100 mt-1 uppercase font-semibold">
                  Type: {record.docType}
                </p>
              </div>
            </div>

            {/* Student & Credential Details */}
            <div className="p-6 space-y-6">
              <div className="flex flex-col sm:flex-row gap-5 items-start">
                <div className="w-28 h-32 rounded-xl border-2 border-emerald-600 bg-slate-100 overflow-hidden flex items-center justify-center shrink-0">
                  {record.studentPhoto ? (
                    <img
                      src={record.studentPhoto}
                      alt={record.studentName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-10 h-10 text-slate-400" />
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 text-sm">
                  <div>
                    <p className="text-[11px] uppercase font-bold text-slate-400">
                      Student Name
                    </p>
                    <p className="font-extrabold text-slate-900 text-base">
                      {record.studentName}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase font-bold text-slate-400">
                      Father&apos;s Name
                    </p>
                    <p className="font-semibold text-slate-800">{record.fatherName}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-[11px] uppercase font-bold text-slate-400">
                      Course / Program
                    </p>
                    <p className="font-bold text-indigo-800">{record.course}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase font-bold text-slate-400">
                      Roll Number
                    </p>
                    <p className="font-mono font-bold text-slate-800">{record.rollNo}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase font-bold text-slate-400">
                      Date of Birth
                    </p>
                    <p className="font-semibold text-slate-800">
                      {formatDisplayDate(record.dob)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase font-bold text-slate-400">
                      Issue Date
                    </p>
                    <p className="font-semibold text-slate-800">
                      {formatDisplayDate(record.issueDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase font-bold text-slate-400">
                      Valid Upto
                    </p>
                    <p className="font-semibold text-slate-800">
                      {formatDisplayDate(record.validUpto)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Extra Card Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs">
                <div>
                  <span className="text-slate-400 uppercase font-bold block">
                    Blood Group
                  </span>
                  <span className="font-bold text-rose-700">
                    {record.bloodGroup || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase font-bold block">
                    Library Barcode
                  </span>
                  <span className="font-mono font-bold text-slate-800">
                    {record.libraryBarcode || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase font-bold block">
                    Emergency Contact
                  </span>
                  <span className="font-bold text-slate-800">
                    {record.emergencyContact || '—'}
                  </span>
                </div>
              </div>

              {/* Transcript Verification Table (when subjects exist) */}
              {Array.isArray(record.subjects) && record.subjects.length > 0 && summary && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-indigo-600" />
                      Verified Academic Transcript
                    </h2>
                    <span className="text-xs font-bold text-indigo-700">
                      CGPA: {summary.cgpa} • {summary.percentage}% ({summary.overallGrade})
                    </span>
                  </div>
                  <div className="overflow-x-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-900 text-white uppercase">
                          <th className="py-2 px-3">Subject</th>
                          <th className="py-2 px-3 text-center">Max</th>
                          <th className="py-2 px-3 text-center">Obtained</th>
                          <th className="py-2 px-3 text-center">Grade</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {record.subjects.map((s, idx) => {
                          const max = Number(s.maxMarks) || 100;
                          const obt = Number(s.obtainedMarks) || 0;
                          const pct = max > 0 ? (obt / max) * 100 : 0;
                          return (
                            <tr key={idx}>
                              <td className="py-2 px-3 font-semibold text-slate-800">
                                {s.name}
                              </td>
                              <td className="py-2 px-3 text-center text-slate-600">
                                {max}
                              </td>
                              <td className="py-2 px-3 text-center font-bold text-indigo-700">
                                {obt}
                              </td>
                              <td className="py-2 px-3 text-center font-bold">
                                {calculateGrade(pct)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
