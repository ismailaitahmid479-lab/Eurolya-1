import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import Stripe from 'stripe';
import { fileURLToPath } from 'url';
import {
  FREE_SHIPPING_THRESHOLD_CENTS,
  MAX_ITEM_QUANTITY,
  SERVER_CATALOG,
  STANDARD_SHIPPING_COST_CENTS,
} from './src/shared/catalog.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getStripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key || (!key.startsWith('sk_test_') && !key.startsWith('sk_live_'))) {
    return null;
  }
  return new Stripe(key);
}

function getSafeBaseUrl(req: Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  const host = req.get('x-forwarded-host') || req.get('host') || `localhost:${PORT}`;
  const proto = req.get('x-forwarded-proto') || req.protocol || 'https';
  const safeProto = proto.split(',')[0].trim() === 'http' ? 'http' : 'https';
  const safeHost = host.split(',')[0].trim();
  return `${safeProto}://${safeHost}`;
}

interface CartPayloadItem {
  id: string;
  quantity: number;
}

function calculateAuthoritativeOrder(rawItems: unknown) {
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 20) {
    return { error: 'سلة التسوق غير صالحة.' as const };
  }

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
  const normalizedItems: {
    id: string;
    name: string;
    quantity: number;
    unitPriceCents: number;
  }[] = [];

  let subtotalCents = 0;

  for (const raw of rawItems) {
    const entry = raw as Partial<CartPayloadItem>;
    if (
      !entry ||
      typeof entry.id !== 'string' ||
      typeof entry.quantity !== 'number' ||
      !Number.isInteger(entry.quantity) ||
      entry.quantity < 1 ||
      entry.quantity > MAX_ITEM_QUANTITY
    ) {
      return { error: 'أحد المنتجات في السلة غير صالح.' as const };
    }

    const product = SERVER_CATALOG.find((item) => item.id === entry.id);
    if (!product) {
      return { error: 'المنتج غير موجود في الكتالوج.' as const };
    }

    subtotalCents += product.unitPriceCents * entry.quantity;
    normalizedItems.push({
      id: product.id,
      name: `${product.brand} — ${product.name}`,
      quantity: entry.quantity,
      unitPriceCents: product.unitPriceCents,
    });

    lineItems.push({
      quantity: entry.quantity,
      price_data: {
        currency: 'mad',
        unit_amount: product.unitPriceCents,
        product_data: {
          name: `${product.brand} — ${product.name} (${product.volume})`,
        },
      },
    });
  }

  const shippingCents =
    subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : STANDARD_SHIPPING_COST_CENTS;

  if (shippingCents > 0) {
    lineItems.push({
      quantity: 1,
      price_data: {
        currency: 'mad',
        unit_amount: shippingCents,
        product_data: {
          name: 'توصيل سريع داخل المغرب (مجاني ابتداءً من 490 د.م.)',
        },
      },
    });
  }

  return {
    lineItems,
    normalizedItems,
    subtotalCents,
    shippingCents,
    totalCents: subtotalCents + shippingCents,
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/payments/status', (_req: Request, res: Response) => {
    const stripe = getStripeClient();
    const key = process.env.STRIPE_SECRET_KEY?.trim() || '';
    res.json({
      configured: Boolean(stripe),
      mode: stripe ? (key.startsWith('sk_live_') ? 'live' : 'test') : 'unconfigured',
    });
  });

  app.post('/api/checkout/create-session', async (req: Request, res: Response) => {
    const stripe = getStripeClient();
    const body = req.body as {
      items?: unknown;
      orderRef?: unknown;
      customer?: {
        email?: unknown;
        fullName?: unknown;
      };
    };

    const computed = calculateAuthoritativeOrder(body?.items);
    if ('error' in computed) {
      res.status(400).json({ error: computed.error });
      return;
    }

    const orderRef =
      typeof body?.orderRef === 'string' && /^EU-[0-9]{4,10}$/.test(body.orderRef)
        ? body.orderRef
        : `EU-${Math.floor(100000 + Math.random() * 900000)}`;

    const email =
      typeof body?.customer?.email === 'string' &&
      /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(body.customer.email.trim())
        ? body.customer.email.trim()
        : undefined;

    if (!stripe) {
      res.status(503).json({
        configured: false,
        orderRef,
        subtotalCents: computed.subtotalCents,
        shippingCents: computed.shippingCents,
        totalCents: computed.totalCents,
        items: computed.normalizedItems,
        error:
          'الدفع الإلكتروني بالبطاقة البنكية غير مفعّل بعد (يرجى إضافة مفتاح STRIPE_SECRET_KEY في الإعدادات).',
      });
      return;
    }

    try {
      const baseUrl = getSafeBaseUrl(req);
      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        line_items: computed.lineItems,
        customer_email: email,
        client_reference_id: orderRef,
        metadata: { orderRef },
        locale: 'auto',
        success_url: `${baseUrl}/?checkout=success&session_id={CHECKOUT_SESSION_ID}&order_ref=${encodeURIComponent(orderRef)}`,
        cancel_url: `${baseUrl}/?checkout=cancelled&order_ref=${encodeURIComponent(orderRef)}`,
      });

      res.json({
        configured: true,
        url: session.url,
        sessionId: session.id,
        orderRef,
        subtotalCents: computed.subtotalCents,
        shippingCents: computed.shippingCents,
        totalCents: computed.totalCents,
        items: computed.normalizedItems,
      });
    } catch (error) {
      console.error('Stripe session creation error:', error instanceof Error ? error.message : String(error));
      res.status(500).json({ error: 'تعذّر إنشاء جلسة الدفع عبر Stripe.' });
    }
  });

  app.get('/api/checkout/verify', async (req: Request, res: Response) => {
    const stripe = getStripeClient();
    const sessionId = typeof req.query.session_id === 'string' ? req.query.session_id.trim() : '';

    if (!sessionId || !/^cs_[a-zA-Z0-9_]+$/.test(sessionId)) {
      res.status(400).json({ error: 'معرّف جلسة الدفع غير صالح.' });
      return;
    }

    if (!stripe) {
      res.status(503).json({ configured: false, paid: false, error: 'Stripe غير مفعّل.' });
      return;
    }

    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      res.json({
        configured: true,
        paid: session.payment_status === 'paid',
        paymentStatus: session.payment_status,
        orderRef: session.metadata?.orderRef || session.client_reference_id || '',
        amountTotalCents: session.amount_total ?? 0,
        currency: (session.currency || 'mad').toUpperCase(),
      });
    } catch (error) {
      console.error('Stripe session verify error:', error instanceof Error ? error.message : String(error));
      res.status(404).json({ error: 'تعذّر العثور على جلسة الدفع.' });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EUROLYA server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
