'use client';

import React, { useEffect, useState } from 'react';
import { useUser } from '../../../../context/UserContext';
import { initWhatsappSession, checkWhatsappStatus, getWhatsappQr } from '../../../../lib/api';
import { Smartphone, RefreshCw, CheckCircle, AlertTriangle } from 'lucide-react';

export default function WhatsappConnectionPage() {
  const { userId } = useUser();
  const [status, setStatus] = useState<string>('LOADING');
  const [loading, setLoading] = useState(true);
  const [qrBase64, setQrBase64] = useState<string | null>(null);

  // Poll status every 5 seconds if we are waiting for a scan
  useEffect(() => {
    if (!userId) return;

    let pollInterval: NodeJS.Timeout;

    const initializeAndPoll = async () => {
      try {
        setLoading(true);
        // Start or initialize session
        await initWhatsappSession(userId);
        
        // Initial check
        const { status: initialStatus } = await checkWhatsappStatus(userId);
        setStatus(initialStatus);
        setLoading(false);

        // Polling
        pollInterval = setInterval(async () => {
          try {
            const { status: currentStatus } = await checkWhatsappStatus(userId);
            setStatus(currentStatus);
            
            if (currentStatus === 'SCAN_QR_CODE') {
              try {
                const b64 = await getWhatsappQr(userId);
                if (b64) {
                  console.log("Here is the file: ", b64)
                  setQrBase64(b64);
                }
              } catch (e) {
                console.error("Failed to fetch QR base64", e);
              }
            }
            
            // If working, no need to poll as aggressively, but we keep it
            // simple and just poll constantly, or stop if WORKING
            if (currentStatus === 'WORKING') {
              clearInterval(pollInterval);
            }
          } catch (e) {
            console.error('Failed to poll status', e);
          }
        }, 15000); // Poll every 15 seconds to reduce server load
      } catch (error) {
        console.error('Failed to initialize session', error);
        setStatus('ERROR');
        setLoading(false);
      }
    };

    initializeAndPoll();

    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [userId]);

  if (!userId) return null;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-800">WhatsApp Web Connection</h1>
        <p className="text-slate-500 mt-2">
          Link your WhatsApp account to the AI agent service. This enables background data extraction from your conversations.
        </p>
      </div>

      <div className="bg-white/80 backdrop-blur-xl border border-white rounded-[32px] p-8 shadow-[0_8px_40px_rgb(0,0,0,0.04)] min-h-[400px] flex flex-col items-center justify-center text-center">
        {loading ? (
          <div className="flex flex-col items-center text-slate-400">
            <svg className="animate-spin h-12 w-12 text-emerald-500 mb-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Starting Service</h3>
            <p className="text-sm font-medium">Please wait while we initialize your secure WhatsApp connection...</p>
          </div>
        ) : status === 'WORKING' ? (
          <div className="flex flex-col items-center">
            <div className="w-24 h-24 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mb-6">
              <CheckCircle size={48} />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">Connected Successfully</h3>
            <p className="text-slate-500 mb-6 max-w-md">
              Your WhatsApp account is securely connected. The AI agent can now read incoming messages and extract fields automatically.
            </p>
            <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-bold bg-emerald-50 text-emerald-600">
              Session Active
            </span>
          </div>
        ) : status === 'SCAN_QR_CODE' ? (
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-inner">
              <Smartphone size={32} />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">Scan to Connect</h3>
            <p className="text-slate-500 mb-8 max-w-sm">
              Open WhatsApp on your phone, tap Menu or Settings and select <strong>Linked Devices</strong>. Point your phone to this screen to capture the code.
            </p>
            
            <div className="bg-white p-4 rounded-3xl shadow-lg border border-slate-100 min-w-[280px] min-h-[280px] flex items-center justify-center">
              {/* Load QR code from our backend endpoint */}
              {qrBase64 ? (
                <img 
                  src={`data:image/jpg;base64,${qrBase64}`} 
                  alt="WhatsApp QR Code"
                  className="w-64 h-64 object-contain rounded-xl"
                />
              ) : (
                <div className="flex flex-col items-center text-slate-400">
                  <RefreshCw size={24} className="animate-spin text-blue-500 mb-2" />
                  <span className="text-sm font-bold">Generating QR...</span>
                </div>
              )}
            </div>
            <div className="mt-8 flex items-center gap-2 text-sm font-bold text-slate-400">
              <RefreshCw size={16} className="animate-spin text-blue-500" />
              Waiting for scan...
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center mb-6">
              <AlertTriangle size={36} />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">Connection Status: {status}</h3>
            <p className="text-slate-500 mb-6 max-w-md">
              The WhatsApp service is currently in a <strong>{status}</strong> state. Please wait or check your local WAHA docker container.
            </p>
            <button 
              onClick={() => window.location.reload()}
              className="py-3 px-8 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-bold transition-all shadow-md shadow-blue-600/20"
            >
              Refresh Status
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
