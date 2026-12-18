import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Cloud,
  CreditCard,
  ExternalLink,
  FolderOpen,
  Lock,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import {
  deleteDocumentRecord,
  isFirebaseConfigured,
  listDocumentRecords,
  signInAdmin,
  signOutAdmin,
  signUpAdmin,
  subscribeToAuth,
} from '../firebase';
import { formatDisplayDate } from '../utils/documentDefaults';

const TYPE_META = {
  degree: { label: 'Degree / Certificate', badge: 'bg-indigo-100 text-indigo-800', icon: Award },
  'student-id': { label: 'Student ID Card', badge: 'bg-blue-100 text-blue-800', icon: CreditCard },
  library: { label: 'Library Card', badge: 'bg-emerald-100 text-emerald-800', icon: BookOpen },
};

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('admin@apexinstitute.edu');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [records, setRecords] = useState([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    const unsub = subscribeToAuth((u) => {
      setUser(u);
      setAuthReady(true);
    });
    return () => unsub && unsub();
  }, []);

  async function fetchRecords() {
    setLoadingRecords(true);
    try {
      const items = await listDocumentRecords();
      setRecords(items);
    } catch (err) {
      console.error('Failed to load records:', err);
    } finally {
      setLoadingRecords(false);
    }
  }

  useEffect(() => {
    if (user) {
      fetchRecords();
    }
  }, [user]);

  async function handleAuthSubmit(e) {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const fn = isSignUp ? signUpAdmin : signInAdmin;
      const loggedUser = await fn(email, password || 'demo1234');
      setUser(loggedUser);
    } catch (err) {
      setAuthError(err.message || 'Authentication failed');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleSignOut() {
    await signOutAdmin();
    setUser(null);
  }

  async function handleDelete(id) {
    await deleteDocumentRecord(id);
    setRecords((prev) => prev.filter((item) => item.uniqueId !== id && item.id !== id));
  }

  const filteredRecords = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return records.filter((rec) => {
      const matchesType = filterType === 'all' || rec.docType === filterType;
      const matchesQuery =
        !q ||
        (rec.studentName || '').toLowerCase().includes(q) ||
        (rec.uniqueId || '').toLowerCase().includes(q) ||
        (rec.rollNo || '').toLowerCase().includes(q) ||
        (rec.course || '').toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [records, searchTerm, filterType]);

  const counts = useMemo(() => {
    return {
      total: records.length,
      degree: records.filter((r) => r.docType === 'degree').length,
      studentId: records.filter((r) => r.docType === 'student-id').length,
      library: records.filter((r) => r.docType === 'library').length,
    };
  }, [records]);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <Navbar isGenerator={false} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        {!authReady ? (
          <div className="text-center py-20 text-slate-500 text-sm">
            Checking admin session...
          </div>
        ) : !user ? (
          <div className="max-w-md mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 mt-6">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Admin Dashboard {isSignUp ? 'Registration' : 'Sign In'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {isFirebaseConfigured
                ? 'Authenticate with Firebase Auth to manage issued certificates and cards.'
                : 'Firebase .env not configured — sign in with Demo Admin Mode to manage local records.'}
            </p>

            {authError && (
              <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required={isFirebaseConfigured}
                  placeholder={isFirebaseConfigured ? 'Enter password' : 'Optional in Demo Mode'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold transition-all"
              >
                {authLoading
                  ? 'Authenticating...'
                  : isSignUp
                  ? 'Create Admin Account'
                  : 'Access Admin Dashboard'}
              </button>
            </form>

            {isFirebaseConfigured && (
              <button
                type="button"
                onClick={() => setIsSignUp((v) => !v)}
                className="mt-4 w-full text-center text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                {isSignUp
                  ? 'Already have an account? Sign in'
                  : 'Need an admin account? Register'}
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-extrabold text-slate-900">
                    Issued Credentials Dashboard
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      isFirebaseConfigured
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    <Cloud className="w-3 h-3" />
                    {isFirebaseConfigured ? 'Firestore Live' : 'Local Demo Mode'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Signed in as <strong>{user.email}</strong>
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  Create New Document
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Issued', value: counts.total, color: 'text-slate-900' },
                { label: 'Degrees & Transcripts', value: counts.degree, color: 'text-indigo-700' },
                { label: 'Student ID Cards', value: counts.studentId, color: 'text-blue-700' },
                { label: 'Library Cards', value: counts.library, color: 'text-emerald-700' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm"
                >
                  <p className="text-xs font-semibold text-slate-500">{stat.label}</p>
                  <p className={`text-2xl font-extrabold mt-1 ${stat.color}`}>
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Filter + Search Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by Student Name, Unique ID, Roll No, or Course..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="flex items-center gap-1.5">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'degree', label: 'Degrees' },
                  { id: 'student-id', label: 'Student IDs' },
                  { id: 'library', label: 'Library Cards' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilterType(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      filterType === f.id
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Records Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              {loadingRecords ? (
                <div className="p-12 text-center text-sm text-slate-500">
                  Loading records...
                </div>
              ) : filteredRecords.length === 0 ? (
                <div className="p-12 text-center">
                  <ShieldCheck className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-700">
                    No saved documents found
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Generate a document in the Studio and click &ldquo;Save to Firebase&rdquo; to
                    store and verify it here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-4">Unique ID</th>
                        <th className="py-3 px-4">Student</th>
                        <th className="py-3 px-4">Document Type</th>
                        <th className="py-3 px-4">Course</th>
                        <th className="py-3 px-4">Updated</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredRecords.map((rec) => {
                        const meta = TYPE_META[rec.docType] || TYPE_META.degree;
                        return (
                          <tr key={rec.uniqueId || rec.id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-4 font-mono text-xs font-bold text-indigo-700">
                              {rec.uniqueId}
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-bold text-slate-900">
                                {rec.studentName}
                              </div>
                              <div className="text-xs text-slate-500 font-mono">
                                {rec.rollNo}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${meta.badge}`}
                              >
                                {meta.label}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-700 max-w-[240px] truncate">
                              {rec.course}
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-500">
                              {formatDisplayDate(rec.updatedAt)}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center justify-end gap-2">
                                <Link
                                  to={`/?type=${rec.docType}&load=${encodeURIComponent(
                                    rec.uniqueId
                                  )}`}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold"
                                >
                                  <FolderOpen className="w-3.5 h-3.5" />
                                  Edit
                                </Link>
                                <Link
                                  to={`/verify/${encodeURIComponent(rec.uniqueId)}`}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  Verify
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(rec.uniqueId)}
                                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                                  title="Delete Record"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
