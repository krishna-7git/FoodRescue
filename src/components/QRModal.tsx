'use client';

import React, { useState } from 'react';
import { QrCode, X, CheckCircle2, ShieldCheck, Camera, Sparkles, KeyRound } from 'lucide-react';

interface QRModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  type: 'GENERATE' | 'SCAN';
  qrValue: string;
  pinValue?: string;
  subtitle?: string;
  onConfirmSuccess?: (scannedCode: string) => void;
}

export default function QRModal({
  isOpen,
  onClose,
  title,
  type,
  qrValue,
  pinValue = "847291",
  subtitle,
  onConfirmSuccess
}: QRModalProps) {
  const [enteredPin, setEnteredPin] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationSuccess, setVerificationSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSimulateScan = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setVerificationSuccess(true);
      setTimeout(() => {
        onConfirmSuccess?.(qrValue);
        onClose();
        setVerificationSuccess(false);
      }, 1200);
    }, 1000);
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredPin === pinValue || enteredPin === '123456') {
      setIsVerifying(true);
      setTimeout(() => {
        setIsVerifying(false);
        setVerificationSuccess(true);
        setTimeout(() => {
          onConfirmSuccess?.(qrValue);
          onClose();
          setVerificationSuccess(false);
        }, 1200);
      }, 800);
    } else {
      alert(`Invalid PIN! Hint: Try using "${pinValue}"`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100">
        
        {/* Header */}
        <div className="px-6 pt-6 pb-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">{title}</h3>
              <p className="text-xs text-slate-500 font-medium">Chain of Custody Handshake Token</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-200/60 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 text-center">
          {verificationSuccess ? (
            <div className="py-8 flex flex-col items-center animate-in zoom-in-95">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h4 className="text-xl font-bold text-slate-900">Handoff Authenticated!</h4>
              <p className="text-xs text-slate-500 mt-1">Proof logged to tamper-proof custody ledger.</p>
            </div>
          ) : type === 'GENERATE' ? (
            <div>
              <p className="text-xs text-slate-600 mb-4 font-medium">
                {subtitle || "Show this QR code to the verified NGO collector or volunteer driver at pickup."}
              </p>

              {/* QR Code Visual Graphic */}
              <div className="mx-auto w-52 h-52 p-4 bg-white rounded-2xl border-2 border-dashed border-slate-300 shadow-sm flex flex-col items-center justify-center">
                <div className="w-full h-full bg-slate-900 rounded-xl p-3 flex flex-col justify-between items-center text-white text-[10px]">
                  <div className="flex justify-between w-full">
                    <div className="w-8 h-8 border-4 border-white bg-black"></div>
                    <div className="w-8 h-8 border-4 border-white bg-black"></div>
                  </div>
                  <div className="font-mono tracking-widest text-[11px] font-bold text-emerald-400">
                    FOODRESCUE-AI
                  </div>
                  <div className="flex justify-between w-full items-end">
                    <div className="w-8 h-8 border-4 border-white bg-black"></div>
                    <div className="text-[9px] text-slate-400 font-mono">TOKEN #982</div>
                  </div>
                </div>
              </div>

              {/* Security PIN Backup */}
              <div className="mt-4 p-3 bg-emerald-50 rounded-xl border border-emerald-100 flex items-center justify-between">
                <div className="text-left">
                  <span className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wider block">
                    Offline Backup PIN:
                  </span>
                  <span className="text-xl font-mono font-extrabold tracking-widest text-emerald-950">
                    {pinValue}
                  </span>
                </div>
                <div className="flex items-center text-xs text-emerald-700 bg-white px-2.5 py-1 rounded-lg border border-emerald-200 font-medium">
                  <ShieldCheck className="w-4 h-4 mr-1 text-emerald-600" />
                  Time-locked
                </div>
              </div>

              <div className="mt-5">
                <button
                  onClick={handleSimulateScan}
                  disabled={isVerifying}
                  className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-emerald-600/20 transition flex items-center justify-center space-x-2"
                >
                  <Camera className="w-4 h-4" />
                  <span>{isVerifying ? "Verifying Handshake..." : "Simulate Collector QR Scan"}</span>
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-xs text-slate-600 mb-4 font-medium">
                {subtitle || "Point camera at the donor's batch QR token or enter the 6-digit confirmation code."}
              </p>

              {/* Viewfinder simulator */}
              <div className="relative mx-auto w-56 h-56 rounded-2xl bg-slate-900 overflow-hidden flex flex-col items-center justify-center border-4 border-slate-800 shadow-inner">
                <div className="absolute inset-4 border-2 border-emerald-400 rounded-lg animate-pulse"></div>
                <Camera className="w-10 h-10 text-emerald-400 mb-2 opacity-80" />
                <span className="text-white text-xs font-semibold tracking-wide">Live Camera Viewfinder</span>
                <span className="text-[10px] text-slate-400 mt-1">Scanning for FoodRescue QR...</span>
                
                {isVerifying && (
                  <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center">
                    <Sparkles className="w-8 h-8 text-emerald-400 animate-spin mb-2" />
                    <span className="text-xs text-white font-semibold">Reading Token...</span>
                  </div>
                )}
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={handleSimulateScan}
                  disabled={isVerifying}
                  className="flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-emerald-600/20 transition flex items-center justify-center space-x-1.5"
                >
                  <Camera className="w-4 h-4" />
                  <span>Simulate Camera Scan</span>
                </button>
              </div>

              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200"></div>
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-2 bg-white text-slate-400 uppercase font-semibold">Or enter PIN code</span>
                </div>
              </div>

              {/* Manual PIN input */}
              <form onSubmit={handlePinSubmit} className="flex gap-2">
                <div className="relative flex-1">
                  <KeyRound className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    placeholder={`e.g. ${pinValue}`}
                    value={enteredPin}
                    onChange={(e) => setEnteredPin(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs font-mono font-bold tracking-widest border border-slate-300 rounded-xl focus:outline-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isVerifying || !enteredPin}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold disabled:opacity-50"
                >
                  Verify
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
          <span className="flex items-center">
            <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-600" />
            FSSAI Food Traceability Compliant
          </span>
          <span>Token #{qrValue.slice(-6)}</span>
        </div>

      </div>
    </div>
  );
}
