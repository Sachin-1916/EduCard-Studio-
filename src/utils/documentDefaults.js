export const DEFAULT_TRANSCRIPT_SUBJECTS = [
  { code: 'DCA-101', name: 'Computer Fundamentals', maxMarks: 100, obtainedMarks: 88 },
  { code: 'DCA-102', name: 'MS Office', maxMarks: 100, obtainedMarks: 91 },
  { code: 'DCA-103', name: 'Web Designing', maxMarks: 100, obtainedMarks: 86 },
  { code: 'DCA-104', name: 'Tally', maxMarks: 100, obtainedMarks: 84 },
  { code: 'DCA-105', name: 'C/C++', maxMarks: 100, obtainedMarks: 89 },
  { code: 'DCA-106', name: 'Project Work', maxMarks: 100, obtainedMarks: 94 },
];

export const DEFAULT_ID_RULES =
  '1. This card is strictly non-transferable and property of the Institute.\n2. Must be worn visibly inside campus premises at all times.\n3. Loss of card must be reported immediately to the Admin Office.';

export const DEFAULT_LIBRARY_RULES =
  '1. Maximum 2 books can be issued for up to 14 days.\n2. Late return attracts a fine of ₹5 per day per book.\n3. Handle books with care; damaged or lost books must be replaced.\n4. Silence must be maintained in the reading hall.';

export const INITIAL_FORM_DATA = {
  instituteName: 'APEX INSTITUTE OF COMPUTER EDUCATION',
  instituteTagline: 'ISO 9001:2015 Certified • Recognized Skill & Technical Training Center',
  studentName: 'Aarav Sharma',
  fatherName: 'Rajesh Sharma',
  course: 'Advance Diploma in Computer Application (ADCA)',
  rollNo: 'APEX-2026-0418',
  uniqueId: 'EDU-2026-8841',
  dob: '2004-05-14',
  issueDate: '2026-12-17',
  validUpto: '2028-12-31',
  studentPhoto: '',
  instituteLogo: '',
  // Back side details
  address: '24, Vidya Vihar Colony, Sector 14, Gurugram, Haryana - 122001',
  bloodGroup: 'O+',
  emergencyContact: '+91 98765 43210',
  rules: DEFAULT_ID_RULES,
  libraryRules: DEFAULT_LIBRARY_RULES,
  principalSignature: '',
  libraryBarcode: 'LIB-2026-8841',
  subjects: DEFAULT_TRANSCRIPT_SUBJECTS,
};

export function calculateGrade(percentage) {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C';
  if (percentage >= 40) return 'D';
  return 'F';
}

export function calculateTranscriptSummary(subjects = []) {
  const safeSubjects = Array.isArray(subjects) ? subjects : [];
  const totalMax = safeSubjects.reduce((acc, s) => acc + (Number(s.maxMarks) || 0), 0);
  const totalObtained = safeSubjects.reduce(
    (acc, s) => acc + Math.min(Number(s.obtainedMarks) || 0, Number(s.maxMarks) || 100),
    0
  );
  const percentage = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
  const cgpa = Math.min(10, Number((percentage / 9.5).toFixed(2)));
  const overallGrade = calculateGrade(percentage);
  const passedAll = safeSubjects.every((s) => {
    const max = Number(s.maxMarks) || 100;
    const obt = Number(s.obtainedMarks) || 0;
    return max > 0 ? (obt / max) * 100 >= 40 : true;
  });

  return {
    totalMax,
    totalObtained,
    percentage: Number(percentage.toFixed(2)),
    cgpa: cgpa.toFixed(2),
    overallGrade,
    resultStatus: passedAll ? 'PASS' : 'COMPARTMENT',
  };
}

export function formatDisplayDate(isoDate) {
  if (!isoDate) return '—';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Reads an image file and scales it down to a crisp max dimension so it stays
 * lightweight for Firestore (<1MB doc limit) and crisp for html2canvas.
 */
export function readFileAsDataUrl(file, maxDim = 600) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('No file selected'));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => resolve(e.target.result);
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(mime, 0.9));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}
