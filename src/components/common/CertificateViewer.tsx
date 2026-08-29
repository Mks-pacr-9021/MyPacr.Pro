import React, { useRef } from 'react';
import { Certificate } from '../../types';
import { QRCodeSVG } from 'qrcode.react';
import { Printer, Download, Award, CheckCircle2, ShieldCheck, X } from 'lucide-react';

interface CertificateViewerProps {
  certificate: Certificate;
  onClose?: () => void;
  isModal?: boolean;
}

export const CertificateViewer: React.FC<CertificateViewerProps> = ({
  certificate,
  onClose,
  isModal = true,
}) => {
  const printRef = useRef<HTMLDivElement>(null);
  const verifyUrl = `${window.location.origin}/verify/certificate/${certificate.certificateId}`;

  const handlePrint = () => {
    window.print();
  };

  const content = (
    <div className="bg-white text-slate-900 p-8 sm:p-12 rounded-xl shadow-2xl border-8 border-double border-blue-900 max-w-3xl mx-auto relative overflow-hidden font-serif">
      {/* Subtle Background Watermark */}
      <div className="absolute inset-0 flex items-center justify-center opacity-4 pointer-events-none select-none">
        <Award className="w-96 h-96 text-blue-900" />
      </div>

      {/* Top Header */}
      <div className="text-center border-b-2 border-amber-600/40 pb-6 relative z-10">
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-full bg-blue-900 text-white flex items-center justify-center shadow-md">
            <Award className="w-7 h-7 text-amber-300" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-wider text-blue-950 font-sans">
              Campus360 Institute of Technology
            </h1>
            <p className="text-xs tracking-widest text-slate-600 uppercase font-sans font-semibold">
              Autonomous Institution • Affiliated to State University • Accredited 'A++' by NAAC
            </p>
          </div>
        </div>
      </div>

      {/* Certificate Title */}
      <div className="text-center my-6 relative z-10">
        <span className="text-xs font-bold uppercase tracking-widest text-amber-700 bg-amber-50 px-4 py-1 rounded-full border border-amber-200 font-sans">
          Office of Academic Affairs & Registrar
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold mt-4 text-slate-900 italic">
          {certificate.title}
        </h2>
        <p className="text-xs font-mono text-slate-500 mt-1 font-sans">
          Certificate Ref No: <span className="font-bold text-blue-900">{certificate.certificateId}</span>
        </p>
      </div>

      {/* Body Content */}
      <div className="my-6 text-sm sm:text-base leading-relaxed text-slate-700 relative z-10 text-justify font-sans">
        <p className="mb-4">
          This is to officially certify that <strong className="text-slate-950 font-bold underline underline-offset-4">{certificate.studentName}</strong>, bearing University Registration Number <strong className="text-slate-950 font-bold">{certificate.studentRegisterNumber}</strong>, is a bonafide student of <strong>{certificate.courseName}</strong> in the Department of <strong>{certificate.departmentName}</strong> for the Academic Year <strong>{certificate.academicYear}</strong>.
        </p>

        {certificate.type === 'MERIT' && (
          <p className="mb-4 bg-amber-50/70 p-3 rounded border-l-4 border-amber-500 text-amber-900 font-medium">
            This distinction is conferred in recognition of outstanding academic diligence, achieving high scholastic ranking in semester examinations with top honors.
          </p>
        )}

        {certificate.type === 'ATTENDANCE' && (
          <p className="mb-4 bg-emerald-50/70 p-3 rounded border-l-4 border-emerald-500 text-emerald-900 font-medium">
            This student has maintained satisfactory lecture and laboratory attendance compliance adhering strictly to statutory university requirements.
          </p>
        )}

        {certificate.purpose && (
          <p className="text-xs text-slate-500 italic mt-2">
            Issued for the purpose of: {certificate.purpose}
          </p>
        )}
      </div>

      {/* Signatures and QR Code */}
      <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6 relative z-10 font-sans">
        {/* QR Code Verification */}
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white border border-slate-300 rounded shadow-xs">
            <QRCodeSVG value={verifyUrl} size={70} level="M" />
          </div>
          <div>
            <div className="flex items-center gap-1 text-xs font-bold text-emerald-700">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Tamper-Proof Digital Verification</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Scan with any camera or visit:
            </p>
            <p className="text-[10px] font-mono text-blue-700 truncate max-w-[180px]">
              /verify/certificate/{certificate.certificateId}
            </p>
          </div>
        </div>

        {/* Date & Signatures */}
        <div className="flex items-center gap-8 text-center text-xs">
          <div>
            <p className="text-[11px] text-slate-400">Date of Issue</p>
            <p className="font-semibold text-slate-800 mt-0.5">{certificate.issuedDate}</p>
          </div>
          <div>
            <div className="h-9 flex items-end justify-center">
              <span className="font-serif italic font-bold text-blue-900 text-sm">Dr. Rajesh Kumar</span>
            </div>
            <p className="border-t border-slate-400 pt-1 font-semibold text-slate-700">Head of Department</p>
          </div>
          <div>
            <div className="h-9 flex items-end justify-center">
              <span className="font-serif italic font-bold text-blue-950 text-sm">Dr. S. V. Rangarajan</span>
            </div>
            <p className="border-t border-slate-400 pt-1 font-semibold text-slate-700">Principal & Registrar</p>
          </div>
        </div>
      </div>
    </div>
  );

  if (!isModal) {
    return (
      <div>
        <div className="mb-4 flex items-center justify-end gap-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-500 text-zinc-950 rounded-xl text-xs font-bold hover:bg-emerald-400 shadow-md shadow-emerald-500/20 transition"
          >
            <Printer className="w-4 h-4" />
            Print / Save as PDF
          </button>
        </div>
        {content}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#09090b]/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="relative w-full max-w-3xl my-8">
        <div className="bg-[#18181b] border-t border-x border-[#27272a] text-white px-5 py-3.5 rounded-t-2xl flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Award className="w-4 h-4 text-emerald-400" />
            <span className="font-serif italic">Digital Certificate Preview</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-500 text-zinc-950 text-xs font-bold rounded-xl hover:bg-emerald-400 transition"
            >
              <Printer className="w-3.5 h-3.5" />
              Print
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-[#27272a] transition"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
        <div className="bg-[#09090b] border-b border-x border-[#27272a] p-4 rounded-b-2xl max-h-[85vh] overflow-y-auto">
          {content}
        </div>
      </div>
    </div>
  );
};
