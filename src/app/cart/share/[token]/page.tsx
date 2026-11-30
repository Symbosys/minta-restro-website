import type { Metadata } from 'next';
import { ShoppingCart } from 'lucide-react';
import { ShareActions } from './ShareActions';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  'https://api.mintarestro.com/api/v1/minta-fresh';

const WEB_URL = process.env.NEXT_PUBLIC_WEB_URL || 'https://mintarestro.com';

interface SharedCartItem {
  productId: string;
  quantity: number;
  notes?: string | null;
  name: string;
  sellingPrice: number;
  mrp?: number;
  weight?: string | null;
  imageUrl?: string | null;
}

interface SharedCartResponse {
  success: boolean;
  data?: {
    token: string;
    itemCount: number;
    totalAmount: number;
    itemNames: string[];
    items?: SharedCartItem[];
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
    : 'Shared Cart on Minta Restro';
  const description = cart?.itemNames?.length
    ? cart.itemNames.join(', ')
    : 'Tap to review and place this order on Minta Restro.';

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${WEB_URL}/cart/share/${token}`,
      siteName: 'Minta Restro',
      type: 'website',
      images: [`${WEB_URL}/logo/brand-logo.jpg`],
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
  const deepLink = `mintarestro://cart/share/${token}`;
  const shareUrl = `${WEB_URL}/cart/share/${token}`;
  const whatsappText = cart
    ? `Hi, I have created a cart with ${cart.itemCount} ${
        cart.itemCount === 1 ? 'item' : 'items'
      } worth ₹${cart.totalAmount}. Please review and make the payment to place the order on Minta Restro.\n${shareUrl}`
    : `Check out this shared cart on Minta Restro:\n${shareUrl}`;

  const items = Array.isArray(cart?.items) ? cart.items : [];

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
            <ShoppingCart className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Minta Restro
            </p>
            <h1 className="text-lg font-bold">
              {cart
                ? `${cart.itemCount} ${cart.itemCount === 1 ? 'item' : 'items'} in cart`
                : 'Shared Cart'}
            </h1>
          </div>
          {cart ? (
            <div className="ml-auto text-right">
              <p className="text-xs text-neutral-400">Total</p>
              <p className="text-lg font-bold text-emerald-400">
                ₹{cart.totalAmount}
              </p>
            </div>
          ) : null}
        </div>

        {items.length > 0 ? (
          <div className="divide-y divide-neutral-800 rounded-xl bg-neutral-950/60 border border-neutral-800 px-3.5">
            {items.map((item, idx) => (
              <div
                key={`${item.productId}-${idx}`}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-10 h-10 rounded-lg object-cover bg-neutral-800 shrink-0"
                    />
                  ) : null}
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-neutral-400">
                      Qty: {item.quantity}
                      {item.weight ? ` • ${item.weight}` : ''}
                    </p>
                  </div>
                </div>
                {item.sellingPrice > 0 ? (
                  <p className="text-sm font-semibold text-neutral-200 shrink-0">
                    ₹{(item.sellingPrice * item.quantity).toFixed(0)}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        ) : cart?.itemNames?.length ? (
          <p className="text-sm text-neutral-300 text-center">
            {cart.itemNames.join(', ')}
          </p>
        ) : (
          <p className="text-sm text-neutral-400 text-center">
            Open the Minta Restro app to view and place this order.
          </p>
        )}

        <ShareActions
          deepLink={deepLink}
          shareUrl={shareUrl}
          whatsappText={whatsappText}
          primaryLabel="Open in Minta Restro App"
        />
      </div>
    </main>
  );
}
