import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Cloud,
  Download,
  ExternalLink,
  Eye,
  FileText,
  ImagePlus,
  Loader2,
  Printer,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { DegreeBack, DegreeFront } from '../components/templates/DegreeTemplate';
import {
  StudentCardBack,
  StudentCardFront,
} from '../components/templates/StudentCard';
import {
  LibraryCardBack,
  LibraryCardFront,
} from '../components/templates/LibraryCard';
import {
  getDocumentRecordById,
  isFirebaseConfigured,
  saveDocumentRecord,
} from '../firebase';
import {
  calculateTranscriptSummary,
  INITIAL_FORM_DATA,
  readFileAsDataUrl,
} from '../utils/documentDefaults';
import { exportDualSidedPdf } from '../utils/pdfExport';

/**
 * Responsive wrapper that scales an unscaled template node proportionally
 * to fit the live preview pane cleanly without clipping.
 */
function ScaledPreviewFrame({ nativeWidth, nativeHeight, children }) {
  const containerRef = useRef(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const updateScale = () => {
      const availableW = el.clientWidth;
      if (availableW > 0) {
        setScale(Math.min(1, availableW / nativeWidth));
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, [nativeWidth]);

  return (
    <div ref={containerRef} className="w-full overflow-hidden">
      <div
        style={{
          width: `${nativeWidth * scale}px`,
          height: `${nativeHeight * scale}px`,
        }}
        className="mx-auto relative"
      >
        <div
          style={{
            width: `${nativeWidth}px`,
            height: `${nativeHeight}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export default function Generator() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialType = searchParams.get('type');
  const loadId = searchParams.get('load');

  const [docType, setDocType] = useState(
    ['degree', 'student-id', 'library'].includes(initialType)
      ? initialType
      : 'degree'
  );
  const [doubleSided, setDoubleSided] = useState(true);
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);

  // Collapsible form sections
  const [frontOpen, setFrontOpen] = useState(true);
  const [backOpen, setBackOpen] = useState(true);

  // Async action states
  const [isExporting, setIsExporting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState(null);

  // Unscaled refs used strictly for crisp html2canvas scale: 3 capture
  const exportFrontRef = useRef(null);
  const exportBackRef = useRef(null);

  useEffect(() => {
    if (initialType && ['degree', 'student-id', 'library'].includes(initialType)) {
      setDocType(initialType);
    }
  }, [initialType]);

  // Load existing record if navigated from Dashboard with ?load=ID
  useEffect(() => {
    if (!loadId) return;
    let active = true;
    getDocumentRecordById(loadId)
      .then((rec) => {
        if (active && rec) {
          setFormData((prev) => ({ ...prev, ...rec }));
          if (rec.docType) setDocType(rec.docType);
          showToast(`Loaded record "${rec.uniqueId}"`, 'success');
        }
      })
      .catch((err) => {
        console.error(err);
      });
    return () => {
      active = false;
    };
  }, [loadId]);

  const verifyUrl = useMemo(() => {
    const id = encodeURIComponent((formData.uniqueId || 'EDU-2026-8841').trim());
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://educard.studio';
    return `${origin}/verify/${id}`;
  }, [formData.uniqueId]);

  const transcriptSummary = useMemo(
    () => calculateTranscriptSummary(formData.subjects),
    [formData.subjects]
  );

  function showToast(message, type = 'success') {
    setToast({ message, type });
    setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 4000);
  }

  function handleDocTypeChange(nextType) {
    setDocType(nextType);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('type', nextType);
      return next;
    });
  }

  function handleInputChange(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubjectChange(index, field, value) {
    setFormData((prev) => {
      const updated = [...(prev.subjects || [])];
      updated[index] = {
        ...updated[index],
        [field]: field === 'name' || field === 'code' ? value : Number(value),
      };
      return { ...prev, subjects: updated };
    });
  }

  async function handleImageUpload(field, file) {
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file, field === 'studentPhoto' ? 500 : 450);
      setFormData((prev) => ({ ...prev, [field]: dataUrl }));
      showToast('Image uploaded and applied live.', 'success');
    } catch (err) {
      showToast(err.message || 'Could not process image', 'error');
    }
  }

  function handleGenerateNewId() {
    const rand = Math.floor(1000 + Math.random() * 9000);
    const year = new Date().getFullYear();
    setFormData((prev) => ({
      ...prev,
      uniqueId: `EDU-${year}-${rand}`,
      libraryBarcode: `LIB-${year}-${rand}`,
      rollNo: `APEX-${year}-${rand}`,
    }));
  }

  async function handleDownloadPdf() {
    try {
      setIsExporting(true);
      await exportDualSidedPdf({
        docType,
        frontEl: exportFrontRef.current,
        backEl: doubleSided ? exportBackRef.current : null,
        doubleSided,
        fileName: `${formData.studentName || 'Student'}_${formData.uniqueId || 'ID'}`,
      });
      showToast(
        doubleSided
          ? 'Dual-sided PDF downloaded successfully!'
          : 'Front-side PDF downloaded successfully!',
        'success'
      );
    } catch (err) {
      console.error('PDF export failed:', err);
      showToast(`PDF export failed: ${err.message}`, 'error');
    } finally {
      setIsExporting(false);
    }
  }

  function handlePrintBothSides() {
    window.print();
  }

  async function handleSaveToFirebase() {
    try {
      setIsSaving(true);
      const res = await saveDocumentRecord(docType, formData);
      showToast(
        res.storage === 'firestore'
          ? `Saved "${res.id}" to Cloud Firestore!`
          : `Saved "${res.id}" locally (Demo Mode — add .env for Cloud Firestore).`,
        'success'
      );
    } catch (err) {
      console.error('Save failed:', err);
      showToast(`Save failed: ${err.message}`, 'error');
    } finally {
      setIsSaving(false);
    }
  }

  const isDegree = docType === 'degree';
  const nativeW = isDegree ? 1123 : 476;
  const nativeH = isDegree ? 794 : 300;

  function renderFront(refProp) {
    if (docType === 'degree') {
      return <DegreeFront data={formData} verifyUrl={verifyUrl} cardRef={refProp} />;
    }
    if (docType === 'student-id') {
      return <StudentCardFront data={formData} verifyUrl={verifyUrl} cardRef={refProp} />;
    }
    return <LibraryCardFront data={formData} verifyUrl={verifyUrl} cardRef={refProp} />;
  }

  function renderBack(refProp) {
    if (docType === 'degree') {
      return <DegreeBack data={formData} verifyUrl={verifyUrl} cardRef={refProp} />;
    }
    if (docType === 'student-id') {
      return <StudentCardBack data={formData} cardRef={refProp} />;
    }
    return <LibraryCardBack data={formData} cardRef={refProp} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-100">
      <Navbar
        docType={docType}
        onChangeDocType={handleDocTypeChange}
        doubleSided={doubleSided}
        onToggleDoubleSided={() => setDoubleSided((v) => !v)}
        isGenerator
      />

      {/* Toast Notification */}
      {toast && (
        <div
          className={`no-print fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-sm font-semibold transition-all ${
            toast.type === 'error'
              ? 'bg-rose-950 text-rose-100 border-rose-700'
              : 'bg-slate-900 text-emerald-300 border-emerald-500/40'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Main Split Workspace */}
      <main className="no-print flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT PANEL: Collapsible Front & Back Form Controls + Actions */}
        <aside className="lg:col-span-4 xl:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          {/* Status Banner */}
          <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
              <Cloud
                className={`w-3.5 h-3.5 ${
                  isFirebaseConfigured ? 'text-emerald-600' : 'text-amber-500'
                }`}
              />
              {isFirebaseConfigured ? 'Cloud Firestore Connected' : 'Local Demo Storage'}
            </span>
            <button
              type="button"
              onClick={handleGenerateNewId}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
            >
              <RefreshCw className="w-3 h-3" />
              New ID
            </button>
          </div>

          <div className="p-4 space-y-4 max-h-[calc(100vh-225px)] overflow-y-auto">
            {/* SECTION 1: FRONT SIDE DETAILS */}
            <section className="border border-slate-200 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setFrontOpen((v) => !v)}
                className="w-full px-3.5 py-2.5 bg-indigo-50/70 hover:bg-indigo-50 flex items-center justify-between text-left"
              >
                <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-900">
                  Front Side Details
                </span>
                {frontOpen ? (
                  <ChevronDown className="w-4 h-4 text-indigo-700" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-indigo-700" />
                )}
              </button>

              {frontOpen && (
                <div className="p-3.5 space-y-3 bg-white">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Institute Name
                    </label>
                    <input
                      type="text"
                      value={formData.instituteName}
                      onChange={(e) => handleInputChange('instituteName', e.target.value)}
                      className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Student Name
                      </label>
                      <input
                        type="text"
                        value={formData.studentName}
                        onChange={(e) => handleInputChange('studentName', e.target.value)}
                        className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Father&apos;s Name
                      </label>
                      <input
                        type="text"
                        value={formData.fatherName}
                        onChange={(e) => handleInputChange('fatherName', e.target.value)}
                        className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Course / Program
                    </label>
                    <input
                      type="text"
                      value={formData.course}
                      onChange={(e) => handleInputChange('course', e.target.value)}
                      className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Roll No
                      </label>
                      <input
                        type="text"
                        value={formData.rollNo}
                        onChange={(e) => handleInputChange('rollNo', e.target.value)}
                        className="w-full px-3 py-1.5 text-sm font-mono border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Unique ID (QR Key)
                      </label>
                      <input
                        type="text"
                        value={formData.uniqueId}
                        onChange={(e) => handleInputChange('uniqueId', e.target.value)}
                        className="w-full px-3 py-1.5 text-sm font-mono border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        DOB
                      </label>
                      <input
                        type="date"
                        value={formData.dob}
                        onChange={(e) => handleInputChange('dob', e.target.value)}
                        className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Issue Date
                      </label>
                      <input
                        type="date"
                        value={formData.issueDate}
                        onChange={(e) => handleInputChange('issueDate', e.target.value)}
                        className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Valid Upto
                      </label>
                      <input
                        type="date"
                        value={formData.validUpto}
                        onChange={(e) => handleInputChange('validUpto', e.target.value)}
                        className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                  </div>

                  {/* Photo & Logo Uploads */}
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <div className="border border-dashed border-slate-300 rounded-lg p-2.5 bg-slate-50/70">
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1.5">
                        Student Photo
                      </label>
                      <div className="flex items-center gap-2">
                        <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-300 text-[11px] font-semibold text-slate-700 hover:bg-slate-100">
                          <ImagePlus className="w-3.5 h-3.5 text-indigo-600" />
                          Upload
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload('studentPhoto', e.target.files?.[0])
                            }
                          />
                        </label>
                        {formData.studentPhoto && (
                          <button
                            type="button"
                            onClick={() => handleInputChange('studentPhoto', '')}
                            className="text-rose-600 hover:text-rose-800 p-1"
                            title="Clear Photo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="border border-dashed border-slate-300 rounded-lg p-2.5 bg-slate-50/70">
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1.5">
                        Institute Logo
                      </label>
                      <div className="flex items-center gap-2">
                        <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-300 text-[11px] font-semibold text-slate-700 hover:bg-slate-100">
                          <ImagePlus className="w-3.5 h-3.5 text-indigo-600" />
                          Upload
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload('instituteLogo', e.target.files?.[0])
                            }
                          />
                        </label>
                        {formData.instituteLogo && (
                          <button
                            type="button"
                            onClick={() => handleInputChange('instituteLogo', '')}
                            className="text-rose-600 hover:text-rose-800 p-1"
                            title="Clear Logo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* SECTION 2: BACK SIDE DETAILS */}
            <section className="border border-slate-200 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setBackOpen((v) => !v)}
                className="w-full px-3.5 py-2.5 bg-amber-50/80 hover:bg-amber-50 flex items-center justify-between text-left"
              >
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-900">
                  Back Side Details
                </span>
                {backOpen ? (
                  <ChevronDown className="w-4 h-4 text-amber-800" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-amber-800" />
                )}
              </button>

              {backOpen && (
                <div className="p-3.5 space-y-3 bg-white">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Student Address
                    </label>
                    <textarea
                      rows={2}
                      value={formData.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Blood Group
                      </label>
                      <select
                        value={formData.bloodGroup}
                        onChange={(e) => handleInputChange('bloodGroup', e.target.value)}
                        className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                      >
                        {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                          <option key={bg} value={bg}>
                            {bg}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Emergency Contact
                      </label>
                      <input
                        type="text"
                        value={formData.emergencyContact}
                        onChange={(e) =>
                          handleInputChange('emergencyContact', e.target.value)
                        }
                        className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Library Barcode Value
                    </label>
                    <input
                      type="text"
                      value={formData.libraryBarcode}
                      onChange={(e) => handleInputChange('libraryBarcode', e.target.value)}
                      className="w-full px-3 py-1.5 text-sm font-mono border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      {docType === 'library'
                        ? 'Library Rules & Regulations'
                        : 'Rules & Regulations (ID Card Back)'}
                    </label>
                    <textarea
                      rows={3}
                      value={docType === 'library' ? formData.libraryRules : formData.rules}
                      onChange={(e) =>
                        handleInputChange(
                          docType === 'library' ? 'libraryRules' : 'rules',
                          e.target.value
                        )
                      }
                      className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>

                  {/* Authorized Signatory / Principal Sign Upload */}
                  <div className="border border-dashed border-slate-300 rounded-lg p-2.5 bg-slate-50/70">
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1.5">
                      Authorized Signatory / Principal Sign Upload
                    </label>
                    <div className="flex items-center justify-between gap-2">
                      <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                        <ImagePlus className="w-3.5 h-3.5 text-indigo-600" />
                        Upload Signature
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageUpload('principalSignature', e.target.files?.[0])
                          }
                        />
                      </label>
                      {formData.principalSignature && (
                        <button
                          type="button"
                          onClick={() => handleInputChange('principalSignature', '')}
                          className="inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-800"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Degree Transcript Subject Marks Editor */}
                  {isDegree && (
                    <div className="pt-2 border-t border-slate-200">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                          Transcript Marks (Back Side)
                        </span>
                        <span className="text-[11px] font-bold text-indigo-700">
                          CGPA: {transcriptSummary.cgpa} ({transcriptSummary.percentage}%)
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {(formData.subjects || []).map((sub, idx) => (
                          <div
                            key={sub.code || idx}
                            className="grid grid-cols-12 gap-1.5 items-center text-xs"
                          >
                            <input
                              type="text"
                              value={sub.name}
                              onChange={(e) =>
                                handleSubjectChange(idx, 'name', e.target.value)
                              }
                              className="col-span-7 px-2 py-1 border border-slate-300 rounded text-xs"
                            />
                            <input
                              type="number"
                              min={0}
                              max={sub.maxMarks || 100}
                              value={sub.obtainedMarks}
                              onChange={(e) =>
                                handleSubjectChange(idx, 'obtainedMarks', e.target.value)
                              }
                              className="col-span-3 px-2 py-1 border border-slate-300 rounded text-xs text-center font-semibold"
                            />
                            <span className="col-span-2 text-center text-[11px] text-slate-500">
                              /{sub.maxMarks}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>

          {/* Action Buttons Footer */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isExporting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-bold shadow-sm transition-all"
            >
              {isExporting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              {isExporting ? 'Generating High-Res PDF...' : 'Download Dual-Sided PDF'}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handlePrintBothSides}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-bold transition-all"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Both Sides
              </button>

              <button
                type="button"
                onClick={handleSaveToFirebase}
                disabled={isSaving}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold transition-all"
              >
                {isSaving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                {isSaving ? 'Saving...' : 'Save to Firebase'}
              </button>
            </div>
          </div>
        </aside>

        {/* CENTER / RIGHT WORKSPACE: Live Side-by-Side Preview */}
        <section className="lg:col-span-8 xl:col-span-8 space-y-4">
          {/* Workspace Info Bar */}
          <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Eye className="w-4 h-4" />
              </div>
              <div>
                <h1 className="text-sm font-extrabold text-slate-900">
                  Live {doubleSided ? 'Side-by-Side Double-Sided' : 'Front-Only'} Preview
                </h1>
                <p className="text-xs text-slate-500">
                  {isDegree
                    ? 'Format: A4 Landscape (297 × 210 mm) • Page 1 Front & Page 2 Transcript'
                    : 'Format: CR80 Standard Card (85.6 × 53.98 mm) • Print-ready Sheet'}
                </p>
              </div>
            </div>

            <Link
              to={`/verify/${encodeURIComponent(formData.uniqueId || 'EDU-2026-8841')}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all"
            >
              <FileText className="w-3.5 h-3.5" />
              Test Verification Page
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>

          {/* Side-by-Side Preview Grid */}
          <div
            className={`grid gap-5 ${
              doubleSided ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1 max-w-3xl mx-auto'
            }`}
          >
            {/* FRONT PREVIEW CARD */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-600 text-white text-[11px] font-bold uppercase tracking-wider">
                  FRONT
                </span>
                <span className="text-[11px] font-medium text-slate-500">
                  {isDegree
                    ? 'Completion Certificate'
                    : docType === 'student-id'
                    ? 'Student Photo & Identity'
                    : 'Library Member Front'}
                </span>
              </div>

              <div className="bg-slate-100/80 rounded-xl p-3 border border-slate-200/80 flex items-center justify-center">
                <ScaledPreviewFrame nativeWidth={nativeW} nativeHeight={nativeH}>
                  {renderFront(null)}
                </ScaledPreviewFrame>
              </div>
            </div>

            {/* BACK PREVIEW CARD */}
            {doubleSided && (
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500 text-slate-950 text-[11px] font-bold uppercase tracking-wider">
                    BACK
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    {isDegree
                      ? 'Academic Transcript / Grade Sheet'
                      : docType === 'student-id'
                      ? 'Address, Blood Group & Rules'
                      : 'Rules, Barcode & Return Log'}
                  </span>
                </div>

                <div className="bg-slate-100/80 rounded-xl p-3 border border-slate-200/80 flex items-center justify-center">
                  <ScaledPreviewFrame nativeWidth={nativeW} nativeHeight={nativeH}>
                    {renderBack(null)}
                  </ScaledPreviewFrame>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* HIDDEN UNSCALED EXPORT CONTAINER FOR RAZOR-SHARP html2canvas (scale: 3) */}
      <div
        aria-hidden="true"
        className="no-print fixed -left-[20000px] top-0 pointer-events-none opacity-100"
      >
        <div>{renderFront(exportFrontRef)}</div>
        {doubleSided && <div className="mt-4">{renderBack(exportBackRef)}</div>}
      </div>

      {/* DEDICATED PRINT CONTAINER (@media print prints ONLY this cleanly) */}
      <div className="hidden print-only-container">
        {isDegree ? (
          <div>
            <div className="print-degree-sheet print-page-break flex items-center justify-center">
              {renderFront(null)}
            </div>
            {doubleSided && (
              <div className="print-degree-sheet flex items-center justify-center">
                {renderBack(null)}
              </div>
            )}
          </div>
        ) : (
          <div className="print-cr80-sheet">
            <div className="flex flex-col items-center gap-1">
              <span className="text-[10px] font-bold uppercase text-slate-600">
                Front Side
              </span>
              <div className="print-cr80-card rounded-xl overflow-hidden">
                <div
                  style={{
                    width: '476px',
                    height: '300px',
                    transform: 'scale(0.679)',
                    transformOrigin: 'top left',
                  }}
                >
                  {renderFront(null)}
                </div>
              </div>
            </div>
            {doubleSided && (
              <div className="flex flex-col items-center gap-1">
                <span className="text-[10px] font-bold uppercase text-slate-600">
                  Back Side
                </span>
                <div className="print-cr80-card rounded-xl overflow-hidden">
                  <div
                    style={{
                      width: '476px',
                      height: '300px',
                      transform: 'scale(0.679)',
                      transformOrigin: 'top left',
                    }}
                  >
                    {renderBack(null)}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
