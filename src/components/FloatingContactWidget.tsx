import React, { useState } from 'react';
import { Check, Copy, MessageCircle, MessageSquare, Send, X } from 'lucide-react';
import { PROGRAMS } from '../data/lpuData';
import {
  buildSmsUrl,
  buildTrackedStudentMessage,
  buildWhatsAppUrl,
  COUNSELOR_PHONE_DISPLAY,
} from '../utils/messaging';

type ChannelMode = 'whatsapp' | 'sms';

export const FloatingContactWidget: React.FC = () => {
  const [openChannel, setOpenChannel] = useState<ChannelMode | null>(null);
  const [studentName, setStudentName] = useState('');
  const [programId, setProgramId] = useState('mba');
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const selectedProgram = PROGRAMS.find((p) => p.id === programId);

  const payload = {
    studentName,
    programTitle: selectedProgram ? `${selectedProgram.shortCode} (${selectedProgram.title})` : 'Online Degree',
    query: query.trim() || 'Please share fee structure, scholarship & admission details.',
  };

  const whatsappHref = buildWhatsAppUrl(payload);
  const smsHref = buildSmsUrl(payload);
  const previewMessage = buildTrackedStudentMessage(payload);

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(previewMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  return (
    <div className="fixed right-4 bottom-16 sm:bottom-4 z-40 flex flex-col items-end gap-3">
      {/* Compact Source-Tagged Quick Message Drawer */}
      {openChannel && (
        <div
          role="dialog"
          aria-label="Message LPU Online Counselor"
          className="w-[330px] sm:w-[360px] bg-white border border-zinc-200 rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div
            className={`px-4 py-3.5 text-white flex items-center justify-between gap-2 ${
              openChannel === 'whatsapp' ? 'bg-[#128C7E]' : 'bg-[#F37321]'
            }`}
          >
            <div>
              <p className="font-display text-sm font-bold leading-tight">
                {openChannel === 'whatsapp'
                  ? 'WhatsApp Admission Help'
                  : 'Normal SMS Admission Help'}
              </p>
              <p className="text-[11px] text-white/90 font-mono tabular-nums mt-0.5">
                +91 {COUNSELOR_PHONE_DISPLAY} · Online LPU Website
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpenChannel(null)}
              aria-label="Close message box"
              className="w-8 h-8 rounded-full hover:bg-white/15 inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Channel Switcher */}
          <div className="p-3 border-b border-zinc-100 bg-zinc-50">
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-zinc-200/70 rounded-lg">
              <button
                type="button"
                onClick={() => setOpenChannel('whatsapp')}
                className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  openChannel === 'whatsapp'
                    ? 'bg-white text-[#128C7E] shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                WhatsApp Message
              </button>
              <button
                type="button"
                onClick={() => setOpenChannel('sms')}
                className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  openChannel === 'sms'
                    ? 'bg-white text-[#C2410C] shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Normal SMS
              </button>
            </div>
          </div>

          {/* Quick Composer */}
          <div className="p-4 space-y-3">
            <div>
              <label
                htmlFor="widget-student-name"
                className="block text-[11px] font-medium text-zinc-600 mb-1"
              >
                Your Name (Optional)
              </label>
              <input
                id="widget-student-name"
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Enter student name"
                className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label
                htmlFor="widget-program"
                className="block text-[11px] font-medium text-zinc-600 mb-1"
              >
                Interested Program
              </label>
              <select
                id="widget-program"
                value={programId}
                onChange={(e) => setProgramId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                {PROGRAMS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.shortCode} — {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="widget-query"
                className="block text-[11px] font-medium text-zinc-600 mb-1"
              >
                Your Message
              </label>
              <textarea
                id="widget-query"
                rows={2}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask about fees, EMI, scholarship, or admission..."
                className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            {/* Live Preview of Website Source Tag */}
            <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 text-[11px] text-zinc-700">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-semibold text-zinc-900">
                  Auto-tagged Website Source:
                </span>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex items-center gap-1 text-[10px] font-semibold text-zinc-600 hover:text-zinc-950 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-[11px] text-zinc-600 leading-snug max-h-20 overflow-y-auto">
                {previewMessage}
              </pre>
            </div>

            {/* Action Link */}
            {openChannel === 'whatsapp' ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-bold text-white bg-[#25D366] hover:bg-[#1ebe5d] rounded-lg transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                Send WhatsApp to {COUNSELOR_PHONE_DISPLAY}
              </a>
            ) : (
              <a
                href={smsHref}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-bold text-white bg-[#F37321] hover:bg-[#dc6214] rounded-lg transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Send Normal SMS to {COUNSELOR_PHONE_DISPLAY}
              </a>
            )}
          </div>
        </div>
      )}

      {/* Floating Action Buttons (matching official bottom-right WhatsApp + Message circles) */}
      <div className="flex flex-col items-center gap-2.5">
        <button
          type="button"
          onClick={() =>
            setOpenChannel((prev) => (prev === 'whatsapp' ? null : 'whatsapp'))
          }
          aria-label="Send WhatsApp message to 6388603391"
          title="WhatsApp Message (6388603391)"
          className="w-12 h-12 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#25D366]"
        >
          <MessageCircle className="w-6 h-6" />
        </button>

        <button
          type="button"
          onClick={() => setOpenChannel((prev) => (prev === 'sms' ? null : 'sms'))}
          aria-label="Send Normal SMS message to 6388603391"
          title="Normal Message / SMS (6388603391)"
          className="w-12 h-12 rounded-full bg-[#F37321] hover:bg-[#dc6214] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#F37321]"
        >
          <MessageSquare className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
