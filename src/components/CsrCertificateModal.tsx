'use client';

import React from 'react';
import { 
  X, 
  Printer, 
  Award, 
  ShieldCheck, 
  Leaf, 
  CheckCircle2, 
  FileText, 
  QrCode,
  Download
} from 'lucide-react';
import { CsrCertificate } from '@/types';
import { formatDateTime } from '@/lib/utils';

interface CsrCertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  certificate: CsrCertificate | null;
}

export default function CsrCertificateModal({
  isOpen,
  onClose,
  certificate
}: CsrCertificateModalProps) {
  if (!isOpen || !certificate) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[90vh]">
        
        {/* Top Control Bar (Hidden during print) */}
        <div className="px-6 py-3.5 bg-slate-900 text-white flex items-center justify-between print:hidden">
          <div className="flex items-center space-x-2">
            <Award className="w-5 h-5 text-amber-400" />
            <span className="font-bold text-xs uppercase tracking-wider">Official ESG & Carbon Offset Certificate</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save as PDF</span>
            </button>
            <button 
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-full transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Certificate Body */}
        <div className="p-8 sm:p-10 overflow-y-auto bg-gradient-to-b from-amber-50/40 via-white to-emerald-50/30 print:p-8 print:m-0" id="certificate-print-area">
          
          {/* Certificate Ornate Border */}
          <div className="border-4 border-double border-amber-600/40 p-6 sm:p-8 rounded-2xl relative bg-white/80 shadow-xs">
            
            {/* Corner Emblems */}
            <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-amber-600"></div>
            <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-amber-600"></div>
            <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-amber-600"></div>
            <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-amber-600"></div>

            {/* Header */}
            <div className="text-center space-y-1">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-tr from-amber-500 to-emerald-500 text-white shadow-md mx-auto mb-2">
                <Leaf className="w-7 h-7" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight font-serif uppercase">
                Certificate of Environmental & Community Impact
              </h2>
              <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-800">
                National Food Rescue & Carbon Abatement Registry
              </p>
              <p className="text-[10px] text-slate-400 font-mono">
                Certificate Reference: {certificate.certificateNumber}
              </p>
            </div>

            {/* Recipient / Donor Statement */}
            <div className="my-6 text-center space-y-2">
              <p className="text-xs text-slate-500 italic">This official recognition is presented to</p>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 underline decoration-amber-400 decoration-2 underline-offset-4">
                {certificate.donorOrgName}
              </h3>
              <p className="text-[11px] text-slate-600 font-medium">
                FSSAI License ID: <strong className="text-slate-900">{certificate.donorFssaiLicense}</strong>
              </p>
              <p className="text-xs text-slate-600 max-w-lg mx-auto leading-relaxed pt-2">
                In formal commendation for diverting safe surplus food away from municipal landfill decomposition, directly alleviating local hunger and preventing verified greenhouse gas emissions.
              </p>
            </div>

            {/* Certified Metrics Grid */}
            <div className="my-6 grid grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Surplus Rescued</span>
                <span className="text-lg sm:text-xl font-extrabold text-emerald-600 font-serif">
                  {certificate.mealsRescued} Meals
                </span>
                <span className="text-[10px] text-slate-500 block">({certificate.foodWeightKg} kg diverted)</span>
              </div>
              <div className="border-x border-slate-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Carbon Offset</span>
                <span className="text-lg sm:text-xl font-extrabold text-teal-600 font-serif">
                  {certificate.co2eAvertedKg} kg CO₂e
                </span>
                <span className="text-[10px] text-slate-500 block">Methane emissions averted</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Beneficiary Point</span>
                <span className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-1">
                  {certificate.beneficiaryShelter}
                </span>
                <span className="text-[10px] text-blue-600 block">Via {certificate.recipientNgoName}</span>
              </div>
            </div>

            {/* Signatures & Seal */}
            <div className="pt-4 border-t border-slate-200 flex items-end justify-between text-left">
              <div>
                <div className="flex items-center space-x-1.5 text-emerald-700 text-xs font-bold mb-1">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verified Chain of Custody</span>
                </div>
                <p className="text-[10px] font-mono text-slate-400">
                  Hash: {certificate.verificationHash}
                </p>
                <p className="text-[10px] text-slate-500">
                  Issued: {formatDateTime(certificate.issueDate)}
                </p>
              </div>

              <div className="text-right">
                <div className="w-20 h-10 border-b border-slate-400 flex items-center justify-center mx-auto mb-1">
                  <span className="font-serif italic text-sm text-slate-700">FoodRescue AI</span>
                </div>
                <span className="text-[10px] font-bold uppercase text-slate-500 block">
                  Autonomous Verification Authority
                </span>
              </div>
            </div>

          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500 print:hidden">
          <span>Compliant with Indian CSR Schedule VII & ESG Scope 3 guidelines.</span>
          <span className="font-mono">FSSAI Ref #9821</span>
        </div>

      </div>
    </div>
  );
}
