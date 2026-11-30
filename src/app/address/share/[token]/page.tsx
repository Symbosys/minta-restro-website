import type { Metadata } from 'next';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'https://api.mintafresh.com/api/v1';

interface SharedAddressResponse {
  success: boolean;
  data?: {
    token: string;
    type: string;
    city?: string | null;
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

  const title = 'Minta Fresh';
  const description = address
    ? `Shared delivery address${address.city ? ` in ${address.city}` : ''} — Tap to save in Minta Fresh`
    : 'Tap to save this delivery address in Minta Fresh';

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `https://mintafresh.com/address/share/${token}`,
      siteName: 'Minta Fresh',
      type: 'website',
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
  const deepLink = `mintafresh://address/share/${token}`;

  return (
    <main className="min-h-screen flex items-center justify-center bg-neutral-950 text-white px-4">
      <script
        dangerouslySetInnerHTML={{
          __html: `setTimeout(function(){ window.location.href = ${JSON.stringify(deepLink)}; }, 150);`,
        }}
      />
      <div className="max-w-md w-full rounded-2xl bg-neutral-900 border border-neutral-800 p-6 text-center space-y-4">
        <h1 className="text-xl font-bold">Shared Delivery Address</h1>
        <p className="text-sm text-neutral-300">
          {address
            ? address.completeAddress
            : 'Open the Minta Fresh app to automatically save this delivery address.'}
        </p>
        <a
          href={deepLink}
          className="inline-block w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-semibold text-white transition"
        >
          Save Address in Minta Fresh App
        </a>
      </div>
    </main>
  );
}
