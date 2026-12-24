import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItemSnapshot {
  id: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
}

export interface OrderRecord {
  id: string;
  orderRef: string;
  ownerUid: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  address: string;
  postalCode: string;
  city: string;
  country: string;
  items: OrderItemSnapshot[];
  itemsSummary: string;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  currency: 'MAD' | 'EUR';
  paymentMethod: 'cod' | 'stripe';
  stripeSessionId: string;
  status: OrderStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CreateOrderInput {
  orderRef: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  address: string;
  postalCode: string;
  city: string;
  country: string;
  items: OrderItemSnapshot[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  paymentMethod?: 'cod' | 'stripe';
  stripeSessionId: string;
}

export async function savePendingOrder(input: CreateOrderInput): Promise<string> {
  const docId = input.orderRef;
  const path = `orders/${docId}`;
  const ownerUid =
    auth.currentUser && auth.currentUser.emailVerified ? auth.currentUser.uid : '';

  const itemsSummary = input.items
    .map((item) => `${item.quantity}× ${item.name}`)
    .join(', ')
    .slice(0, 595);

  const payload = {
    orderRef: input.orderRef,
    ownerUid,
    customerName: input.customerName.trim().slice(0, 120),
    customerEmail: input.customerEmail.trim().slice(0, 160),
    phone: input.phone.trim().slice(0, 32),
    address: input.address.trim().slice(0, 240),
    postalCode: input.postalCode.trim().slice(0, 20),
    city: input.city.trim().slice(0, 100),
    country: input.country.trim().slice(0, 60),
    items: input.items.slice(0, 20),
    itemsSummary,
    subtotalCents: input.subtotalCents,
    shippingCents: input.shippingCents,
    totalCents: input.totalCents,
    currency: 'MAD' as const,
    paymentMethod: input.paymentMethod ?? 'cod',
    stripeSessionId: input.stripeSessionId.slice(0, 200),
    status: 'pending' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'orders', docId), payload);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllOrdersForAdmin(): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<OrderRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
