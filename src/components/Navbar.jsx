import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CreditCard,
  Layers,
  LayoutDashboard,
  Sparkles,
} from 'lucide-react';

const DOC_TABS = [
  { id: 'degree', label: 'Degree / Certificate', icon: Award },
  { id: 'student-id', label: 'Student ID Card', icon: CreditCard },
  { id: 'library', label: 'Library Card', icon: BookOpen },
];

export default function Navbar({
  docType,
  onChangeDocType,
  doubleSided,
  onToggleDoubleSided,
  isGenerator = false,
}) {
  const location = useLocation();

  return (
    <header className="no-print sticky top-0 z-40 bg-slate-900 text-white border-b border-slate-800 shadow-md">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* App Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-indigo-600 flex items-center justify-center shadow-inner">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-white block leading-none">
              EduCard <span className="text-amber-400">Studio</span>
            </span>
            <span className="text-[10px] text-slate-400 tracking-wider uppercase">
              Double-Sided Credential Engine
            </span>
          </div>
        </Link>

        {/* Switch Tabs (visible on Generator or navigates back to Generator) */}
        <nav className="flex items-center bg-slate-800/90 p-1 rounded-xl border border-slate-700/80 overflow-x-auto max-w-full">
          {DOC_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = isGenerator && docType === tab.id;
            return isGenerator ? (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeDocType(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  active
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            ) : (
              <Link
                key={tab.id}
                to={`/?type=${tab.id}`}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-700/60 transition-all whitespace-nowrap"
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Double-Sided Mode Toggle + Admin Dashboard Link */}
        <div className="flex items-center gap-2.5">
          {isGenerator && (
            <button
              type="button"
              onClick={onToggleDoubleSided}
              aria-pressed={doubleSided}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                doubleSided
                  ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300 hover:bg-emerald-500/25'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Double-Sided Mode [{doubleSided ? 'ON' : 'OFF'}]</span>
            </button>
          )}

          <Link
            to="/dashboard"
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
              location.pathname === '/dashboard'
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            Admin Dashboard
          </Link>
        </div>
      </div>
    </header>
  );
}
