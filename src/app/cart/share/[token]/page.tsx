import type { Metadata } from 'next';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'https://api.mintafresh.com/api/v1';

interface SharedCartResponse {
  success: boolean;
  data?: {
    token: string;
    itemCount: number;
    totalAmount: number;
    itemNames: string[];
  };
}

async function fetchSharedCart(token: string) {
  try {
    const res = await fetch(`${API_URL}/user/cart/share/${token}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const json: SharedCartResponse = await res.json();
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
  const cart = await fetchSharedCart(token);

  const title = cart
    ? `${cart.itemCount} ${cart.itemCount === 1 ? 'item' : 'items'} in cart`
    : 'Shared Cart on Minta Fresh';
  const description = cart?.itemNames?.length
    ? cart.itemNames.join(', ')
    : 'Tap to review and place this order on Minta Fresh.';

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `https://mintafresh.com/cart/share/${token}`,
      siteName: 'Minta Fresh',
      type: 'website',
    },
  };
}

export default async function SharedCartPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const cart = await fetchSharedCart(token);
  const deepLink = `mintafresh://cart/share/${token}`;

  return (
    <main className="min-h-screen flex items-center justify-center bg-neutral-950 text-white px-4">
      <script
        dangerouslySetInnerHTML={{
          __html: `setTimeout(function(){ window.location.href = ${JSON.stringify(deepLink)}; }, 150);`,
        }}
      />
      <div className="max-w-md w-full rounded-2xl bg-neutral-900 border border-neutral-800 p-6 text-center space-y-4">
        <h1 className="text-xl font-bold">
          {cart
            ? `${cart.itemCount} ${cart.itemCount === 1 ? 'item' : 'items'} in cart (₹${cart.totalAmount})`
            : 'Shared Cart on Minta Fresh'}
        </h1>
        {cart?.itemNames?.length ? (
          <p className="text-sm text-neutral-300">{cart.itemNames.join(', ')}</p>
        ) : (
          <p className="text-sm text-neutral-400">
            Open the Minta Fresh app to view and place this order.
          </p>
        )}
        <a
          href={deepLink}
          className="inline-block w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-semibold text-white transition"
        >
          Open in Minta Fresh App
        </a>
      </div>
    </main>
  );
}
