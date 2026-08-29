import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db } from '../../services/db';
import { Certificate } from '../../types';
import { CertificateViewer } from '../../components/common/CertificateViewer';
import {
  ShieldCheck,
  ShieldAlert,
  Search,
  ArrowLeft,
  CheckCircle2,
  GraduationCap,
  Calendar,
  Building,
  Award,
} from 'lucide-react';

export const CertificateVerificationPage: React.FC = () => {
  const { certificateId } = useParams<{ certificateId: string }>();
  const [searchId, setSearchId] = useState(certificateId || '');
  const [cert, setCert] = useState<Certificate | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const performSearch = (idToSearch: string) => {
    if (!idToSearch.trim()) return;
    const found = db.getCertificateById(idToSearch.trim());
    setCert(found || null);
    setHasSearched(true);
  };

  useEffect(() => {
    if (certificateId) {
      performSearch(certificateId);
    }
  }, [certificateId]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(searchId);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-[#fafafa] flex flex-col font-sans selection:bg-emerald-500 selection:text-black">
      {/* Top Header */}
      <header className="border-b border-[#27272a] bg-[#09090b]/90 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-8 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-zinc-950">
            <GraduationCap className="w-5 h-5" />
          </div>
          <span className="font-bold text-white tracking-tight font-serif italic">Campus360 Verification Registry</span>
        </Link>
        <Link
          to="/login"
          className="text-xs font-semibold text-zinc-300 hover:text-white flex items-center gap-1 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Return to Portal
        </Link>
      </header>

      {/* Main container */}
      <main className="max-w-4xl w-full mx-auto px-4 py-10 flex-1">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 text-xs font-semibold mb-3">
            <ShieldCheck className="w-4 h-4" />
            Official University Cryptographic Verification Engine
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold font-serif italic text-white">
            Verify Academic Certificate Authenticity
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-2 max-w-xl mx-auto">
            All bonafide documents, merit awards, and attendance letters generated via Campus360 are cryptographically logged with tamper-proof reference identifiers.
          </p>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="mt-6 flex max-w-md mx-auto gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                placeholder="Enter ID (e.g. C360-BON-2024-88421)"
                className="w-full pl-9 pr-3 py-2 bg-[#18181b] border border-[#27272a] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-hidden focus:border-emerald-500"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 rounded-xl text-xs font-bold transition shadow-md shadow-emerald-500/20"
            >
              Verify
            </button>
          </form>
        </div>

        {/* Verification Status Output */}
        {hasSearched && (
          <div className="mt-8">
            {cert ? (
              <div className="space-y-8 animate-in fade-in">
                {/* Verified badge banner */}
                <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-white flex items-center gap-2">
                        Official Record Verified & Active
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500 text-zinc-950 uppercase">
                          Authentic
                        </span>
                      </h2>
                      <p className="text-xs text-emerald-300">
                        Certificate ID <strong className="font-mono text-white">{cert.certificateId}</strong> matches records in the Campus360 Institutional Database.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Render the Certificate View directly */}
                <div className="bg-[#18181b] p-6 rounded-3xl border border-[#27272a]">
                  <CertificateViewer certificate={cert} isModal={false} />
                </div>
              </div>
            ) : (
              <div className="p-8 rounded-3xl bg-rose-950/20 border border-rose-500/30 text-center max-w-md mx-auto">
                <ShieldAlert className="w-12 h-12 text-rose-400 mx-auto mb-3" />
                <h2 className="text-base font-semibold font-serif italic text-white">Record Not Found</h2>
                <p className="text-xs text-rose-200 mt-1">
                  No official certificate with reference identifier <strong className="text-white font-mono">"{searchId}"</strong> was found in the database.
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
