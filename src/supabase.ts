import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';
import { emptyWorkspace } from './engine.mjs';

export type Row = Record<string, any>;

const CONFIG_KEY = 'izzah-supabase-config';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

const DEFAULT_URL = 'https://xwtaafdckuplvlmrszng.supabase.co';
const DEFAULT_KEY = 'sb_publishable_O11R_c8qcvFR0B156EhIGw_1aAVxvRW';
const REMEMBER_KEY = 'izzah-remember-me';

export function getRememberMe(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(REMEMBER_KEY) === '1';
  } catch {
    return false;
  }
}

export function setRememberMe(remember: boolean) {
  try {
    if (typeof window === 'undefined') return;
    if (remember) window.localStorage.setItem(REMEMBER_KEY, '1');
    else window.localStorage.removeItem(REMEMBER_KEY);
  } catch {
    // ignore storage errors
  }
}

const dynamicAuthStorage = {
  getItem(key: string) {
    if (typeof window === 'undefined') return null;
    return getRememberMe()
      ? window.localStorage.getItem(key)
      : window.sessionStorage.getItem(key);
  },
  setItem(key: string, value: string) {
    if (typeof window === 'undefined') return;
    if (getRememberMe()) {
      window.localStorage.setItem(key, value);
      window.sessionStorage.removeItem(key);
    } else {
      window.sessionStorage.setItem(key, value);
      window.localStorage.removeItem(key);
    }
  },
  removeItem(key: string) {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(key);
    window.sessionStorage.removeItem(key);
  },
};

export function getSupabaseConfig(): SupabaseConfig {
  const envUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
  const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
  if (envUrl && envKey && !envUrl.includes('your-project-id')) {
    return { url: envUrl, anonKey: envKey };
  }
  try {
    const saved = JSON.parse(localStorage.getItem(CONFIG_KEY) || 'null');
    if (saved?.url && saved?.anonKey) {
      return { url: String(saved.url).trim(), anonKey: String(saved.anonKey).trim() };
    }
  } catch {
    // ignore malformed local config
  }
  return { url: DEFAULT_URL, anonKey: DEFAULT_KEY };
}

export function isSupabaseConfigured(): boolean {
  const { url, anonKey } = getSupabaseConfig();
  return Boolean(url.startsWith('http') && anonKey.length > 10);
}

let cachedClient: SupabaseClient | null = null;
let cachedSig = '';

export function getSupabase(): SupabaseClient | null {
  const { url, anonKey } = getSupabaseConfig();
  if (!url.startsWith('http') || !anonKey) return null;
  const sig = `${url}::${anonKey}`;
  if (!cachedClient || cachedSig !== sig) {
    cachedClient = createClient(url, anonKey, {
      auth: {
        storage: typeof window !== 'undefined' ? dynamicAuthStorage : undefined,
        persistSession: true,
        autoRefreshToken: true,
      },
    });
    cachedSig = sig;
  }
  return cachedClient;
}

export function saveSupabaseConfig(url: string, anonKey: string) {
  const cleanUrl = url.trim().replace(/\/+$/, '');
  const cleanKey = anonKey.trim();
  if (!cleanUrl || !cleanKey) {
    localStorage.removeItem(CONFIG_KEY);
    cachedClient = null;
    cachedSig = '';
    return;
  }
  localStorage.setItem(CONFIG_KEY, JSON.stringify({ url: cleanUrl, anonKey: cleanKey }));
  cachedClient = null;
  cachedSig = '';
}

export async function signInWithSupabase(email: string, password: string) {
  const sb = getSupabase();
  if (!sb) throw new Error('Cloud database is not configured yet.');
  const { data, error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw error;
  return data.session;
}

export async function signUpWithSupabase(name: string, email: string, password: string, role = 'Owner') {
  const sb = getSupabase();
  if (!sb) throw new Error('Cloud database is not configured yet.');
  const { data, error } = await sb.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { name: name.trim(), role } },
  });
  if (error) throw error;
  return data;
}

export async function createSupabaseUserAccount(payload: {
  name: string;
  email: string;
  password: string;
  role: string;
}) {
  const { url, anonKey } = getSupabaseConfig();
  const sb = getSupabase();
  if (!sb || !url || !anonKey) throw new Error('Cloud database is not configured.');

  // Use an isolated non-persisting client so creating a staff account does not replace the current owner session.
  const isolated = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: authData, error: authErr } = await isolated.auth.signUp({
    email: payload.email.trim(),
    password: payload.password,
    options: {
      data: { name: payload.name.trim(), role: payload.role },
    },
  });
  if (authErr) throw authErr;

  const userRow = {
    id: crypto.randomUUID(),
    auth_user_id: authData.user?.id || null,
    name: payload.name.trim(),
    email: payload.email.trim().toLowerCase(),
    role: payload.role,
    status: 'Active',
  };

  const { data: saved, error: dbErr } = await sb
    .from('app_users')
    .upsert(userRow, { onConflict: 'email' })
    .select()
    .single();
  if (dbErr) throw dbErr;

  return {
    user: saved,
    needsConfirmation: !authData.session,
  };
}

export async function signOutSupabase() {
  const sb = getSupabase();
  if (sb) await sb.auth.signOut();
  setRememberMe(false);
}

export async function getCurrentSession(): Promise<Session | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return data.session;
}

interface CompressedImage {
  blob: Blob;
  dataUrl: string;
  ext: string;
  mime: string;
}

/** Resize and compress any uploaded image before storage upload for minimal footprint and fast loading. */
export function compressImage(file: File, maxDim = 640, quality = 0.74): Promise<CompressedImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable.'));
        ctx.drawImage(img, 0, 0, w, h);

        const webpDataUrl = canvas.toDataURL('image/webp', quality);
        const supportsWebp = webpDataUrl.startsWith('data:image/webp');
        const mime = supportsWebp ? 'image/webp' : 'image/jpeg';
        const ext = supportsWebp ? 'webp' : 'jpg';
        const dataUrl = supportsWebp ? webpDataUrl : canvas.toDataURL('image/jpeg', quality);

        canvas.toBlob(
          (blob) => {
            if (!blob) return reject(new Error('Image compression failed.'));
            resolve({ blob, dataUrl, ext, mime });
          },
          mime,
          quality
        );
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/** Compress image first, then upload to cloud storage (`product-images` bucket) with compressed data URL fallback. */
export async function processProductImage(file: File, productId: string): Promise<string> {
  const compressed = await compressImage(file, 640, 0.74);
  const sb = getSupabase();
  if (sb) {
    try {
      const path = `${productId}-${Date.now()}.${compressed.ext}`;
      const { error } = await sb.storage.from('product-images').upload(path, compressed.blob, {
        contentType: compressed.mime,
        cacheControl: '31536000',
        upsert: true,
      });
      if (!error) {
        const { data } = sb.storage.from('product-images').getPublicUrl(path);
        if (data?.publicUrl) return data.publicUrl;
      }
    } catch {
      // fallback to compressed data URL below
    }
  }
  return compressed.dataUrl;
}

const num = (v: any) => Number(v ?? 0);

export async function loadWorkspaceFromSupabase(): Promise<Row> {
  const sb = getSupabase();
  if (!sb) return emptyWorkspace();

  const [
    settingsRes,
    productsRes,
    clientsRes,
    suppliersRes,
    purchasesRes,
    salesRes,
    movementsRes,
    paymentsRes,
    usersRes,
    alertsRes,
  ] = await Promise.all([
    sb.from('workspace_settings').select('*').eq('id', 'default').maybeSingle(),
    sb.from('products').select('*').order('created_at', { ascending: false }),
    sb.from('clients').select('*').order('created_at', { ascending: false }),
    sb.from('suppliers').select('*').order('created_at', { ascending: false }),
    sb.from('purchases').select('*').order('date', { ascending: false }),
    sb.from('sales').select('*').order('date', { ascending: false }),
    sb.from('movements').select('*').order('date', { ascending: false }),
    sb.from('payments').select('*').order('date', { ascending: false }),
    sb.from('app_users').select('*').order('created_at', { ascending: true }),
    sb.from('read_alerts').select('alert_id'),
  ]);

  const firstError = [
    settingsRes.error,
    productsRes.error,
    clientsRes.error,
    suppliersRes.error,
    purchasesRes.error,
    salesRes.error,
    movementsRes.error,
    paymentsRes.error,
    usersRes.error,
    alertsRes.error,
  ].find(Boolean);

  if (firstError) throw firstError;

  const base = emptyWorkspace();
  return {
    ...base,
    settings: settingsRes.data
      ? {
          name: settingsRes.data.name || 'Izzah Agencies',
          address: settingsRes.data.address || '',
          phone: settingsRes.data.phone || '',
          dark: Boolean(settingsRes.data.dark),
        }
      : base.settings,
    products: (productsRes.data || []).map((p: Row) => ({
      ...p,
      cost: num(p.cost),
      price: num(p.price),
      wholesale: num(p.wholesale),
      stock: num(p.stock),
      reorder: num(p.reorder),
    })),
    clients: (clientsRes.data || []).map((c: Row) => ({
      ...c,
      limit: num(c.limit),
      balance: num(c.balance),
    })),
    suppliers: (suppliersRes.data || []).map((s: Row) => ({
      ...s,
      balance: num(s.balance),
    })),
    purchases: (purchasesRes.data || []).map((po: Row) => ({
      ...po,
      total: num(po.total),
      items: Array.isArray(po.items) ? po.items : [],
    })),
    sales: (salesRes.data || []).map((s: Row) => ({
      id: s.id,
      number: s.number,
      date: s.date,
      channel: s.channel,
      clientId: s.client_id || null,
      client: s.client,
      items: Array.isArray(s.items) ? s.items : [],
      total: num(s.total),
      subtotal: num(s.subtotal),
      discount: num(s.discount),
      paid: num(s.paid),
      method: s.method,
      status: s.status,
    })),
    movements: (movementsRes.data || []).map((m: Row) => ({
      ...m,
      qty: num(m.qty),
    })),
    payments: (paymentsRes.data || []).map((p: Row) => ({
      ...p,
      amount: num(p.amount),
    })),
    users: usersRes.data || [],
    readAlerts: (alertsRes.data || []).map((a: Row) => a.alert_id),
  };
}

export async function dbUpsertProduct(p: Row) {
  const sb = getSupabase();
  if (!sb) return;
  const { error } = await sb.from('products').upsert({
    id: p.id,
    name: p.name,
    sku: p.sku,
    category: p.category,
    cost: num(p.cost),
    price: num(p.price),
    wholesale: num(p.wholesale),
    stock: num(p.stock),
    reorder: num(p.reorder),
    unit: p.unit || 'pcs',
    art: p.art || 'container',
    image: p.image || null,
  });
  if (error) throw error;
}

export async function dbDeleteProduct(id: string) {
  const sb = getSupabase();
  if (!sb) return;
  const { error } = await sb.from('products').delete().eq('id', id);
  if (error) throw error;
}

export async function dbUpsertClient(c: Row) {
  const sb = getSupabase();
  if (!sb) return;
  const { error } = await sb.from('clients').upsert({
    id: c.id,
    name: c.name,
    contact: c.contact || '',
    phone: c.phone,
    email: c.email || '',
    city: c.city || '',
    gstin: c.gstin || '',
    address: c.address || '',
    type: c.type || 'Wholesale',
    limit: num(c.limit),
    balance: num(c.balance),
  });
  if (error) throw error;
}

export async function dbUpsertSupplier(s: Row) {
  const sb = getSupabase();
  if (!sb) return;
  const { error } = await sb.from('suppliers').upsert({
    id: s.id,
    name: s.name,
    contact: s.contact || '',
    phone: s.phone,
    email: s.email || '',
    city: s.city || '',
    gstin: s.gstin || '',
    address: s.address || '',
    balance: num(s.balance),
  });
  if (error) throw error;
}

export async function dbInsertPurchase(po: Row) {
  const sb = getSupabase();
  if (!sb) return;
  const { error } = await sb.from('purchases').upsert({
    id: po.id,
    number: po.number,
    supplier: po.supplier,
    date: po.date,
    items: po.items,
    total: num(po.total),
    status: po.status,
  });
  if (error) throw error;
}

export async function dbSyncSale(sale: Row, updatedProducts: Row[], updatedClient: Row | null, newMovements: Row[]) {
  const sb = getSupabase();
  if (!sb) return;
  const { error: saleErr } = await sb.from('sales').insert({
    id: sale.id,
    number: sale.number,
    date: sale.date,
    channel: sale.channel,
    client_id: sale.clientId || null,
    client: sale.client,
    items: sale.items,
    total: num(sale.total),
    subtotal: num(sale.subtotal),
    discount: num(sale.discount),
    paid: num(sale.paid),
    method: sale.method,
    status: sale.status,
  });
  if (saleErr) throw saleErr;

  for (const p of updatedProducts) {
    const { error } = await sb.from('products').update({ stock: num(p.stock) }).eq('id', p.id);
    if (error) throw error;
  }
  if (updatedClient) {
    const { error } = await sb.from('clients').update({ balance: num(updatedClient.balance) }).eq('id', updatedClient.id);
    if (error) throw error;
  }
  if (newMovements.length) {
    const { error } = await sb.from('movements').insert(newMovements);
    if (error) throw error;
  }
}

export async function dbSyncPurchaseReceipt(purchaseId: string, updatedProducts: Row[], newMovements: Row[]) {
  const sb = getSupabase();
  if (!sb) return;
  const { error: poErr } = await sb.from('purchases').update({ status: 'Received' }).eq('id', purchaseId);
  if (poErr) throw poErr;

  for (const p of updatedProducts) {
    const { error } = await sb.from('products').update({ stock: num(p.stock), cost: num(p.cost) }).eq('id', p.id);
    if (error) throw error;
  }
  if (newMovements.length) {
    const { error } = await sb.from('movements').insert(newMovements);
    if (error) throw error;
  }
}

export async function dbSyncPaymentCollection(updatedClient: Row, updatedSales: Row[], paymentRow: Row) {
  const sb = getSupabase();
  if (!sb) return;
  const { error: clientErr } = await sb.from('clients').update({ balance: num(updatedClient.balance) }).eq('id', updatedClient.id);
  if (clientErr) throw clientErr;

  for (const s of updatedSales) {
    const { error } = await sb.from('sales').update({ paid: num(s.paid), status: s.status }).eq('id', s.id);
    if (error) throw error;
  }
  const { error: payErr } = await sb.from('payments').insert({
    id: paymentRow.id,
    client: paymentRow.client,
    amount: num(paymentRow.amount),
    date: paymentRow.date,
  });
  if (payErr) throw payErr;
}

export async function dbSyncStockAdjustment(product: Row, movement: Row) {
  const sb = getSupabase();
  if (!sb) return;
  const { error: pErr } = await sb.from('products').update({ stock: num(product.stock) }).eq('id', product.id);
  if (pErr) throw pErr;
  const { error: mErr } = await sb.from('movements').insert(movement);
  if (mErr) throw mErr;
}

export async function dbUpdateUser(user: Row) {
  const sb = getSupabase();
  if (!sb) return;
  const { error } = await sb.from('app_users').update({ role: user.role, status: user.status }).eq('id', user.id);
  if (error) throw error;
}

export async function dbSaveSettings(settings: Row) {
  const sb = getSupabase();
  if (!sb) return;
  const { error } = await sb.from('workspace_settings').upsert({
    id: 'default',
    name: settings.name,
    address: settings.address || '',
    phone: settings.phone || '',
    dark: Boolean(settings.dark),
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}

export async function dbMarkAlertsRead(alertIds: string[]) {
  const sb = getSupabase();
  if (!sb || !alertIds.length) return;
  const { error } = await sb.from('read_alerts').upsert(alertIds.map(id => ({ alert_id: id })));
  if (error) throw error;
}

export async function dbDeleteSale(sale: Row, updatedClient: Row | null) {
  const sb = getSupabase();
  if (!sb) return;
  const { error } = await sb.from('sales').delete().eq('id', sale.id);
  if (error) throw error;
  if (updatedClient) {
    const { error: cErr } = await sb
      .from('clients')
      .update({ balance: num(updatedClient.balance) })
      .eq('id', updatedClient.id);
    if (cErr) throw cErr;
  }
}

export async function dbClearBusinessData() {
  const sb = getSupabase();
  if (!sb) return;
  const uuidTables = ['movements', 'payments', 'sales', 'purchases', 'products', 'clients', 'suppliers'];
  for (const t of uuidTables) {
    const { error } = await sb.from(t).delete().not('id', 'is', null);
    if (error) throw error;
  }
  const { error: alertErr } = await sb.from('read_alerts').delete().neq('alert_id', '');
  if (alertErr) throw alertErr;
  const { data: leftover, error: checkErr } = await sb.from('sales').select('id').limit(1);
  if (checkErr) throw checkErr;
  if (leftover && leftover.length > 0) {
    throw new Error('Database permissions prevented clearing sales rows. Check your account role or RLS policies.');
  }
}
