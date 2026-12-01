'use client';

import { useState } from 'react';
import { Check, Copy, ExternalLink, Share2 } from 'lucide-react';

interface ShareActionsProps {
  deepLink: string;
  shareUrl: string;
  whatsappText: string;
  primaryLabel: string;
}

export function ShareActions({
  deepLink,
  shareUrl,
  whatsappText,
  primaryLabel,
}: ShareActionsProps) {
  const [copied, setCopied] = useState(false);

  
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;

  return (
    <div className="space-y-3 pt-2">
      <a
        href={deepLink}
        className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-semibold text-white transition"
      >
        <ExternalLink className="w-4 h-4" />
        <span>{primaryLabel}</span>
      </a>

      <div className="grid grid-cols-2 gap-2.5">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-sm font-medium text-white transition"
        >
          <Share2 className="w-4 h-4 text-emerald-400" />
          <span>WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-sm font-medium text-white transition cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-400" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-neutral-300" />
              <span>Copy Link</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
