import type { Metadata } from 'next';
import { MapPin } from 'lucide-react';
import { ShareActions } from '../../../cart/share/[token]/ShareActions';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  'https://api.mintarestro.com/api/v1/minta-fresh';

const WEB_URL = process.env.NEXT_PUBLIC_WEB_URL || 'https://mintarestro.com';

interface SharedAddressResponse {
  success: boolean;
  data?: {
    token: string;
    type: string;
    city?: string | null;
    mainAddress?: string | null;
    landMark?: string | null;
    receiverName?: string | null;
    completeAddress: string;
  };
}

async function fetchSharedAddress(token: string) {
  try {
    const res = await fetch(`${API_URL}/user/address/share/${token}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const json: SharedAddressResponse = await res.json();
    return json.success ? json.data ?? null : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ token: string }>;
}): Promise<Metadata> {
  const { token } = await params;
  const address = await fetchSharedAddress(token);

  const title = 'Minta Restro';
  const description = address
    ? `Shared ${address.type?.toLowerCase() || 'delivery'} address${
        address.city ? ` in ${address.city}` : ''
      } — Tap to save in Minta Restro`
    : 'Tap to save this delivery address in Minta Restro';

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${WEB_URL}/address/share/${token}`,
      siteName: 'Minta Restro',
      type: 'website',
      images: [`${WEB_URL}/logo/brand-logo.jpg`],
    },
  };
}

export default async function SharedAddressPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const address = await fetchSharedAddress(token);
  const deepLink = `mintarestro://address/share/${token}`;
  const shareUrl = `${WEB_URL}/address/share/${token}`;
  const whatsappText = `Hey, please use this address to send the order 👇\n${shareUrl}`;

  const label =
    address?.type === 'HOME'
      ? 'Home'
      : address?.type === 'WORK'
      ? 'Work'
      : 'Other';

  return (
    <main className="min-h-screen flex items-center justify-center bg-neutral-950 text-white px-4 py-10">
      <script
        dangerouslySetInnerHTML={{
          __html: `setTimeout(function(){ window.location.href = ${JSON.stringify(deepLink)}; }, 150);`,
        }}
      />
      <div className="max-w-md w-full rounded-2xl bg-neutral-900 border border-neutral-800 p-6 space-y-5 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
            <MapPin className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Minta Restro
            </p>
            <h1 className="text-lg font-bold">Shared Delivery Address</h1>
          </div>
          {address ? (
            <span className="ml-auto text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              {label}
            </span>
          ) : null}
        </div>

        <div className="rounded-xl bg-neutral-950/60 border border-neutral-800 p-4 space-y-1.5">
          {address?.receiverName ? (
            <p className="text-sm font-semibold text-white">
              {address.receiverName}
            </p>
          ) : null}
          <p className="text-sm text-neutral-300 leading-relaxed">
            {address
              ? address.completeAddress
              : 'Open the Minta Restro app to automatically save this delivery address.'}
          </p>
          {address?.landMark ? (
            <p className="text-xs text-neutral-400">
              Landmark: {address.landMark}
            </p>
          ) : null}
          {address?.city ? (
            <p className="text-xs text-neutral-400">{address.city}</p>
          ) : null}
        </div>

        <ShareActions
          deepLink={deepLink}
          shareUrl={shareUrl}
          whatsappText={whatsappText}
          primaryLabel="Save Address in Minta Restro App"
        />
      </div>
    </main>
  );
}
