import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { createRoot } from 'react-dom/client';
import {
  LayoutDashboard,
  ShoppingBag,
  Store,
  Package,
  Users,
  Truck,
  BarChart3,
  Settings,
  Bell,
  Search,
  Plus,
  ChevronDown,
  ChevronRight,
  ArrowUpRight,
  LogOut,
  Menu,
  X,
  Check,
  CheckCircle2,
  AlertTriangle,
  Download,
  ShoppingCart,
  Trash2,
  Minus,
  Wallet,
  CreditCard,
  Box,
  Sun,
  Moon,
  Shield,
  Eye,
  EyeOff,
  Printer,
  PanelLeftClose,
  RefreshCw,
  CalendarDays,
  Layers,
  Database,
  Upload,
  Pencil,
  SlidersHorizontal,
  MoreHorizontal,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  emptyWorkspace,
  money,
  round,
  postSale,
  receivePurchase,
  collectPayment,
} from './engine.mjs';
import {
  type Row,
  getSupabaseConfig,
  isSupabaseConfigured,
  getSupabase,
  saveSupabaseConfig,
  signInWithSupabase,
  signUpWithSupabase,
  createSupabaseUserAccount,
  signOutSupabase,
  getRememberMe,
  setRememberMe,
  getCurrentSession,
  processProductImage,
  loadWorkspaceFromSupabase,
  dbUpsertProduct,
  dbDeleteProduct,
  dbUpsertClient,
  dbUpsertSupplier,
  dbInsertPurchase,
  dbSyncSale,
  dbSyncPurchaseReceipt,
  dbSyncPaymentCollection,
  dbSyncStockAdjustment,
  dbUpdateUser,
  dbSaveSettings,
  dbMarkAlertsRead,
  dbDeleteSale,
  dbClearBusinessData,
} from './supabase';
import './styles.css';

const STORAGE_KEY = 'izzah-workspace-v1';

const nav = [
  ['Dashboard', LayoutDashboard],
  ['Purchases', ShoppingBag],
  ['Wholesale', Store],
  ['Retail POS', ShoppingCart],
  ['Inventory', Package],
  ['Clients', Users],
  ['Suppliers', Truck],
  ['Reports', BarChart3],
] as const;

const defaultCategories = [
  'Kitchenware',
  'Plasticware',
  'Hardware',
  'Outdoor',
  'Storage',
  'Household',
];

const defaultUnits = ['pcs', 'kg', 'g', 'box', 'pack', 'ltr', 'ml', 'set', 'dozen', 'mtr'];

const rolesList = [
  'Owner',
  'Admin',
  'Manager',
  'Purchase staff',
  'Wholesale staff',
  'Cashier',
  'Inventory',
  'Accountant',
  'Viewer',
];

const today = new Date();
const dateLabel = (v: string) =>
  new Date(v).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });

const getInitials = (name: string) =>
  (name || 'IA')
    .trim()
    .split(/\s+/)
    .map((x) => x[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'IA';

function ProductArt({
  kind,
  image,
  name,
  small = false,
}: {
  kind?: string;
  image?: string | null;
  name?: string;
  small?: boolean;
}) {
  const colors: Row = {
    container: '#2e8b57',
    bucket: '#c6a88b',
    rope: '#d1b880',
    tarp: '#4f9d7c',
    basket: '#b7a7c5',
    spade: '#7fa88b',
    lunch: '#6fb583',
    stool: '#a3b899',
    jug: '#7ab39b',
    hammer: '#b4a08c',
    brush: '#8fb889',
  };
  const artKind = kind || 'container';
  const color = colors[artKind] || '#2e8b57';

  if (image) {
    return (
      <div className={'product-art has-photo ' + (small ? 'small' : '')}>
        <img src={image} alt={name || 'Product'} className="product-photo" />
      </div>
    );
  }

  return (
    <div className={'product-art ' + (small ? 'small' : '')} style={{ background: color + '20' }}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <linearGradient id={'g' + artKind}>
            <stop stopColor={color} />
            <stop offset="1" stopColor={color} stopOpacity=".65" />
          </linearGradient>
        </defs>
        {artKind === 'rope' ? (
          <>
            <ellipse cx="50" cy="50" rx="30" ry="25" fill="none" stroke={color} strokeWidth="12" />
            <ellipse cx="50" cy="50" rx="21" ry="17" fill="none" stroke="#ad9158" strokeWidth="3" />
            <path d="M70 65 Q87 82 63 83" fill="none" stroke={color} strokeWidth="7" />
          </>
        ) : artKind === 'bucket' || artKind === 'basket' || artKind === 'jug' ? (
          <>
            <path d="M25 35 L31 77 Q50 87 69 77 L75 35Z" fill={'url(#g' + artKind + ')'} />
            <ellipse cx="50" cy="35" rx="25" ry="8" fill={color} />
            <path d="M28 40 C15 1 86 1 72 40" fill="none" stroke={color} strokeWidth="4" />
            <path
              d="M38 43L41 72M49 44V75M60 43L57 72"
              stroke="#fff"
              strokeOpacity=".35"
              strokeWidth="3"
            />
          </>
        ) : artKind === 'spade' || artKind === 'hammer' || artKind === 'brush' ? (
          <>
            <path d="M48 29L54 80" stroke="#bb9269" strokeWidth="10" strokeLinecap="round" />
            <path
              d={
                artKind === 'spade'
                  ? 'M29 19 Q50 9 69 19 L62 43 Q50 56 38 43Z'
                  : 'M25 18 L75 18 L75 38 L25 38Z'
              }
              fill={color}
            />
          </>
        ) : artKind === 'stool' ? (
          <>
            <path d="M29 42L23 79M70 42L77 79" stroke={color} strokeWidth="10" />
            <path d="M24 28H77L82 47H20Z" fill={color} />
          </>
        ) : artKind === 'tarp' ? (
          <>
            <path d="M17 30L65 19L85 69L35 82Z" fill={color} />
            <path d="M25 32L68 69M38 28L77 66M25 47L74 35M29 61L78 51" stroke="#fff" opacity=".25" />
          </>
        ) : (
          <>
            <path d="M21 42L29 76Q50 86 74 73L81 39Z" fill={'url(#g' + artKind + ')'} />
            <path d="M20 34Q50 21 81 34L81 43Q50 57 20 43Z" fill={color} />
            <path d="M29 37Q50 29 72 37" stroke="white" opacity=".6" strokeWidth="3" fill="none" />
            {artKind === 'container' && (
              <path d="M37 18L71 15L80 25L47 31Z" fill={color} opacity=".5" />
            )}
          </>
        )}
      </svg>
    </div>
  );
}

function SearchAddSelect({
  name,
  options,
  value,
  onChange,
  onAddOption,
  placeholder,
}: {
  name: string;
  options: string[];
  value: string;
  onChange: (val: string) => void;
  onAddOption?: (val: string) => void;
  placeholder?: string;
}) {
  const [openMenu, setOpenMenu] = useState(false);
  const [search, setSearch] = useState(value);
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({});
  const rootRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSearch(value);
  }, [value]);

  useEffect(() => {
    if (!openMenu) return;
    const updatePosition = () => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUpward = spaceBelow < 220 && rect.top > spaceBelow;
      setMenuStyle(
        openUpward
          ? {
            position: 'fixed',
            left: rect.left,
            width: rect.width,
            bottom: window.innerHeight - rect.top + 6,
            top: 'auto',
            zIndex: 300,
          }
          : {
            position: 'fixed',
            left: rect.left,
            width: rect.width,
            top: rect.bottom + 6,
            bottom: 'auto',
            zIndex: 300,
          }
      );
    };
    updatePosition();
    const onDocMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !rootRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpenMenu(false);
        setSearch(value);
      }
    };
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    document.addEventListener('mousedown', onDocMouseDown);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      document.removeEventListener('mousedown', onDocMouseDown);
    };
  }, [openMenu, value]);

  const trimmed = search.trim();
  const filtered = options.filter((opt) => opt.toLowerCase().includes(trimmed.toLowerCase()));
  const exactExists = options.some((opt) => opt.toLowerCase() === trimmed.toLowerCase());

  const commitValue = (nextVal: string, isNew = false) => {
    const clean = nextVal.trim();
    if (!clean) return;
    if (isNew && onAddOption) onAddOption(clean);
    onChange(clean);
    setSearch(clean);
    setOpenMenu(false);
  };

  return (
    <div
      ref={rootRef}
      className="combo"
      onBlur={(e) => {
        const next = e.relatedTarget as Node | null;
        if (!e.currentTarget.contains(next) && !menuRef.current?.contains(next)) {
          setOpenMenu(false);
          setSearch(value);
        }
      }}
    >
      <input type="hidden" name={name} value={value} />
      <div className="combo-control">
        <input
          type="text"
          value={openMenu ? search : value}
          placeholder={placeholder || 'Search or add new...'}
          aria-label={name}
          onFocus={() => {
            setSearch('');
            setOpenMenu(true);
          }}
          onChange={(e) => {
            setSearch(e.target.value);
            setOpenMenu(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && openMenu) {
              e.preventDefault();
              if (trimmed && !exactExists) commitValue(trimmed, true);
              else if (filtered.length) commitValue(filtered[0]);
            } else if (e.key === 'Escape') {
              setOpenMenu(false);
              setSearch(value);
            }
          }}
        />
        <button
          type="button"
          className="combo-chevron"
          tabIndex={-1}
          aria-label={'Toggle ' + name + ' options'}
          onMouseDown={(e) => {
            e.preventDefault();
            if (openMenu) {
              setOpenMenu(false);
              setSearch(value);
            } else {
              setSearch('');
              setOpenMenu(true);
            }
          }}
        >
          <ChevronDown size={15} />
        </button>
      </div>
      {openMenu &&
        createPortal(
          <div ref={menuRef} className="combo-menu" role="listbox" style={menuStyle}>
            {filtered.map((opt) => (
              <button
                key={opt}
                type="button"
                className={'combo-option ' + (opt === value ? 'active' : '')}
                onMouseDown={(e) => {
                  e.preventDefault();
                  commitValue(opt);
                }}
              >
                <span>{opt}</span>
                {opt === value && <Check size={14} />}
              </button>
            ))}
            {trimmed && !exactExists && (
              <button
                type="button"
                className="combo-add"
                onMouseDown={(e) => {
                  e.preventDefault();
                  commitValue(trimmed, true);
                }}
              >
                <Plus size={14} /> Add “{trimmed}”
              </button>
            )}
            {!filtered.length && !trimmed && (
              <div className="muted" style={{ padding: '8px 10px', fontSize: 12 }}>
                Type to search or add new...
              </div>
            )}
          </div>,
          document.body
        )}
    </div>
  );
}

function App() {
  const [data, setData] = useState<Row>(() => {
    if (isSupabaseConfigured()) return emptyWorkspace();
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') || emptyWorkspace();
    } catch {
      return emptyWorkspace();
    }
  });
  const [page, setPage] = useState(decodeURIComponent(location.hash.slice(1)) || 'Dashboard');
  const [sbConfigured, setSbConfigured] = useState(isSupabaseConfigured);
  const [sessionUser, setSessionUser] = useState<{ name: string; email: string; role: string } | null>(
    null
  );
  const [authLoading, setAuthLoading] = useState(() => isSupabaseConfigured());
  const [authTab, setAuthTab] = useState<'signin' | 'signup' | 'setup'>('signin');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authShowPass, setAuthShowPass] = useState(false);
  const [rememberMe, setRememberMeState] = useState(() => getRememberMe());
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  const [sbUrlInput, setSbUrlInput] = useState(() => getSupabaseConfig().url);
  const [sbKeyInput, setSbKeyInput] = useState(() => getSupabaseConfig().anonKey);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All products');
  const [filter, setFilter] = useState('All');
  const [range, setRange] = useState('Last 7 days');
  const [modal, setModal] = useState<Row | null>(null);
  const [toast, setToast] = useState('');
  const [drawer, setDrawer] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [cart, setCart] = useState<Row[]>([]);
  const [clientId, setClientId] = useState('');
  const [method, setMethod] = useState('UPI');
  const [discount, setDiscount] = useState(0);
  const [paid, setPaid] = useState<string>('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showUserPass, setShowUserPass] = useState(false);
  const [imageDraft, setImageDraft] = useState('');
  const [imageUploading, setImageUploading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [customUnits, setCustomUnits] = useState<string[]>([]);
  const [productCategoryDraft, setProductCategoryDraft] = useState(defaultCategories[0]);
  const [productUnitDraft, setProductUnitDraft] = useState(defaultUnits[0]);

  const DISMISSED_UPDATE_KEY = 'izzah-dismissed-update';
  const [install, setInstall] = useState<any>(null);
  const [online, setOnline] = useState(navigator.onLine);
  const [updateReady, setUpdateReady] = useState<string | null>(null);
  const [dismissedVersion, setDismissedVersion] = useState<string | null>(() => {
    try {
      return localStorage.getItem(DISMISSED_UPDATE_KEY);
    } catch {
      return null;
    }
  });
  const [updatingApp, setUpdatingApp] = useState(false);

  const notify = (s: string) => setToast(s);

  const dismissUpdate = (ver: string | null) => {
    if (ver) {
      try {
        localStorage.setItem(DISMISSED_UPDATE_KEY, ver);
      } catch {
        // ignore storage error
      }
      setDismissedVersion(ver);
    }
    setUpdateReady(null);
  };

  async function applyAppUpdate() {
    setUpdatingApp(true);
    try {
      localStorage.removeItem(DISMISSED_UPDATE_KEY);
      if (import.meta.env.DEV && updateReady) {
        sessionStorage.setItem('izzah-dev-commit', updateReady);
        await fetch('/__git-pull', { method: 'POST' }).catch(() => { });
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg?.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
      }
    } catch {
      // proceed to reload
    }
    window.location.reload();
  }

  const syncFromSupabase = async (activeSession?: any) => {
    const sb = getSupabase();
    if (!sb) return;
    const session = activeSession || (await getCurrentSession());
    if (!session) {
      setSessionUser(null);
      return;
    }
    const ws = await loadWorkspaceFromSupabase();
    setData(ws);
    const email = (session.user.email || '').toLowerCase();
    const matched = (ws.users || []).find(
      (u: Row) => u.auth_user_id === session.user.id || (u.email || '').toLowerCase() === email
    );
    const fallbackName =
      matched?.name || session.user.user_metadata?.name || email.split('@')[0] || 'User';
    const fallbackRole = matched?.role || session.user.user_metadata?.role || 'Owner';
    setSessionUser({ name: fallbackName, email: session.user.email || '', role: fallbackRole });
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', Boolean(data.settings?.dark));
    if (!sbConfigured) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch {
        setToast('Browser storage is full. Export a JSON backup from Settings.');
      }
    }
  }, [data, sbConfigured]);

  useEffect(() => {
    if (!sbConfigured) {
      setAuthLoading(false);
      return;
    }
    let mounted = true;
    const sb = getSupabase();
    if (!sb) {
      setAuthLoading(false);
      return;
    }

    (async () => {
      try {
        const session = await getCurrentSession();
        if (mounted && session) {
          await syncFromSupabase(session);
        }
      } catch (e: any) {
        if (mounted) notify(e?.message || 'Could not load cloud workspace.');
      } finally {
        if (mounted) setAuthLoading(false);
      }
    })();

    const { data: listener } = sb.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session) {
        syncFromSupabase(session).catch((e: any) =>
          notify(e?.message || 'Failed to sync workspace data.')
        );
      } else {
        setSessionUser(null);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [sbConfigured]);

  useEffect(() => {
    const fn = () => {
      setPage(decodeURIComponent(location.hash.slice(1)) || 'Dashboard');
      setQuery('');
      setFilter('All');
      setCategory('All products');
      setDrawer(false);
    };
    window.addEventListener('hashchange', fn);
    const connection = () => setOnline(navigator.onLine);
    window.addEventListener('online', connection);
    window.addEventListener('offline', connection);
    const ip = (e: any) => {
      e.preventDefault();
      setInstall(e);
    };
    window.addEventListener('beforeinstallprompt', ip);

    const preventPinch = (e: TouchEvent) => {
      if (e.touches.length > 1) e.preventDefault();
    };
    const preventGesture = (e: Event) => e.preventDefault();
    const preventWheelZoom = (e: WheelEvent) => {
      if (e.ctrlKey) e.preventDefault();
    };
    document.addEventListener('touchstart', preventPinch, { passive: false });
    document.addEventListener('touchmove', preventPinch, { passive: false });
    document.addEventListener('gesturestart', preventGesture);
    document.addEventListener('gesturechange', preventGesture);
    document.addEventListener('gestureend', preventGesture);
    window.addEventListener('wheel', preventWheelZoom, { passive: false });

    return () => {
      window.removeEventListener('hashchange', fn);
      window.removeEventListener('online', connection);
      window.removeEventListener('offline', connection);
      window.removeEventListener('beforeinstallprompt', ip);
      document.removeEventListener('touchstart', preventPinch);
      document.removeEventListener('touchmove', preventPinch);
      document.removeEventListener('gesturestart', preventGesture);
      document.removeEventListener('gesturechange', preventGesture);
      document.removeEventListener('gestureend', preventGesture);
      window.removeEventListener('wheel', preventWheelZoom);
    };
  }, []);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(''), 4500);
      return () => clearTimeout(t);
    }
  }, [toast]);

  useEffect(() => {
    let active = true;
    let lastGhCheck = 0;
    let lastBroadcastSha = '';

    const sb = getSupabase();
    const updateChannel = sb ? sb.channel('izzah-app-updates') : null;

    const getDevCommitBaseline = () =>
      (import.meta.env.DEV ? sessionStorage.getItem('izzah-dev-commit') : '') || __APP_COMMIT__;

    const triggerUpdateOnce = (ver: string) => {
      if (!active || !ver) return;
      try {
        if (localStorage.getItem(DISMISSED_UPDATE_KEY) === ver) return;
      } catch {
        // ignore storage error
      }
      setUpdateReady((prev) => prev || ver);
    };

    if (updateChannel) {
      updateChannel
        .on('broadcast', { event: 'deploy' }, ({ payload }: any) => {
          const incomingCommit = String(payload?.commit || '');
          const incomingVersion = String(payload?.version || incomingCommit || '');
          const baselineCommit = getDevCommitBaseline();
          if (
            incomingVersion &&
            incomingVersion !== __APP_VERSION__ &&
            incomingCommit !== baselineCommit
          ) {
            triggerUpdateOnce(incomingCommit || incomingVersion);
          }
        })
        .subscribe();
    }

    const checkForUpdate = async (allowGithubApi = false) => {
      if (!navigator.onLine) return;
      try {
        if (import.meta.env.DEV) {
          const res = await fetch('/__git-main-status?t=' + Date.now(), { cache: 'no-store' });
          if (res.ok) {
            const { head, remote } = await res.json();
            const latestSha = remote || head || '';
            const baselineCommit = getDevCommitBaseline();
            if (latestSha && baselineCommit && latestSha !== baselineCommit) {
              triggerUpdateOnce(latestSha);
              if (updateChannel && lastBroadcastSha !== latestSha) {
                lastBroadcastSha = latestSha;
                updateChannel
                  .send({
                    type: 'broadcast',
                    event: 'deploy',
                    payload: { commit: latestSha, version: latestSha },
                  })
                  .catch(() => { });
              }
            }
          }
        }

        if (import.meta.env.PROD) {
          const res = await fetch('/version.json?t=' + Date.now(), { cache: 'no-store' });
          if (res.ok) {
            const info = await res.json();
            const changedVersion =
              info?.version &&
              typeof __APP_VERSION__ !== 'undefined' &&
              info.version !== __APP_VERSION__;
            const changedCommit =
              info?.commit &&
              typeof __APP_COMMIT__ !== 'undefined' &&
              info.commit !== __APP_COMMIT__;
            if (changedVersion || changedCommit) {
              triggerUpdateOnce(String(info.commit || info.version));
            }
          }

          const now = Date.now();
          if (allowGithubApi || now - lastGhCheck > 90000) {
            lastGhCheck = now;
            const ghRes = await fetch(
              'https://api.github.com/repos/muhammedthameem/izzah/commits/main',
              { headers: { Accept: 'application/vnd.github.sha' }, cache: 'no-store' }
            );
            if (ghRes.ok) {
              const remoteSha = (await ghRes.text()).trim();
              if (
                remoteSha &&
                typeof __APP_COMMIT__ !== 'undefined' &&
                remoteSha !== __APP_COMMIT__
              ) {
                triggerUpdateOnce(remoteSha);
              }
            }
          }
        }

        if ('serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.getRegistration();
          await reg?.update().catch(() => { });
          if (reg?.waiting) {
            triggerUpdateOnce('sw-waiting-' + __APP_VERSION__);
          }
        }
      } catch {
        // ignore transient network errors
      }
    };

    const initialTimer = setTimeout(() => checkForUpdate(true), 2000);
    const interval = setInterval(() => checkForUpdate(false), import.meta.env.DEV ? 12000 : 30000);
    const onFocusOrOnline = () => checkForUpdate(true);
    const onVisible = () => {
      if (document.visibilityState === 'visible') checkForUpdate(true);
    };
    window.addEventListener('focus', onFocusOrOnline);
    window.addEventListener('online', onFocusOrOnline);
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      active = false;
      clearTimeout(initialTimer);
      clearInterval(interval);
      window.removeEventListener('focus', onFocusOrOnline);
      window.removeEventListener('online', onFocusOrOnline);
      document.removeEventListener('visibilitychange', onVisible);
      if (updateChannel && sb) sb.removeChannel(updateChannel);
    };
  }, [sbConfigured]);

  const go = (p: string) => {
    location.hash = p;
  };

  const open = (type: string, extra: Row = {}) => {
    setError('');
    setConfirmDeleteId(null);
    setShowUserPass(false);
    if (type === 'product') {
      setImageDraft('');
      setProductCategoryDraft(categoryOptions[0] || defaultCategories[0]);
      setProductUnitDraft(unitOptions[0] || defaultUnits[0]);
    } else if (type === 'editProduct') {
      setImageDraft(extra.product?.image || '');
      setProductCategoryDraft(extra.product?.category || categoryOptions[0] || defaultCategories[0]);
      setProductUnitDraft(extra.product?.unit || unitOptions[0] || defaultUnits[0]);
    }
    setModal({ type, ...extra });
  };

  const commit = (next: Row, msg: string) => {
    setData(next);
    notify(msg);
    setModal(null);
  };

  useEffect(() => {
    if (!modal) return;
    const previous = document.activeElement as HTMLElement;
    const timer = setTimeout(() => {
      (document.querySelector('.modal input, .modal select, .modal button') as HTMLElement)?.focus();
    }, 0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModal(null);
      if (e.key === 'Tab') {
        const nodes = Array.from(
          document.querySelectorAll<HTMLElement>(
            '.modal button:not(:disabled), .modal input, .modal select, .modal textarea'
          )
        ).filter((x) => x.offsetParent !== null);
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKey);
      previous?.focus();
    };
  }, [modal?.type]);

  const role = sessionUser?.role || 'Owner';
  const activeUserName = sessionUser?.name || 'Workspace Owner';
  const activeUserEmail = sessionUser?.email || '';
  const initials = getInitials(activeUserName);

  const allSales = data.sales as Row[];
  const products = data.products as Row[];
  const clients = data.clients as Row[];

  const categoryOptions = Array.from(
    new Set([
      ...defaultCategories,
      ...products.map((p) => String(p.category || '').trim()).filter(Boolean),
      ...customCategories,
    ])
  );
  const categories = ['All products', ...categoryOptions];
  const unitOptions = Array.from(
    new Set([
      ...defaultUnits,
      ...products.map((p) => String(p.unit || '').trim()).filter(Boolean),
      ...customUnits,
    ])
  );

  const threshold = new Date();
  if (range === 'Today') threshold.setHours(0, 0, 0, 0);
  else if (range === 'Last 7 days') {
    threshold.setDate(threshold.getDate() - 6);
    threshold.setHours(0, 0, 0, 0);
  } else {
    threshold.setDate(1);
    threshold.setHours(0, 0, 0, 0);
  }

  const sales = allSales.filter((s) => new Date(s.date) >= threshold);
  const totalSales = sales.reduce((a, s) => a + s.total, 0);
  const wholesale = sales
    .filter((s) => s.channel === 'Wholesale')
    .reduce((a, s) => a + s.total, 0);
  const retail = totalSales - wholesale;
  const low = products.filter((p) => p.stock <= p.reorder);
  const outstanding = clients.reduce((a, c) => a + c.balance, 0);
  const profit = sales.reduce(
    (a, s) => a + s.total - s.items.reduce((b: number, i: Row) => b + i.cost * i.qty, 0),
    0
  );
  const stockValue = products.reduce((a, p) => a + p.stock * p.cost, 0);

  const canEdit = role !== 'Viewer';
  const cartTotal = round(
    cart.reduce((a, i) => {
      const p = products.find((p) => p.id === i.id);
      if (!p) return a;
      return a + (page === 'Wholesale' ? p.wholesale : p.price) * i.qty;
    }, 0) - discount
  );

  function addToCart(p: Row) {
    if (!canEdit) return notify('This role has read-only access.');
    if (p.stock <= 0) return notify('This product is out of stock.');
    setCart((old) => {
      const item = old.find((i) => i.id === p.id);
      if (item && item.qty >= p.stock) {
        notify('Available stock limit reached.');
        return old;
      }
      return item
        ? old.map((i) => (i.id === p.id ? { ...i, qty: i.qty + 1 } : i))
        : [...old, { id: p.id, qty: 1 }];
    });
  }

  async function checkout() {
    try {
      if (!online) throw Error('Connect to the internet before posting a sale.');
      const next = postSale(data, {
        items: cart,
        clientId,
        channel: page === 'Wholesale' ? 'Wholesale' : 'Retail',
        method,
        paid: paid === '' ? cartTotal : Number(paid),
        discount,
      });
      if (sbConfigured) {
        setBusy(true);
        const newSale = next.sales[0];
        const soldIds = new Set(newSale.items.map((i: Row) => i.id));
        const updatedProducts = next.products.filter((p: Row) => soldIds.has(p.id));
        const updatedClient = clientId
          ? next.clients.find((c: Row) => c.id === clientId) || null
          : null;
        const newMovements = next.movements.slice(0, newSale.items.length);
        await dbSyncSale(newSale, updatedProducts, updatedClient, newMovements);
      }
      setData(next);
      setCart([]);
      setPaid('');
      setDiscount(0);
      open('receipt', { sale: next.sales[0] });
      notify('Sale completed. Stock and balances updated.');
    } catch (e: any) {
      notify(e.message || 'Could not post sale.');
    } finally {
      setBusy(false);
    }
  }

  function exportCSV(rows: Row[], name: string) {
    if (!rows.length) return notify('No records to export.');
    const keys = Object.keys(rows[0]).filter(
      (k) => typeof rows[0][k] !== 'object' && k !== 'image'
    );
    const csv = [keys, ...rows.map((r) => keys.map((k) => r[k]))]
      .map((r) => r.map((v) => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(','))
      .join('\n');
    download(csv, name + '.csv', 'text/csv');
  }

  function download(content: string, name: string, type = 'application/json') {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const matches = (r: Row) =>
    JSON.stringify({ ...r, image: undefined })
      .toLowerCase()
      .includes(query.toLowerCase());

  const filteredProducts = products.filter(
    (p) =>
      matches(p) &&
      (category === 'All products' || p.category === category) &&
      (filter === 'All' ||
        (filter === 'Low stock' && p.stock > 0 && p.stock <= p.reorder) ||
        (filter === 'Out of stock' && p.stock === 0))
  );

  const alerts = [
    ...low.map((p) => ({
      id: p.id,
      title: p.stock === 0 ? p.name + ' is out of stock' : p.name + ' is running low',
      description: p.stock + ' ' + (p.unit || 'pcs') + ' available · Reorder level ' + p.reorder,
      severity: p.stock === 0 ? 'Critical' : 'Low stock',
      target: 'Inventory',
    })),
    ...clients
      .filter((c) => c.balance > 0)
      .map((c) => ({
        id: c.id,
        title: 'Payment pending · ' + c.name,
        description: money(c.balance) + ' outstanding',
        severity: 'Payment',
        target: 'Clients',
      })),
  ];

  const chart = Array.from(
    { length: range === 'Today' ? 1 : range === 'Last 7 days' ? 7 : today.getDate() },
    (_, i) => {
      const day = new Date();
      day.setDate(
        day.getDate() - (range === 'Today' ? 0 : range === 'Last 7 days' ? 6 : today.getDate() - 1) + i
      );
      const rows = allSales.filter((s) => new Date(s.date).toDateString() === day.toDateString());
      return {
        day: day.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        Wholesale: rows
          .filter((s) => s.channel === 'Wholesale')
          .reduce((a, s) => a + s.total, 0),
        Retail: rows.filter((s) => s.channel === 'Retail').reduce((a, s) => a + s.total, 0),
      };
    }
  );

  const Badge = ({ value }: { value: string }) => (
    <span
      className={
        'badge ' +
        (['Paid', 'Received', 'Active', 'In stock'].includes(value)
          ? 'green'
          : ['Partial', 'Ordered', 'Low stock', 'Invited'].includes(value)
            ? 'amber'
            : ['Unpaid', 'Out of stock', 'Suspended', 'Critical'].includes(value)
              ? 'red'
              : 'purple')
      }
    >
      {value}
    </span>
  );

  const empty = (
    <div className="empty">
      <Box size={32} />
      <h3>No records yet</h3>
      <p>Add your first record or adjust your search filter.</p>
    </div>
  );

  const salesTable = (rows: Row[]) => (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Invoice</th>
            <th>Customer</th>
            <th>Channel</th>
            <th>Date</th>
            <th>Amount</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((s) => (
            <tr key={s.id} onClick={() => open('receipt', { sale: s })}>
              <td className="strong">{s.number}</td>
              <td>
                <div className="person">
                  <span className="avatar mini">{getInitials(s.client)}</span>
                  {s.client}
                </div>
              </td>
              <td>
                <span className={'channel ' + s.channel.toLowerCase()}>{s.channel}</span>
              </td>
              <td className="muted">{dateLabel(s.date)}</td>
              <td className="strong">{money(s.total)}</td>
              <td>
                <Badge value={s.status} />
              </td>
              <td>
                <ChevronRight size={16} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && empty}
    </div>
  );

  async function handleImagePick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setImageUploading(true);
      const id = modal?.product?.id || crypto.randomUUID();
      const result = await processProductImage(file, id);
      setImageDraft(result);
    } catch (err: any) {
      setError(err?.message || 'Could not process product image.');
    } finally {
      setImageUploading(false);
    }
  }

  async function handleDeleteProduct(productId: string) {
    if (!canEdit) return notify('Read-only role.');
    try {
      setBusy(true);
      if (sbConfigured) await dbDeleteProduct(productId);
      setCart((old) => old.filter((i) => i.id !== productId));
      commit(
        { ...data, products: products.filter((p) => p.id !== productId) },
        'Product deleted from inventory.'
      );
    } catch (e: any) {
      setError(e?.message || 'Could not delete product.');
    } finally {
      setBusy(false);
    }
  }

  async function saveForm(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    try {
      if (!canEdit) throw Error('Read-only role.');
      setBusy(true);

      if (modal?.type === 'product' || modal?.type === 'editProduct') {
        const isEdit = modal.type === 'editProduct';
        const existing = modal.product;
        const stock = isEdit ? Number(existing.stock) : Number(f.stock);
        const cost = Number(f.cost);
        const price = Number(f.price);
        const wholesaleVal = Number(f.wholesale);
        const reorder = Number(f.reorder);
        if (
          [stock, cost, price, wholesaleVal, reorder].some((n) => !Number.isFinite(n) || n < 0) ||
          !Number.isInteger(stock)
        ) {
          throw Error('Enter valid non-negative values and whole stock units.');
        }
        const sku = String(f.sku).trim();
        if (
          products.some(
            (p) =>
              p.sku.toLowerCase() === sku.toLowerCase() && (!isEdit || p.id !== existing.id)
          )
        ) {
          throw Error('This SKU already exists.');
        }
        const finalImage = imageDraft || String(f.image || '').trim() || '';
        const p = {
          ...(isEdit ? existing : {}),
          id: isEdit ? existing.id : crypto.randomUUID(),
          name: String(f.name).trim(),
          sku,
          category: String(f.category),
          unit: String(f.unit || existing?.unit || 'pcs'),
          cost,
          price,
          wholesale: wholesaleVal,
          stock,
          reorder,
          art: existing?.art || 'container',
          image: finalImage || null,
        };
        if (sbConfigured) await dbUpsertProduct(p);
        const nextProducts = isEdit
          ? products.map((x) => (x.id === p.id ? p : x))
          : [p, ...products];
        commit(
          { ...data, products: nextProducts },
          isEdit ? 'Product updated.' : 'Product added to inventory.'
        );
      }

      if (modal?.type === 'client' || modal?.type === 'supplier') {
        const key = modal.type === 'client' ? 'clients' : 'suppliers';
        if (data[key].some((c: Row) => f.phone && c.phone === f.phone)) {
          throw Error('This phone number already exists.');
        }
        const party = {
          ...f,
          id: crypto.randomUUID(),
          balance: 0,
          limit: Number(f.limit || 0),
        };
        if (sbConfigured) {
          if (modal.type === 'client') await dbUpsertClient(party);
          else await dbUpsertSupplier(party);
        }
        commit(
          { ...data, [key]: [party, ...data[key]] },
          modal.type === 'client' ? 'Client created.' : 'Supplier created.'
        );
      }

      if (modal?.type === 'purchase') {
        const p = products.find((p) => p.id === f.product);
        if (!p) throw Error('Select a valid product.');
        const qty = Number(f.qty);
        const cost = Number(f.cost);
        if (!Number.isInteger(qty) || qty <= 0 || cost < 0) {
          throw Error('Enter valid quantity and cost.');
        }
        const po = {
          id: crypto.randomUUID(),
          number: 'PO-' + (1001 + data.purchases.length),
          supplier: String(f.supplier),
          date: new Date().toISOString(),
          items: [{ id: p.id, qty, cost }],
          total: round(qty * cost),
          status: 'Ordered',
        };
        if (sbConfigured) await dbInsertPurchase(po);
        commit(
          { ...data, purchases: [po, ...data.purchases] },
          'Purchase order created. Receive it to update stock.'
        );
      }

      if (modal?.type === 'payment') {
        const next = collectPayment(data, modal.client.id, Number(f.amount));
        if (sbConfigured) {
          const updatedClient = next.clients.find((c: Row) => c.id === modal.client.id);
          const updatedSales = next.sales.filter((s: Row) => s.clientId === modal.client.id);
          await dbSyncPaymentCollection(updatedClient, updatedSales, next.payments[0]);
        }
        commit(next, 'Payment recorded and allocated to invoices.');
      }

      if (modal?.type === 'user') {
        const email = String(f.email).trim().toLowerCase();
        const name = String(f.name).trim();
        const userRole = String(f.role);
        const password = String(f.password || '');
        if (data.users.some((u: Row) => (u.email || '').toLowerCase() === email)) {
          throw Error('This email is already listed.');
        }
        if (password.length < 6) {
          throw Error('Password must be at least 6 characters.');
        }
        if (sbConfigured) {
          const { user, needsConfirmation } = await createSupabaseUserAccount({
            name,
            email,
            password,
            role: userRole,
          });
          commit(
            { ...data, users: [...data.users, user] },
            needsConfirmation
              ? 'User account created. Confirmation email sent.'
              : 'User account created.'
          );
        } else {
          const localUser = {
            id: crypto.randomUUID(),
            name,
            email,
            role: userRole,
            status: 'Active',
          };
          commit(
            { ...data, users: [...data.users, localUser] },
            'User account saved locally.'
          );
        }
      }

      if (modal?.type === 'adjust') {
        const qty = Number(f.qty);
        if (!Number.isInteger(qty) || qty < 0) {
          throw Error('Enter a non-negative whole quantity.');
        }
        const p = modal.product;
        const updatedProduct = { ...p, stock: qty };
        const movement = {
          id: crypto.randomUUID(),
          product: p.name,
          qty: qty - p.stock,
          date: new Date().toISOString(),
          type: 'Adjustment',
          reference: String(f.reason),
        };
        if (sbConfigured) await dbSyncStockAdjustment(updatedProduct, movement);
        commit(
          {
            ...data,
            products: products.map((x) => (x.id === p.id ? updatedProduct : x)),
            movements: [movement, ...data.movements],
          },
          'Stock count updated.'
        );
      }
    } catch (e: any) {
      setError(e?.message || 'Operation failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    try {
      setAuthBusy(true);
      if (authTab === 'signin') {
        setRememberMe(rememberMe);
        const session = await signInWithSupabase(authEmail, authPassword);
        await syncFromSupabase(session);
        go('Dashboard');
      } else if (authTab === 'signup') {
        setRememberMe(false);
        if (!authName.trim()) throw Error('Enter your full name.');
        if (authPassword.length < 6) throw Error('Password must be at least 6 characters.');
        const res = await signUpWithSupabase(authName, authEmail, authPassword, 'Owner');
        if (res.session) {
          await syncFromSupabase(res.session);
          go('Dashboard');
        } else {
          setAuthNotice('Account created! Check your email to verify, then sign in.');
          setAuthTab('signin');
        }
      }
    } catch (err: any) {
      setAuthError(err?.message || 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  }

  function handleSaveSupabaseSetup(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    if (!sbUrlInput.trim().startsWith('http') || sbKeyInput.trim().length < 15) {
      setAuthError('Enter a valid Project URL and Public Key.');
      return;
    }
    saveSupabaseConfig(sbUrlInput, sbKeyInput);
    setSbConfigured(true);
    setAuthTab('signin');
    setAuthNotice('Database connected. Sign in or create your first Owner account.');
  }

  function authScreen() {
    return (
      <div className="login-page">
        <div className="login-story">
          <div className="brand">
            <img src="/ful-logo.png" alt="Izzah Agencies" className="brand-logo" />
          </div>
          <div>
            <span className="eyebrow">A LITTLE MORE CLARITY. EVERY DAY.</span>
            <h1>
              Your business.
              <br />
              Beautifully in sync.
            </h1>
            <p>
              From the first purchase to the last sale,
              <br />
              keep everything moving together.
            </p>
            <div className="login-tiles">
              <Package />
              <Store />
              <Users />
            </div>
          </div>
          <span>Built for Izzah Agencies</span>
        </div>
        <div className="login-form">
          <span className="badge purple">
            {sbConfigured ? 'WORKSPACE ACCESS' : 'WORKSPACE SETUP'}
          </span>
          <h2>
            {authTab === 'setup'
              ? 'Connect Workspace'
              : authTab === 'signup'
                ? 'Create account'
                : 'Sign in to Izzah'}
          </h2>
          <p>
            {authTab === 'setup'
              ? 'Enter your database project details to connect.'
              : 'Access your live business inventory, sales, and accounts.'}
          </p>

          <div className="auth-tabs">
            {sbConfigured && (
              <>
                <button
                  type="button"
                  className={authTab === 'signin' ? 'selected' : ''}
                  onClick={() => {
                    setAuthTab('signin');
                    setAuthError('');
                  }}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  className={authTab === 'signup' ? 'selected' : ''}
                  onClick={() => {
                    setAuthTab('signup');
                    setAuthError('');
                  }}
                >
                  Create account
                </button>
              </>
            )}
            {!sbConfigured && (
              <button
                type="button"
                className={authTab === 'setup' ? 'selected' : ''}
                onClick={() => {
                  setAuthTab('setup');
                  setAuthError('');
                }}
              >
                Database Config
              </button>
            )}
          </div>

          {authTab === 'setup' ? (
            <form onSubmit={handleSaveSupabaseSetup}>
              <label>
                Project URL
                <input
                  value={sbUrlInput}
                  onChange={(e) => setSbUrlInput(e.target.value)}
                  placeholder="https://your-project-url"
                  required
                />
              </label>
              <label>
                Public Key
                <input
                  value={sbKeyInput}
                  onChange={(e) => setSbKeyInput(e.target.value)}
                  placeholder="Enter public API key"
                  required
                />
              </label>
              {authError && (
                <div className="form-error" role="alert">
                  {authError}
                </div>
              )}
              <button className="btn primary full" type="submit">
                <Database size={17} /> Save & connect database
              </button>
            </form>
          ) : (
            <form onSubmit={handleAuthSubmit}>
              {authTab === 'signup' && (
                <label>
                  Full name
                  <input
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="e.g. Ameen Rahman"
                    required
                  />
                </label>
              )}
              <label>
                Email address
                <input
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="name@izzahagencies.com"
                  required
                />
              </label>
              <label>
                Password
                <div className="password-wrap">
                  <input
                    type={authShowPass ? 'text' : 'password'}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    required
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Toggle password visibility"
                    onClick={() => setAuthShowPass(!authShowPass)}
                  >
                    {authShowPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>
              {authTab === 'signin' && (
                <label className="remember-row">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMeState(e.target.checked)}
                  />
                  <span>Remember me</span>
                </label>
              )}
              {authError && (
                <div className="form-error" role="alert">
                  {authError}
                </div>
              )}
              {authNotice && <div className="info-note">{authNotice}</div>}
              <button className="btn primary full" disabled={authBusy}>
                {authBusy
                  ? 'Please wait...'
                  : authTab === 'signup'
                    ? 'Create account'
                    : 'Sign in to workspace'}
              </button>
            </form>
          )}

        </div>
      </div>
    );
  }

  useEffect(() => {
    if (!updateReady || updateReady === dismissedVersion || updatingApp) return;
    const autoCloseTimer = setTimeout(() => dismissUpdate(updateReady), 15000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismissUpdate(updateReady);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(autoCloseTimer);
      document.removeEventListener('keydown', onKey);
    };
  }, [updateReady, dismissedVersion, updatingApp]);

  const updatePopup =
    updateReady && updateReady !== dismissedVersion ? (
      <div
        className="update-popup-backdrop"
        role="dialog"
        aria-modal="true"
        aria-live="polite"
        aria-label="Application update"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget && !updatingApp) dismissUpdate(updateReady);
        }}
      >
        <div className="update-popup">
          <div className="update-popup-icon">
            <RefreshCw size={28} />
          </div>
          <span className="eyebrow">NEW DEPLOYMENT READY</span>
          <h2>Latest updates are available</h2>
          <p>
            A newer version of Izzah Business Hub is live. Update now to refresh the page and apply
            the latest features and fixes.
          </p>
          <div className="update-popup-actions">
            <button
              type="button"
              className="btn"
              disabled={updatingApp}
              onClick={() => dismissUpdate(updateReady)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn primary"
              disabled={updatingApp}
              onClick={applyAppUpdate}
            >
              <RefreshCw size={16} />
              {updatingApp ? 'Updating...' : 'Update'}
            </button>
          </div>
        </div>
      </div>
    ) : null;

  if (authLoading) {
    return (
      <div className="login-page">
        <div className="login-form" style={{ textAlign: 'center' }}>
          <img
            src="/ful-logo.png"
            alt="Izzah Agencies"
            className="brand-logo"
            style={{ margin: '0 auto 18px' }}
          />
          <h2>Loading workspace...</h2>
          <p>Preparing your inventory, sales, and accounts.</p>
        </div>
      </div>
    );
  }

  if (!sessionUser) {
    return (
      <>
        {authScreen()}
        {updatePopup}
      </>
    );
  }

  return (
    <div className={'app ' + (collapsed ? 'collapsed' : '')}>
      <aside className={'sidebar ' + (drawer ? 'open' : '')}>
        <div className="brand" onClick={() => go('Dashboard')}>
          <img src="/ful-logo.png" alt="Izzah Agencies" className="brand-logo" />
          <img src="/icon-192.png" alt="Izzah" className="brand-icon" />
          <button
            className="mobile close icon-btn"
            onClick={(e) => {
              e.stopPropagation();
              setDrawer(false);
            }}
          >
            <X />
          </button>
        </div>

        <div className="workspace">
          <span className="workspace-icon">
            <Store size={18} />
          </span>
          <div>
            <b>{data.settings.name}</b>
            <small>Main workspace</small>
          </div>
          <ChevronDown size={15} />
        </div>

        <span className="nav-label">WORKSPACE</span>
        <nav>
          {nav.map(([name, Icon]) => (
            <button
              key={name}
              className={page === name ? 'active' : ''}
              onClick={() => go(name)}
              title={name}
            >
              <Icon size={20} />
              <span>{name}</span>
              {name === 'Inventory' && low.length > 0 && (
                <b className="nav-count">{low.length}</b>
              )}
            </button>
          ))}
        </nav>

        <span className="nav-label lower-label">MANAGEMENT</span>
        <nav>
          {[
            ['Notifications', Bell],
            ['User Management', Shield],
            ['Settings', Settings],
          ].map(([name, Icon]: any) => (
            <button
              key={name}
              className={page === name ? 'active' : ''}
              onClick={() => go(name)}
              title={name}
            >
              <Icon size={20} />
              <span>{name}</span>
              {name === 'Notifications' && alerts.length > 0 && <i className="unread" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className="user-profile" onClick={() => open('account')}>
            <span className="avatar">{initials}</span>
            <span>
              <b>{activeUserName}</b>
              <small>{role} account</small>
            </span>
            <MoreHorizontal size={18} />
          </button>
        </div>
      </aside>

      {drawer && <div className="scrim" onClick={() => setDrawer(false)} />}

      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-btn desktop"
              aria-label="Toggle sidebar"
              onClick={() => setCollapsed(!collapsed)}
            >
              <PanelLeftClose size={19} />
            </button>
            <button
              className="icon-btn mobile"
              aria-label="Open menu"
              onClick={() => setDrawer(true)}
            >
              <Menu size={21} />
            </button>
            <span>Workspace</span>
            <ChevronRight size={14} />
            <b>{page}</b>
          </div>

          <div className="top-actions">
            <button
              className="icon-btn"
              title="Toggle theme"
              onClick={async () => {
                const nextSettings = { ...data.settings, dark: !data.settings.dark };
                setData({ ...data, settings: nextSettings });
                if (sbConfigured) dbSaveSettings(nextSettings).catch(() => { });
              }}
            >
              {data.settings.dark ? <Sun size={20} /> : <Moon size={19} />}
            </button>
            <button
              className="icon-btn bell"
              aria-label="Notifications"
              onClick={() => go('Notifications')}
            >
              <Bell size={20} />
              {alerts.length > 0 && <i />}
            </button>
            <button className="avatar small-avatar" onClick={() => open('account')}>
              {initials}
            </button>
          </div>
        </header>

        {!online && (
          <div className="offline">
            <AlertTriangle size={16} /> You're offline. Viewing data is available; transaction
            posting is paused.
          </div>
        )}

        <main>
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                {page === 'Dashboard' ? 'YOUR BUSINESS, AT A GLANCE' : 'IZZAH AGENCIES'}
              </div>
              <h1>{page === 'Dashboard' ? 'Business overview' : page}</h1>
              <p>
                {
                  (
                    {
                      Dashboard: 'A clear view of your business. A confident start to your day.',
                      Purchases: 'Keep your shelves stocked and your suppliers in sync.',
                      Wholesale: 'Big orders, smooth transactions. Built for your business clients.',
                      'Retail POS': 'Everyday sales, without the extra steps.',
                      Inventory: 'Every product, every unit. Always accounted for.',
                      Clients: 'Good relationships start with knowing your customers.',
                      Suppliers: 'Your supply network, all in one place.',
                      Reports: 'Turn everyday transactions into a clearer picture.',
                      Notifications: 'The things that need your attention, in one place.',
                      'User Management': 'Manage team user accounts and role permissions.',
                      Settings: 'Manage your business profile, appearance, and workspace data.',
                    } as Row
                  )[page]
                }
              </p>
            </div>
            <div className="heading-actions">
              {page === 'Dashboard' || page === 'Reports' ? (
                <>
                  <div className="select-wrap">
                    <CalendarDays size={16} />
                    <select
                      aria-label="Date range"
                      value={range}
                      onChange={(e) => setRange(e.target.value)}
                    >
                      <option>Today</option>
                      <option>Last 7 days</option>
                      <option>This month</option>
                    </select>
                  </div>
                  <button className="btn primary" onClick={() => go('Retail POS')}>
                    <Plus size={17} />
                    New sale
                  </button>
                </>
              ) : page === 'Inventory' ? (
                <>
                  <button className="btn" onClick={() => exportCSV(products, 'izzah-inventory')}>
                    <Download size={16} />
                    Export
                  </button>
                  <button
                    className="btn primary"
                    disabled={!canEdit}
                    onClick={() => open('product')}
                  >
                    <Plus size={17} />
                    Add product
                  </button>
                </>
              ) : page === 'Clients' || page === 'Suppliers' ? (
                <button
                  className="btn primary"
                  disabled={!canEdit}
                  onClick={() => open(page === 'Clients' ? 'client' : 'supplier')}
                >
                  <Plus size={17} />
                  Add {page === 'Clients' ? 'client' : 'supplier'}
                </button>
              ) : page === 'Purchases' ? (
                <button
                  className="btn primary"
                  disabled={!canEdit}
                  onClick={() => {
                    if (!data.suppliers.length)
                      return notify('Add a supplier first before creating a purchase order.');
                    if (!products.length)
                      return notify('Add a product first before creating a purchase order.');
                    open('purchase');
                  }}
                >
                  <Plus size={17} />
                  New purchase
                </button>
              ) : page === 'User Management' ? (
                <button
                  className="btn primary"
                  disabled={!['Owner', 'Admin'].includes(role)}
                  onClick={() => open('user')}
                >
                  <Plus size={17} />
                  Add user
                </button>
              ) : null}
            </div>
          </div>

          {!sbConfigured && page === 'Dashboard' && (
            <div className="info-note">
              <Database size={18} />
              <span>
                Running on local browser storage. Connect your cloud database in{' '}
                <button className="text-btn" onClick={() => go('Settings')}>
                  Settings
                </button>{' '}
                to sync real data and user accounts.
              </span>
            </div>
          )}

          {page === 'Dashboard' && (
            <>
              <section className="stats">
                {[
                  {
                    label: 'Total sales',
                    value: money(totalSales),
                    icon: Wallet,
                    color: 'purple',
                    detail: sales.length + ' invoices this period',
                  },
                  {
                    label: 'Gross profit',
                    value: money(profit),
                    icon: BarChart3,
                    color: 'green',
                    detail: totalSales
                      ? ((profit / totalSales) * 100).toFixed(1) + '% gross margin'
                      : 'No sales in this period',
                  },
                  {
                    label: 'Stock value',
                    value: money(stockValue),
                    icon: Package,
                    color: 'blue',
                    detail:
                      products.reduce((a, p) => a + p.stock, 0).toLocaleString() +
                      ' units across ' +
                      products.length +
                      ' products',
                  },
                  {
                    label: 'Outstanding',
                    value: money(outstanding),
                    icon: CreditCard,
                    color: 'orange',
                    detail: clients.filter((c) => c.balance > 0).length + ' clients with pending payments',
                  },
                ].map((k) => (
                  <div className="stat-card" key={k.label}>
                    <div>
                      <span>{k.label}</span>
                      <span className={'stat-icon ' + k.color}>
                        <k.icon size={19} />
                      </span>
                    </div>
                    <strong>{k.value}</strong>
                    <small>
                      {k.label === 'Gross profit' ? (
                        <span className="positive">
                          <ArrowUpRight size={14} />
                          {k.detail}
                        </span>
                      ) : (
                        k.detail
                      )}
                    </small>
                  </div>
                ))}
              </section>

              <section className="dashboard-middle">
                <div className="card sales-chart">
                  <div className="card-heading">
                    <div>
                      <h2>Sales overview</h2>
                      <p>How your sales are shaping up</p>
                    </div>
                    <div className="legend">
                      <span>
                        <i />
                        Wholesale
                      </span>
                      <span>
                        <i className="teal" />
                        Retail
                      </span>
                    </div>
                  </div>
                  <div className="chart-totals">
                    <b>{money(totalSales)}</b>
                    <span>Total sales this period</span>
                  </div>
                  <div className="chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chart} margin={{ top: 10, right: 12, left: -17, bottom: 0 }}>
                        <defs>
                          <linearGradient id="wholesaleFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#169828" stopOpacity={0.3} />
                            <stop offset="100%" stopColor="#169828" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="retailFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#e5a408" stopOpacity={0.26} />
                            <stop offset="100%" stopColor="#e5a408" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          strokeDasharray="4 5"
                          vertical={false}
                          stroke={
                            data.settings.dark ? 'rgba(255,255,255,0.08)' : 'rgba(10,104,20,0.10)'
                          }
                        />
                        <XAxis
                          dataKey="day"
                          axisLine={false}
                          tickLine={false}
                          tick={{
                            fontSize: 12,
                            fill: data.settings.dark ? '#9bb8a4' : '#597360',
                          }}
                          minTickGap={30}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{
                            fontSize: 12,
                            fill: data.settings.dark ? '#9bb8a4' : '#597360',
                          }}
                          tickFormatter={(v) => (v >= 1000 ? '₹' + v / 1000 + 'k' : '₹' + v)}
                        />
                        <Tooltip
                          formatter={(v: any) => money(v)}
                          contentStyle={{
                            borderRadius: 14,
                            border: data.settings.dark
                              ? '1px solid rgba(255,255,255,0.16)'
                              : '1px solid rgba(255,255,255,0.78)',
                            background: data.settings.dark
                              ? 'rgba(10,24,15,0.82)'
                              : 'rgba(255,255,255,0.82)',
                            backdropFilter: 'blur(16px)',
                            WebkitBackdropFilter: 'blur(16px)',
                            boxShadow: '0 12px 32px rgba(4,42,12,0.18)',
                            color: data.settings.dark ? '#ecfdf3' : '#0e2412',
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="Wholesale"
                          stroke={data.settings.dark ? '#2fd450' : '#0c831d'}
                          strokeWidth={2.5}
                          fill="url(#wholesaleFill)"
                        />
                        <Area
                          type="monotone"
                          dataKey="Retail"
                          stroke={data.settings.dark ? '#fbbf24' : '#d99302'}
                          strokeWidth={2.5}
                          fill="url(#retailFill)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="card channel-card">
                  <div className="card-heading">
                    <div>
                      <h2>Sales by channel</h2>
                      <p>Channel breakdown</p>
                    </div>
                    <span className="soft-icon">
                      <Layers size={17} />
                    </span>
                  </div>
                  <div className="donut">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'Wholesale', value: wholesale },
                            { name: 'Retail', value: retail },
                          ]}
                          dataKey="value"
                          innerRadius="70%"
                          outerRadius="94%"
                          startAngle={90}
                          endAngle={-270}
                          paddingAngle={4}
                          stroke="none"
                        >
                          <Cell fill={data.settings.dark ? '#2fd450' : '#0c831d'} />
                          <Cell fill={data.settings.dark ? '#fbbf24' : '#e19e01'} />
                        </Pie>
                        <Tooltip
                          formatter={(v: any) => money(v)}
                          contentStyle={{
                            borderRadius: 14,
                            border: data.settings.dark
                              ? '1px solid rgba(255,255,255,0.16)'
                              : '1px solid rgba(255,255,255,0.78)',
                            background: data.settings.dark
                              ? 'rgba(10,24,15,0.82)'
                              : 'rgba(255,255,255,0.82)',
                            backdropFilter: 'blur(16px)',
                            WebkitBackdropFilter: 'blur(16px)',
                            boxShadow: '0 12px 32px rgba(4,42,12,0.18)',
                            color: data.settings.dark ? '#ecfdf3' : '#0e2412',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div>
                      <small>Total sales</small>
                      <b>{money(totalSales)}</b>
                    </div>
                  </div>
                  <div className="channel-row">
                    <span>
                      <i />
                      Wholesale
                    </span>
                    <b>{money(wholesale)}</b>
                    <small>{totalSales ? Math.round((wholesale / totalSales) * 100) : 0}%</small>
                  </div>
                  <div className="channel-row">
                    <span>
                      <i className="teal" />
                      Retail
                    </span>
                    <b>{money(retail)}</b>
                    <small>{totalSales ? Math.round((retail / totalSales) * 100) : 0}%</small>
                  </div>
                </div>
              </section>

              <section className="quick-actions">
                <span>Quick actions</span>
                {[
                  [ShoppingCart, 'New retail sale', () => go('Retail POS')],
                  [Store, 'Wholesale order', () => go('Wholesale')],
                  [Package, 'Add product', () => open('product')],
                  [Users, 'Add client', () => open('client')],
                ].map(([Icon, label, fn]: any) => (
                  <button key={label} onClick={fn}>
                    <Icon size={18} />
                    {label}
                    <Plus size={15} />
                  </button>
                ))}
              </section>

              <section className="dashboard-bottom">
                <div className="card recent-sales">
                  <div className="card-heading">
                    <div>
                      <h2>Recent transactions</h2>
                      <p>The latest activity across your business</p>
                    </div>
                    <button className="text-btn" onClick={() => go('Reports')}>
                      View all
                      <ChevronRight size={15} />
                    </button>
                  </div>
                  {salesTable(allSales.slice(0, 5))}
                </div>

                <div className="card stock-alerts">
                  <div className="card-heading">
                    <div>
                      <h2>
                        Stock alerts <span className="count-pill">{low.length}</span>
                      </h2>
                      <p>Products at or below reorder level</p>
                    </div>
                    <AlertTriangle size={19} className="amber-text" />
                  </div>
                  {low.length ? (
                    low.slice(0, 4).map((p) => (
                      <button
                        className="alert-item"
                        key={p.id}
                        onClick={() => open('viewProduct', { product: p })}
                      >
                        <ProductArt kind={p.art} image={p.image} name={p.name} small />
                        <div>
                          <b>{p.name}</b>
                          <small>
                            {p.stock === 0
                              ? 'Out of stock'
                              : p.stock + ' ' + (p.unit || 'pcs') + ' remaining'}
                          </small>
                        </div>
                        <span
                          className={'stock-number ' + (p.stock === 0 ? 'red-text' : 'amber-text')}
                        >
                          {p.stock}
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="empty" style={{ padding: '28px 16px' }}>
                      <CheckCircle2 size={24} />
                      <p>No low-stock alerts.</p>
                    </div>
                  )}
                  <button className="alert-footer" onClick={() => go('Inventory')}>
                    View inventory
                    <ChevronRight size={15} />
                  </button>
                </div>
              </section>

              <div className="dashboard-foot">
                <span>
                  <CheckCircle2 size={14} />
                  {sbConfigured
                    ? 'All figures synced in real time'
                    : 'Stored locally in browser'}
                </span>
                <span>Currency: INR · Main location</span>
              </div>
            </>
          )}

          {page === 'Inventory' && (
            <>
              <div className="mini-stats">
                <div>
                  <span>Total products</span>
                  <b>{products.length}</b>
                </div>
                <div>
                  <span>Inventory value</span>
                  <b>{money(stockValue)}</b>
                </div>
                <div>
                  <span>Low stock</span>
                  <b className="amber-text">{low.filter((p) => p.stock > 0).length}</b>
                </div>
                <div>
                  <span>Out of stock</span>
                  <b className="red-text">{low.filter((p) => !p.stock).length}</b>
                </div>
              </div>
              <div className="card">
                <div className="toolbar">
                  <div className="search-input">
                    <Search size={17} />
                    <input
                      placeholder="Search product name or SKU..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                  <select value={category} onChange={(e) => setCategory(e.target.value)}>
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  <select
                    aria-label="Stock status"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    <option>All</option>
                    <option>Low stock</option>
                    <option>Out of stock</option>
                  </select>
                  <button className="btn" onClick={() => open('ledger')}>
                    Stock ledger
                  </button>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>In stock</th>
                        <th>Cost</th>
                        <th>Retail price</th>
                        <th>Wholesale</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((p) => (
                        <tr key={p.id} onClick={() => open('viewProduct', { product: p })}>
                          <td>
                            <div className="product-cell">
                              <ProductArt kind={p.art} image={p.image} name={p.name} small />
                              <span>
                                <b>{p.name}</b>
                                <small>{p.sku}</small>
                              </span>
                            </div>
                          </td>
                          <td className="muted">{p.category}</td>
                          <td>
                            <b>{p.stock}</b> <span className="muted">{p.unit || 'pcs'}</span>
                          </td>
                          <td>{money(p.cost)}</td>
                          <td className="strong">{money(p.price)}</td>
                          <td>{money(p.wholesale)}</td>
                          <td>
                            <Badge
                              value={
                                p.stock === 0
                                  ? 'Out of stock'
                                  : p.stock <= p.reorder
                                    ? 'Low stock'
                                    : 'In stock'
                              }
                            />
                          </td>
                          <td onClick={(e) => e.stopPropagation()}>
                            <div className="row-actions">
                              <button
                                className="icon-btn"
                                title="View product"
                                onClick={() => open('viewProduct', { product: p })}
                              >
                                <Eye size={16} />
                              </button>
                              <button
                                className="icon-btn"
                                disabled={!canEdit}
                                title="Edit product"
                                onClick={() => open('editProduct', { product: p })}
                              >
                                <Pencil size={16} />
                              </button>
                              <button
                                className="icon-btn"
                                disabled={!canEdit}
                                title="Adjust stock"
                                onClick={() => open('adjust', { product: p })}
                              >
                                <SlidersHorizontal size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!filteredProducts.length && empty}
                </div>
                <div className="table-footer">
                  Showing {filteredProducts.length} of {products.length} products
                  <span>Click any product row to view full details</span>
                </div>
              </div>
            </>
          )}

          {(page === 'Retail POS' || page === 'Wholesale') && (
            <div className="pos-layout">
              <div className="pos-catalog">
                <div className="search-input large">
                  <Search size={19} />
                  <input
                    placeholder="Search products or scan SKU..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  <span className="key-hint">SKU</span>
                </div>
                <div className="category-chips">
                  {categories.map((c) => (
                    <button
                      key={c}
                      className={category === c ? 'selected' : ''}
                      onClick={() => setCategory(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <div className="product-grid">
                  {filteredProducts.map((p) => (
                    <div
                      className={'product-tile ' + (!p.stock ? 'sold-out' : '')}
                      key={p.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => addToCart(p)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          addToCart(p);
                        }
                      }}
                    >
                      <ProductArt kind={p.art} image={p.image} name={p.name} />
                      <span className="product-category">{p.category}</span>
                      <b>{p.name}</b>
                      <div>
                        <strong>{money(page === 'Wholesale' ? p.wholesale : p.price)}</strong>
                        <span className={p.stock <= p.reorder ? 'amber-text' : ''}>
                          {p.stock} left
                        </span>
                      </div>
                      <button
                        type="button"
                        className="view-tile"
                        title="View product details"
                        onClick={(e) => {
                          e.stopPropagation();
                          open('viewProduct', { product: p });
                        }}
                      >
                        <Eye size={15} />
                      </button>
                      <span className="add-tile">
                        <Plus size={17} />
                      </span>
                    </div>
                  ))}
                </div>
                {!filteredProducts.length && empty}
              </div>

              <div className="card cart">
                <div className="card-heading">
                  <div>
                    <h2>
                      {page === 'Wholesale' ? 'Wholesale order' : 'Current sale'}{' '}
                      <span className="count-pill">{cart.reduce((a, i) => a + i.qty, 0)}</span>
                    </h2>
                    <p>{page === 'Wholesale' ? 'Wholesale prices applied' : 'Main counter · Retail'}</p>
                  </div>
                  <button className="icon-btn" title="Clear cart" onClick={() => setCart([])}>
                    <Trash2 size={17} />
                  </button>
                </div>

                <label className="cart-client">
                  <Users size={17} />
                  <select
                    aria-label="Select customer"
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                  >
                    <option value="">
                      {page === 'Wholesale' ? 'Select a client' : 'Walk-in customer'}
                    </option>
                    {clients.map((c) => (
                      <option value={c.id} key={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="icon-btn"
                    title="Add client"
                    onClick={() => open('client')}
                  >
                    <Plus size={17} />
                  </button>
                </label>

                <div className="cart-lines">
                  {cart.length ? (
                    cart.map((i) => {
                      const p = products.find((p) => p.id === i.id);
                      if (!p) return null;
                      const unitPrice = page === 'Wholesale' ? p.wholesale : p.price;
                      return (
                        <div className="cart-line" key={i.id}>
                          <ProductArt kind={p.art} image={p.image} name={p.name} small />
                          <div>
                            <b>{p.name}</b>
                            <small>
                              {money(unitPrice)} / {p.unit || 'pcs'}
                            </small>
                            <div className="quantity">
                              <button
                                aria-label={'Decrease ' + p.name}
                                onClick={() =>
                                  setCart(
                                    cart.flatMap((x) =>
                                      x.id === i.id ? (x.qty > 1 ? [{ ...x, qty: x.qty - 1 }] : []) : [x]
                                    )
                                  )
                                }
                              >
                                <Minus size={12} />
                              </button>
                              <span>{i.qty}</span>
                              <button
                                aria-label={'Increase ' + p.name}
                                onClick={() => addToCart(p)}
                              >
                                <Plus size={12} />
                              </button>
                            </div>
                          </div>
                          <strong>{money(unitPrice * i.qty)}</strong>
                        </div>
                      );
                    })
                  ) : (
                    <div className="empty cart-empty">
                      <ShoppingBag size={38} />
                      <h3>Ready for your next sale</h3>
                      <p>Tap a product to add it here.</p>
                    </div>
                  )}
                </div>

                <div className="cart-summary">
                  <div>
                    <span>Subtotal</span>
                    <b>{money(cartTotal + discount)}</b>
                  </div>
                  <div>
                    <span>Discount (₹)</span>
                    <input
                      aria-label="Discount"
                      type="number"
                      min="0"
                      value={discount}
                      onChange={(e) => setDiscount(Number(e.target.value))}
                    />
                  </div>
                  <div className="grand-total">
                    <span>Total</span>
                    <b>{money(cartTotal)}</b>
                  </div>
                  <p className="tax-note">Currency: INR</p>
                  <div className="payment-methods">
                    {['Cash', 'UPI', 'Card', 'Bank'].map((m) => (
                      <button
                        key={m}
                        className={method === m ? 'selected' : ''}
                        onClick={() => setMethod(m)}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                  <label className="paid-label">
                    Amount received
                    <input
                      type="number"
                      min="0"
                      max={cartTotal}
                      placeholder={String(cartTotal)}
                      value={paid}
                      onChange={(e) => setPaid(e.target.value)}
                    />
                  </label>
                  <button
                    className="btn primary full checkout"
                    disabled={!cart.length || !canEdit || !online || busy}
                    onClick={checkout}
                  >
                    <CheckCircle2 size={18} />
                    {busy ? 'Posting...' : 'Complete sale'} <b>{money(cartTotal)}</b>
                  </button>
                </div>
              </div>
            </div>
          )}

          {page === 'Purchases' && (
            <>
              <div className="mini-stats">
                <div>
                  <span>Purchase orders</span>
                  <b>{data.purchases.length}</b>
                </div>
                <div>
                  <span>Awaiting receipt</span>
                  <b>{data.purchases.filter((p: Row) => p.status === 'Ordered').length}</b>
                </div>
                <div>
                  <span>Order value</span>
                  <b>{money(data.purchases.reduce((a: number, p: Row) => a + p.total, 0))}</b>
                </div>
                <div>
                  <span>Received value</span>
                  <b>
                    {money(
                      data.purchases
                        .filter((p: Row) => p.status === 'Received')
                        .reduce((a: number, p: Row) => a + p.total, 0)
                    )}
                  </b>
                </div>
              </div>
              <div className="card">
                <div className="toolbar">
                  <div className="search-input">
                    <Search size={17} />
                    <input
                      placeholder="Search orders or suppliers..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                  <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                    <option>All</option>
                    <option>Ordered</option>
                    <option>Received</option>
                  </select>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Purchase order</th>
                        <th>Supplier</th>
                        <th>Date</th>
                        <th>Items</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.purchases
                        .filter(
                          (p: Row) => matches(p) && (filter === 'All' || p.status === filter)
                        )
                        .map((p: Row) => (
                          <tr key={p.id}>
                            <td className="strong">{p.number}</td>
                            <td>{p.supplier}</td>
                            <td>{dateLabel(p.date)}</td>
                            <td>
                              {p.items.reduce((a: number, i: Row) => a + i.qty, 0)} units
                            </td>
                            <td className="strong">{money(p.total)}</td>
                            <td>
                              <Badge value={p.status} />
                            </td>
                            <td>
                              {p.status === 'Ordered' ? (
                                <button
                                  className="btn small"
                                  disabled={!canEdit || !online}
                                  onClick={() => open('receive', { purchase: p })}
                                >
                                  Receive goods
                                </button>
                              ) : (
                                <span className="positive">
                                  <Check size={15} />
                                  Stock updated
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                  {!data.purchases.length && empty}
                </div>
              </div>
              <div className="info-note">
                <Truck size={18} />
                Stock increases only after you receive goods. Receiving an order twice will not
                duplicate stock.
              </div>
            </>
          )}

          {(page === 'Clients' || page === 'Suppliers') && (
            <div className="card">
              <div className="toolbar">
                <div className="search-input">
                  <Search size={17} />
                  <input
                    placeholder={
                      'Search ' + page.toLowerCase() + ' by name, mobile or city...'
                    }
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <button
                  className="btn"
                  onClick={() =>
                    exportCSV(
                      page === 'Clients' ? clients : data.suppliers,
                      'izzah-' + page.toLowerCase()
                    )
                  }
                >
                  <Download size={16} />
                  Export
                </button>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>{page === 'Clients' ? 'Client' : 'Supplier'}</th>
                      <th>Contact</th>
                      <th>Location</th>
                      <th>{page === 'Clients' ? 'Type' : 'Phone'}</th>
                      <th>Outstanding</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {(page === 'Clients' ? clients : data.suppliers)
                      .filter(matches)
                      .map((c: Row) => (
                        <tr
                          key={c.id}
                          onClick={() => open('party', { party: c, isClient: page === 'Clients' })}
                        >
                          <td>
                            <div className="person">
                              <span className="avatar">{getInitials(c.name)}</span>
                              <span>
                                <b>{c.name}</b>
                                <small>{c.email || c.phone}</small>
                              </span>
                            </div>
                          </td>
                          <td>{c.contact || '—'}</td>
                          <td className="muted">{c.city || '—'}</td>
                          <td>{page === 'Clients' ? <Badge value={c.type} /> : c.phone}</td>
                          <td className={c.balance ? 'amber-text strong' : 'strong'}>
                            {money(c.balance)}
                          </td>
                          <td>
                            <ChevronRight size={16} />
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
                {!(page === 'Clients' ? clients : data.suppliers).filter(matches).length && empty}
              </div>
            </div>
          )}

          {page === 'Reports' && (
            <>
              <div className="mini-stats">
                <div>
                  <span>Net sales</span>
                  <b>{money(totalSales)}</b>
                </div>
                <div>
                  <span>Gross profit</span>
                  <b>{money(profit)}</b>
                </div>
                <div>
                  <span>Invoice collections</span>
                  <b>{money(sales.reduce((a, s) => a + s.paid, 0))}</b>
                </div>
                <div>
                  <span>Sales invoices</span>
                  <b>{sales.length}</b>
                </div>
              </div>
              <div className="card">
                <div className="card-heading">
                  <div>
                    <h2>Sales report</h2>
                    <p>Posted transactions · {range.toLowerCase()}</p>
                  </div>
                  <button className="btn" onClick={() => exportCSV(sales, 'izzah-sales')}>
                    <Download size={16} />
                    Export CSV
                  </button>
                </div>
                <div className="toolbar">
                  <div className="search-input">
                    <Search size={17} />
                    <input
                      placeholder="Search invoice or customer..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                  <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                    <option>All</option>
                    <option>Wholesale</option>
                    <option>Retail</option>
                  </select>
                </div>
                {salesTable(
                  sales.filter((s) => matches(s) && (filter === 'All' || s.channel === filter))
                )}
              </div>
            </>
          )}

          {page === 'Notifications' && (
            <div className="card">
              <div className="card-heading">
                <div>
                  <h2>Needs your attention</h2>
                  <p>{alerts.length} active alerts</p>
                </div>
                <button
                  className="btn"
                  onClick={async () => {
                    const ids = alerts.map((a) => a.id);
                    if (sbConfigured) await dbMarkAlertsRead(ids).catch(() => { });
                    setData({ ...data, readAlerts: ids });
                    notify('All alerts marked as read.');
                  }}
                >
                  <Check size={16} />
                  Mark all read
                </button>
              </div>
              {alerts.map((a) => (
                <button
                  className={'notification ' + (data.readAlerts.includes(a.id) ? 'read' : '')}
                  key={a.id}
                  onClick={async () => {
                    if (sbConfigured) await dbMarkAlertsRead([a.id]).catch(() => { });
                    setData({ ...data, readAlerts: [...data.readAlerts, a.id] });
                    go(a.target);
                  }}
                >
                  <span
                    className={'notification-icon ' + (a.severity === 'Critical' ? 'red' : 'amber')}
                  >
                    <AlertTriangle size={20} />
                  </span>
                  <div>
                    <b>{a.title}</b>
                    <p>{a.description}</p>
                  </div>
                  <Badge value={a.severity} />
                  <ChevronRight size={17} />
                </button>
              ))}
              {!alerts.length && (
                <div className="empty">
                  <CheckCircle2 />
                  <h3>You're all caught up</h3>
                </div>
              )}
            </div>
          )}

          {page === 'User Management' && (
            <>
              <div className="info-note">
                <Shield size={18} />
                {sbConfigured
                  ? 'Team member accounts and role permissions are synced across your workspace.'
                  : 'Connect database storage in Settings to provision cloud login credentials.'}
              </div>
              <div className="card">
                <div className="toolbar">
                  <div className="search-input">
                    <Search size={17} />
                    <input
                      placeholder="Search users..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Team member</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.users.filter(matches).map((u: Row) => (
                        <tr key={u.id}>
                          <td className="strong">{u.name}</td>
                          <td>{u.email}</td>
                          <td>
                            {u.role === 'Owner' ? (
                              <Badge value={u.role} />
                            ) : (
                              <select
                                aria-label={'Role for ' + u.name}
                                value={u.role}
                                disabled={!['Owner', 'Admin'].includes(role)}
                                onChange={async (e) => {
                                  const updated = { ...u, role: e.target.value };
                                  if (sbConfigured) {
                                    try {
                                      await dbUpdateUser(updated);
                                    } catch (err: any) {
                                      return notify(err?.message || 'Could not update role.');
                                    }
                                  }
                                  setData({
                                    ...data,
                                    users: data.users.map((x: Row) =>
                                      x.id === u.id ? updated : x
                                    ),
                                  });
                                  notify('User role updated.');
                                }}
                              >
                                {rolesList.map((r) => (
                                  <option key={r}>{r}</option>
                                ))}
                              </select>
                            )}
                          </td>
                          <td>
                            <Badge value={u.status} />
                          </td>
                          <td>
                            {u.role === 'Owner' ? (
                              <span className="muted">Protected owner</span>
                            ) : (
                              <button
                                className="btn small"
                                disabled={!['Owner', 'Admin'].includes(role)}
                                onClick={async () => {
                                  const updated = {
                                    ...u,
                                    status: u.status === 'Suspended' ? 'Active' : 'Suspended',
                                  };
                                  if (sbConfigured) {
                                    try {
                                      await dbUpdateUser(updated);
                                    } catch (err: any) {
                                      return notify(err?.message || 'Could not update status.');
                                    }
                                  }
                                  setData({
                                    ...data,
                                    users: data.users.map((x: Row) =>
                                      x.id === u.id ? updated : x
                                    ),
                                  });
                                  notify('Account status updated.');
                                }}
                              >
                                {u.status === 'Suspended' ? 'Reactivate' : 'Suspend'}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!data.users.filter(matches).length && empty}
                </div>
              </div>
            </>
          )}

          {page === 'Settings' && (
            <div className="settings-grid">
              <div className="card settings-card">
                <h2>Business profile</h2>
                <p>The details behind your workspace and printed invoices.</p>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const f = Object.fromEntries(new FormData(e.currentTarget));
                    const nextSettings = { ...data.settings, ...f };
                    if (sbConfigured) {
                      try {
                        await dbSaveSettings(nextSettings);
                      } catch (err: any) {
                        return notify(err?.message || 'Could not save settings.');
                      }
                    }
                    setData({ ...data, settings: nextSettings });
                    notify('Business settings saved.');
                  }}
                >
                  <label>
                    Business name
                    <input name="name" defaultValue={data.settings.name} required />
                  </label>
                  <label>
                    Address
                    <textarea name="address" defaultValue={data.settings.address} />
                  </label>
                  <label>
                    Phone
                    <input name="phone" defaultValue={data.settings.phone} />
                  </label>
                  <div className="form-row">
                    <label>
                      Currency
                      <input value="INR · Indian Rupee" readOnly />
                    </label>
                    <label>
                      Timezone
                      <input value="Asia/Kolkata" readOnly />
                    </label>
                  </div>
                  <button disabled={!canEdit} className="btn primary">
                    Save changes
                  </button>
                </form>
              </div>

              <div>
                {!sbConfigured && (
                  <div className="card settings-card">
                    <h2>Database connection</h2>
                    <p>Paste your project URL and public key to enable cloud sync and user accounts.</p>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!sbUrlInput.trim().startsWith('http') || sbKeyInput.trim().length < 15) {
                          return notify('Enter a valid Project URL and Public Key.');
                        }
                        saveSupabaseConfig(sbUrlInput, sbKeyInput);
                        setSbConfigured(true);
                        notify('Database configured. Sign in to sync your workspace.');
                      }}
                    >
                      <label>
                        Project URL
                        <input
                          value={sbUrlInput}
                          onChange={(e) => setSbUrlInput(e.target.value)}
                          placeholder="https://your-project-url"
                        />
                      </label>
                      <label>
                        Public key
                        <input
                          value={sbKeyInput}
                          onChange={(e) => setSbKeyInput(e.target.value)}
                          placeholder="sb_publishable_..."
                        />
                      </label>
                      <div className="form-actions" style={{ borderTop: 0, paddingTop: 4 }}>
                        <button className="btn primary" type="submit">
                          <Database size={16} />
                          Connect database
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                <div className="card settings-card">
                  <h2>Appearance & app</h2>
                  <div className="setting-line">
                    <span>Dark appearance</span>
                    <button
                      className={'toggle ' + (data.settings.dark ? 'on' : '')}
                      aria-label="Toggle dark appearance"
                      onClick={async () => {
                        const nextSettings = { ...data.settings, dark: !data.settings.dark };
                        setData({ ...data, settings: nextSettings });
                        if (sbConfigured) dbSaveSettings(nextSettings).catch(() => { });
                      }}
                    >
                      <i />
                    </button>
                  </div>
                  <button
                    className="btn full"
                    onClick={() => (install ? install.prompt() : open('install'))}
                  >
                    <Download size={17} />
                    Install Izzah app
                  </button>
                </div>

                <div className="card settings-card">
                  <h2>Workspace data</h2>
                  <p>Export a JSON backup of your current business records.</p>
                  <button
                    className="btn full"
                    onClick={() => download(JSON.stringify(data, null, 2), 'izzah-backup.json')}
                  >
                    <Download size={17} />
                    Download backup
                  </button>
                  {['owner', 'admin'].includes(role.toLowerCase()) && (
                    <button className="text-btn danger" onClick={() => open('reset')}>
                      Clear test / business data
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>

        <footer className="app-footer">
          <span>
            izzah <span>· Business, simplified.</span>
          </span>
          <span>Izzah Agencies · v1.0</span>
        </footer>
      </div>

      <nav className="bottom-nav">
        {[
          [LayoutDashboard, 'Home', 'Dashboard'],
          [ShoppingCart, 'Sales', 'Retail POS'],
          [Package, 'Stock', 'Inventory'],
          [Users, 'Clients', 'Clients'],
          [Menu, 'More', 'More'],
        ].map(([Icon, label, target]: any) => (
          <button
            key={label}
            className={page === target ? 'active' : ''}
            onClick={() => (target === 'More' ? setDrawer(true) : go(target))}
          >
            <Icon size={21} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {(page === 'Retail POS' || page === 'Wholesale') && cart.length > 0 && (
        <button
          className="mobile-cart-jump"
          onClick={() =>
            document.querySelector('.cart')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
        >
          <ShoppingCart size={18} />
          <span>View cart · {cart.reduce((a, i) => a + i.qty, 0)} items</span>
          <b>{money(cartTotal)}</b>
        </button>
      )}

      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={19} />
          {toast}
          <button onClick={() => setToast('')} aria-label="Dismiss">
            <X size={15} />
          </button>
        </div>
      )}

      {updatePopup}

      {modal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <div
            className={
              'modal ' +
              (['receipt', 'party', 'ledger', 'viewProduct'].includes(modal.type) ? 'wide' : '')
            }
            role="dialog"
            aria-modal="true"
            aria-label={modal.type}
          >
            <div className="modal-header">
              <div>
                <span className="eyebrow">IZZAH WORKSPACE</span>
                <h2>
                  {
                    (
                      {
                        product: 'Add a product',
                        editProduct: 'Edit product',
                        viewProduct: modal.product?.name || 'Product details',
                        client: 'Add a client',
                        supplier: 'Add a supplier',
                        purchase: 'New purchase order',
                        payment: 'Record payment',
                        user: 'Add user account',
                        adjust: 'Adjust stock',
                        receipt: 'Sales invoice',
                        party: modal.party?.name,
                        receive: 'Receive goods',
                        reset: 'Clear local workspace?',
                        account: 'Your account',
                        install: 'Install Izzah',
                        ledger: 'Stock movement ledger',
                      } as Row
                    )[modal.type]
                  }
                </h2>
              </div>
              <button className="icon-btn" aria-label="Close dialog" onClick={() => setModal(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              {modal.type === 'viewProduct' &&
                (() => {
                  const p = products.find((x) => x.id === modal.product?.id) || modal.product;
                  if (!p) return null;
                  const margin =
                    p.price > 0 ? (((p.price - p.cost) / p.price) * 100).toFixed(1) : '0.0';
                  const pMovements = data.movements.filter((m: Row) => m.product === p.name);
                  return (
                    <>
                      <div className="product-detail-hero">
                        <ProductArt kind={p.art} image={p.image} name={p.name} />
                        <div>
                          <div className="product-detail-tags">
                            <span className="channel">{p.category}</span>
                            <Badge
                              value={
                                p.stock === 0
                                  ? 'Out of stock'
                                  : p.stock <= p.reorder
                                    ? 'Low stock'
                                    : 'In stock'
                              }
                            />
                          </div>
                          <h3>{p.name}</h3>
                          <p>
                            SKU: <b>{p.sku}</b> · Unit: <b>{p.unit || 'pcs'}</b>
                          </p>
                          <div className="product-detail-grid">
                            <div className="product-detail-stat">
                              <span>In stock</span>
                              <b>
                                {p.stock} {p.unit || 'pcs'}
                              </b>
                            </div>
                            <div className="product-detail-stat">
                              <span>Reorder level</span>
                              <b>
                                {p.reorder} {p.unit || 'pcs'}
                              </b>
                            </div>
                            <div className="product-detail-stat">
                              <span>Purchase cost</span>
                              <b>{money(p.cost)}</b>
                            </div>
                            <div className="product-detail-stat">
                              <span>Retail price</span>
                              <b>{money(p.price)}</b>
                            </div>
                            <div className="product-detail-stat">
                              <span>Wholesale price</span>
                              <b>{money(p.wholesale)}</b>
                            </div>
                            <div className="product-detail-stat">
                              <span>Stock value ({margin}% margin)</span>
                              <b>{money(p.stock * p.cost)}</b>
                            </div>
                          </div>
                        </div>
                      </div>

                      {pMovements.length > 0 && (
                        <div style={{ marginTop: 18 }}>
                          <h3 style={{ marginBottom: 10 }}>Recent stock activity</h3>
                          <div className="table-wrap">
                            <table>
                              <thead>
                                <tr>
                                  <th>Type</th>
                                  <th>Quantity</th>
                                  <th>Reference</th>
                                  <th>Date</th>
                                </tr>
                              </thead>
                              <tbody>
                                {pMovements.slice(0, 5).map((m: Row) => (
                                  <tr key={m.id}>
                                    <td>{m.type}</td>
                                    <td className={m.qty > 0 ? 'positive' : 'red-text'}>
                                      {m.qty > 0 ? '+' : ''}
                                      {m.qty}
                                    </td>
                                    <td className="muted">{m.reference || '—'}</td>
                                    <td>{dateLabel(m.date)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {error && (
                        <div className="form-error" role="alert">
                          {error}
                        </div>
                      )}

                      <div className="form-actions" style={{ justifyContent: 'space-between' }}>
                        {confirmDeleteId === p.id ? (
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <button
                              type="button"
                              className="btn danger-btn small"
                              disabled={busy}
                              onClick={() => handleDeleteProduct(p.id)}
                            >
                              {busy ? 'Deleting...' : 'Confirm delete'}
                            </button>
                            <button
                              type="button"
                              className="btn small"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="btn small"
                            disabled={!canEdit}
                            onClick={() => setConfirmDeleteId(p.id)}
                          >
                            <Trash2 size={15} /> Delete
                          </button>
                        )}
                        <div style={{ display: 'flex', gap: 10 }}>
                          <button
                            type="button"
                            className="btn"
                            disabled={!canEdit}
                            onClick={() => open('adjust', { product: p })}
                          >
                            <SlidersHorizontal size={15} /> Adjust stock
                          </button>
                          <button
                            type="button"
                            className="btn primary"
                            disabled={!canEdit}
                            onClick={() => open('editProduct', { product: p })}
                          >
                            <Pencil size={15} /> Edit product
                          </button>
                        </div>
                      </div>
                    </>
                  );
                })()}

              {[
                'product',
                'editProduct',
                'client',
                'supplier',
                'purchase',
                'payment',
                'user',
                'adjust',
              ].includes(modal.type) && (
                  <form onSubmit={saveForm}>
                    {(modal.type === 'product' || modal.type === 'editProduct') && (
                      <>
                        <div className="image-upload-field">
                          <div className="image-preview-box">
                            {imageDraft ? (
                              <img src={imageDraft} alt="Preview" />
                            ) : (
                              <Package size={28} />
                            )}
                          </div>
                          <div style={{ flex: 1 }}>
                            <label style={{ margin: 0 }}>
                              Product image
                              <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                                <label className="btn small upload-btn" style={{ margin: 0 }}>
                                  <Upload size={14} />
                                  {imageUploading ? 'Compressing & uploading...' : 'Upload image'}
                                  <input
                                    type="file"
                                    accept="image/*"
                                    hidden
                                    onChange={handleImagePick}
                                  />
                                </label>
                                {imageDraft && (
                                  <button
                                    type="button"
                                    className="btn small"
                                    onClick={() => setImageDraft('')}
                                  >
                                    Remove
                                  </button>
                                )}
                              </div>
                            </label>
                            <input
                              name="image"
                              placeholder="Or paste image URL (https://...)"
                              value={imageDraft.startsWith('data:') ? '' : imageDraft}
                              onChange={(e) => setImageDraft(e.target.value)}
                              style={{ marginTop: 8, width: '100%' }}
                            />
                          </div>
                        </div>

                        <label>
                          Product name
                          <input
                            name="name"
                            required
                            defaultValue={modal.product?.name || ''}
                            placeholder="e.g. Airtight Container · 1L"
                          />
                        </label>
                        <div className="form-row">
                          <label>
                            SKU
                            <input
                              name="sku"
                              required
                              defaultValue={modal.product?.sku || ''}
                              placeholder="IZZ-0001"
                            />
                          </label>
                          <label>
                            Category
                            <SearchAddSelect
                              name="category"
                              options={categoryOptions}
                              value={productCategoryDraft}
                              onChange={setProductCategoryDraft}
                              onAddOption={(val) =>
                                setCustomCategories((old) =>
                                  old.some((x) => x.toLowerCase() === val.toLowerCase())
                                    ? old
                                    : [...old, val]
                                )
                              }
                              placeholder="Search or add category..."
                            />
                          </label>
                        </div>
                        <div className="form-row">
                          <label>
                            Purchase cost (₹)
                            <input
                              name="cost"
                              type="number"
                              min="0"
                              step=".01"
                              defaultValue={modal.product?.cost ?? ''}
                              required
                            />
                          </label>
                          <label>
                            Retail price (₹)
                            <input
                              name="price"
                              type="number"
                              min="0"
                              step=".01"
                              defaultValue={modal.product?.price ?? ''}
                              required
                            />
                          </label>
                        </div>
                        <div className="form-row">
                          <label>
                            Wholesale price (₹)
                            <input
                              name="wholesale"
                              type="number"
                              min="0"
                              step=".01"
                              defaultValue={modal.product?.wholesale ?? ''}
                              required
                            />
                          </label>
                          {modal.type === 'product' ? (
                            <label>
                              Opening stock
                              <input
                                name="stock"
                                type="number"
                                min="0"
                                defaultValue="0"
                                required
                              />
                            </label>
                          ) : (
                            <label>
                              Unit
                              <SearchAddSelect
                                name="unit"
                                options={unitOptions}
                                value={productUnitDraft}
                                onChange={setProductUnitDraft}
                                onAddOption={(val) =>
                                  setCustomUnits((old) =>
                                    old.some((x) => x.toLowerCase() === val.toLowerCase())
                                      ? old
                                      : [...old, val]
                                  )
                                }
                                placeholder="Search or add unit..."
                              />
                            </label>
                          )}
                        </div>
                        <div className="form-row">
                          <label>
                            Reorder level
                            <input
                              name="reorder"
                              type="number"
                              min="0"
                              defaultValue={modal.product?.reorder ?? 10}
                              required
                            />
                          </label>
                          {modal.type === 'product' && (
                            <label>
                              Unit
                              <SearchAddSelect
                                name="unit"
                                options={unitOptions}
                                value={productUnitDraft}
                                onChange={setProductUnitDraft}
                                onAddOption={(val) =>
                                  setCustomUnits((old) =>
                                    old.some((x) => x.toLowerCase() === val.toLowerCase())
                                      ? old
                                      : [...old, val]
                                  )
                                }
                                placeholder="Search or add unit..."
                              />
                            </label>
                          )}
                        </div>
                      </>
                    )}

                    {(modal.type === 'client' || modal.type === 'supplier') && (
                      <>
                        <label>
                          {modal.type === 'client' ? 'Client / business name' : 'Supplier name'}
                          <input name="name" required />
                        </label>
                        <div className="form-row">
                          <label>
                            Contact person
                            <input name="contact" />
                          </label>
                          <label>
                            Mobile
                            <input name="phone" type="tel" pattern="[+0-9 ()-]{7,20}" required />
                          </label>
                        </div>
                        <label>
                          Email
                          <input name="email" type="email" />
                        </label>
                        <div className="form-row">
                          <label>
                            City
                            <input name="city" required />
                          </label>
                          <label>
                            GSTIN (optional)
                            <input
                              name="gstin"
                              pattern="[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]"
                            />
                          </label>
                        </div>
                        <label>
                          Address
                          <textarea name="address" />
                        </label>
                        {modal.type === 'client' && (
                          <div className="form-row">
                            <label>
                              Client type
                              <select name="type">
                                <option>Wholesale</option>
                                <option>Retail</option>
                                <option>Both</option>
                              </select>
                            </label>
                            <label>
                              Credit limit (₹)
                              <input name="limit" type="number" min="0" defaultValue="0" />
                            </label>
                          </div>
                        )}
                      </>
                    )}

                    {modal.type === 'purchase' && (
                      <>
                        <label>
                          Supplier
                          <select name="supplier" required>
                            {data.suppliers.map((s: Row) => (
                              <option key={s.id}>{s.name}</option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Product
                          <select name="product" required>
                            {products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                        </label>
                        <div className="form-row">
                          <label>
                            Quantity
                            <input name="qty" type="number" min="1" required />
                          </label>
                          <label>
                            Unit purchase cost (₹)
                            <input name="cost" type="number" min="0" step=".01" required />
                          </label>
                        </div>
                        <p className="form-help">
                          This creates an order. Stock updates when you receive the goods.
                        </p>
                      </>
                    )}

                    {modal.type === 'payment' && (
                      <>
                        <div className="payment-balance">
                          <span>{modal.client.name}</span>
                          <b>{money(modal.client.balance)} outstanding</b>
                        </div>
                        <label>
                          Amount received (₹)
                          <input
                            name="amount"
                            type="number"
                            min=".01"
                            step=".01"
                            max={modal.client.balance}
                            required
                          />
                        </label>
                        <p className="form-help">
                          Payments are allocated to the oldest unpaid invoices first.
                        </p>
                      </>
                    )}

                    {modal.type === 'user' && (
                      <>
                        <label>
                          Full name
                          <input name="name" required placeholder="e.g. Aisha Khan" />
                        </label>
                        <label>
                          Email
                          <input
                            name="email"
                            type="email"
                            required
                            placeholder="staff@izzahagencies.com"
                          />
                        </label>
                        <label>
                          Password
                          <div className="password-wrap">
                            <input
                              name="password"
                              type={showUserPass ? 'text' : 'password'}
                              minLength={6}
                              required
                              placeholder="Minimum 6 characters"
                            />
                            <button
                              type="button"
                              className="icon-btn"
                              aria-label="Toggle password visibility"
                              onClick={() => setShowUserPass(!showUserPass)}
                            >
                              {showUserPass ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </label>
                        <label>
                          Role
                          <select name="role" defaultValue="Cashier">
                            {rolesList.map((r) => (
                              <option key={r}>{r}</option>
                            ))}
                          </select>
                        </label>
                        <p className="form-help">
                          {sbConfigured
                            ? 'Creates a new team account with their workspace role and sign-in credentials.'
                            : 'Saves locally until cloud database is configured.'}
                        </p>
                      </>
                    )}

                    {modal.type === 'adjust' && (
                      <>
                        <p className="form-help">
                          {modal.product.name} · Current stock: {modal.product.stock}{' '}
                          {modal.product.unit || 'pcs'}
                        </p>
                        <label>
                          Counted stock
                          <input
                            name="qty"
                            type="number"
                            min="0"
                            defaultValue={modal.product.stock}
                            required
                          />
                        </label>
                        <label>
                          Reason
                          <textarea name="reason" required placeholder="e.g. Physical stock count" />
                        </label>
                      </>
                    )}

                    {error && (
                      <div className="form-error" role="alert">
                        {error}
                      </div>
                    )}

                    <div className="form-actions">
                      <button type="button" className="btn" onClick={() => setModal(null)}>
                        Cancel
                      </button>
                      <button className="btn primary" disabled={busy || imageUploading}>
                        {busy
                          ? 'Saving...'
                          : modal.type === 'payment'
                            ? 'Record payment'
                            : modal.type === 'purchase'
                              ? 'Create order'
                              : modal.type === 'user'
                                ? 'Create user'
                                : modal.type === 'editProduct'
                                  ? 'Save changes'
                                  : 'Save ' + modal.type}
                      </button>
                    </div>
                  </form>
                )}

              {modal.type === 'receive' && (
                <>
                  <p>
                    Receive <b>{modal.purchase.number}</b> from {modal.purchase.supplier}?
                  </p>
                  <div className="receive-lines">
                    {modal.purchase.items.map((i: Row) => (
                      <div key={i.id}>
                        <span>{products.find((p) => p.id === i.id)?.name || 'Product'}</span>
                        <b>+{i.qty} units</b>
                      </div>
                    ))}
                  </div>
                  <p className="form-help">
                    Stock will increase and a receipt movement will be added to the ledger.
                  </p>
                  <div className="form-actions">
                    <button className="btn" onClick={() => setModal(null)}>
                      Cancel
                    </button>
                    <button
                      className="btn primary"
                      disabled={busy}
                      onClick={async () => {
                        if (!online) return notify('Connect before receiving.');
                        try {
                          setBusy(true);
                          const next = receivePurchase(data, modal.purchase.id);
                          if (sbConfigured) {
                            const itemIds = new Set(modal.purchase.items.map((i: Row) => i.id));
                            const updatedProducts = next.products.filter((p: Row) =>
                              itemIds.has(p.id)
                            );
                            const newMovements = next.movements.slice(
                              0,
                              modal.purchase.items.length
                            );
                            await dbSyncPurchaseReceipt(
                              modal.purchase.id,
                              updatedProducts,
                              newMovements
                            );
                          }
                          commit(next, 'Goods received. Inventory updated.');
                        } catch (err: any) {
                          notify(err?.message || 'Could not receive purchase.');
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      {busy ? 'Receiving...' : 'Confirm receipt'}
                    </button>
                  </div>
                </>
              )}

              {modal.type === 'receipt' && (
                <>
                  <div className="receipt-content">
                    <div className="invoice-brand">
                      <b>{data.settings.name}</b>
                      <span>{data.settings.address}</span>
                      {data.settings.phone && <span>{data.settings.phone}</span>}
                      <small>SALES INVOICE</small>
                    </div>
                    <div className="invoice-meta">
                      <div>
                        <span>Bill to</span>
                        <b>{modal.sale.client}</b>
                      </div>
                      <div>
                        <b>{modal.sale.number}</b>
                        <span>
                          {dateLabel(modal.sale.date)} · {modal.sale.channel}
                        </span>
                      </div>
                    </div>
                    <table>
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Qty</th>
                          <th>Rate</th>
                          <th>Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {modal.sale.items.map((i: Row) => (
                          <tr key={i.id}>
                            <td>{i.name}</td>
                            <td>{i.qty}</td>
                            <td>{money(i.price)}</td>
                            <td>{money(i.qty * i.price)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="invoice-total">
                      <div>
                        <span>Discount</span>
                        <b>{money(modal.sale.discount || 0)}</b>
                      </div>
                      <div>
                        <span>Total</span>
                        <b>{money(modal.sale.total)}</b>
                      </div>
                      <div>
                        <span>Paid</span>
                        <b>{money(modal.sale.paid)}</b>
                      </div>
                      <div>
                        <span>Balance due</span>
                        <b>{money(modal.sale.total - modal.sale.paid)}</b>
                      </div>
                    </div>
                    <p className="invoice-thanks">Thank you for your business.</p>
                  </div>
                  {error && (
                    <div className="form-error no-print" role="alert">
                      {error}
                    </div>
                  )}
                  <div className="form-actions no-print" style={{ justifyContent: 'space-between' }}>
                    {canEdit ? (
                      confirmDeleteId === modal.sale.id ? (
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <button
                            type="button"
                            className="btn danger-btn small"
                            disabled={busy}
                            onClick={async () => {
                              try {
                                setBusy(true);
                                setError('');
                                const due = round(modal.sale.total - modal.sale.paid);
                                const targetClient = modal.sale.clientId
                                  ? clients.find((c) => c.id === modal.sale.clientId)
                                  : null;
                                const updatedClient: Row | null =
                                  targetClient && due > 0
                                    ? {
                                        ...targetClient,
                                        balance: Math.max(0, round(targetClient.balance - due)),
                                      }
                                    : null;
                                if (sbConfigured) await dbDeleteSale(modal.sale, updatedClient);
                                commit(
                                  {
                                    ...data,
                                    sales: allSales.filter((s) => s.id !== modal.sale.id),
                                    clients: updatedClient
                                      ? clients.map((c) =>
                                          c.id === updatedClient.id ? updatedClient : c
                                        )
                                      : clients,
                                  },
                                  'Invoice deleted.'
                                );
                              } catch (err: any) {
                                setError(err?.message || 'Could not delete invoice.');
                              } finally {
                                setBusy(false);
                              }
                            }}
                          >
                            {busy ? 'Deleting...' : 'Confirm delete'}
                          </button>
                          <button
                            type="button"
                            className="btn small"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn small"
                          onClick={() => setConfirmDeleteId(modal.sale.id)}
                        >
                          <Trash2 size={15} /> Delete
                        </button>
                      )
                    ) : (
                      <span />
                    )}
                    <div style={{ display: 'flex', gap: 10 }}>
                      <button className="btn" onClick={() => setModal(null)}>
                        Close
                      </button>
                      <button className="btn primary" onClick={() => window.print()}>
                        <Printer size={17} />
                        Print invoice
                      </button>
                    </div>
                  </div>
                </>
              )}

              {modal.type === 'party' && (
                <>
                  <div className="party-summary">
                    <div>
                      <span>Contact</span>
                      <b>{modal.party.contact || modal.party.name}</b>
                      <small>
                        {modal.party.phone} · {modal.party.city}
                      </small>
                    </div>
                    <div>
                      <span>Outstanding</span>
                      <b>{money(modal.party.balance)}</b>
                      {modal.isClient && (
                        <small>Credit limit: {money(modal.party.limit)}</small>
                      )}
                    </div>
                  </div>
                  {modal.isClient && (
                    <>
                      <div className="card-heading">
                        <h3>Invoices</h3>
                        {modal.party.balance > 0 && (
                          <button
                            disabled={!canEdit}
                            className="btn primary small"
                            onClick={() => open('payment', { client: modal.party })}
                          >
                            Record payment
                          </button>
                        )}
                      </div>
                      {salesTable(allSales.filter((s) => s.clientId === modal.party.id))}
                    </>
                  )}
                  {!modal.isClient && (
                    <div className="receive-lines">
                      {data.purchases
                        .filter((p: Row) => p.supplier === modal.party.name)
                        .map((p: Row) => (
                          <div key={p.id}>
                            <b>{p.number}</b>
                            <span>{money(p.total)}</span>
                            <Badge value={p.status} />
                          </div>
                        ))}
                    </div>
                  )}
                </>
              )}

              {modal.type === 'ledger' && (
                <>
                  <p className="form-help">
                    Recorded stock receipts, sales deductions, and physical count adjustments.
                  </p>
                  {data.movements.length ? (
                    <div className="table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Product</th>
                            <th>Type</th>
                            <th>Quantity</th>
                            <th>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.movements.map((m: Row) => (
                            <tr key={m.id}>
                              <td>{m.product}</td>
                              <td>{m.type}</td>
                              <td className={m.qty > 0 ? 'positive' : 'red-text'}>
                                {m.qty > 0 ? '+' : ''}
                                {m.qty}
                              </td>
                              <td>{dateLabel(m.date)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    empty
                  )}
                </>
              )}

              {modal.type === 'account' && (
                <>
                  <div className="account-info">
                    <span className="avatar">{initials}</span>
                    <div>
                      <h3>{activeUserName}</h3>
                      <p>
                        {role} · {data.settings.name}
                      </p>
                      {activeUserEmail && <p>{activeUserEmail}</p>}
                    </div>
                  </div>
                  <p className="form-help">
                    {sbConfigured
                      ? 'Signed in to your business workspace.'
                      : 'Working in local workspace mode.'}
                  </p>
                  {sbConfigured ? (
                    <button
                      className="btn full"
                      onClick={async () => {
                        setModal(null);
                        await signOutSupabase();
                        setSessionUser(null);
                        setCart([]);
                      }}
                    >
                      <LogOut size={17} />
                      Sign out
                    </button>
                  ) : (
                    <button
                      className="btn primary full"
                      onClick={() => {
                        setModal(null);
                        go('Settings');
                      }}
                    >
                      <Database size={17} />
                      Configure Database
                    </button>
                  )}
                </>
              )}

              {modal.type === 'install' && (
                <>
                  <p>Install Izzah for an app-like experience.</p>
                  <ul className="install-list">
                    <li>
                      <b>Android / Chrome:</b> Open the browser menu and choose “Install app” or
                      “Add to Home screen”.
                    </li>
                    <li>
                      <b>iPhone / Safari:</b> Tap Share, then “Add to Home Screen”.
                    </li>
                    <li>
                      <b>Desktop:</b> Use the install icon in your browser’s address bar when
                      available.
                    </li>
                  </ul>
                  <p className="form-help">
                    Installation availability depends on your browser and hosting access.
                  </p>
                </>
              )}

              {modal.type === 'reset' && (
                <>
                  <p>
                    This permanently clears all products, sales, purchases, clients, suppliers,
                    payments, and stock movements from your database. User accounts and business
                    profile are kept. Download a JSON backup from Settings first if needed.
                  </p>
                  {error && (
                    <div className="form-error" role="alert">
                      {error}
                    </div>
                  )}
                  <div className="form-actions">
                    <button className="btn" disabled={busy} onClick={() => setModal(null)}>
                      Keep my data
                    </button>
                    <button
                      className="btn danger-btn"
                      disabled={busy}
                      onClick={async () => {
                        try {
                          setBusy(true);
                          setError('');
                          if (sbConfigured) await dbClearBusinessData();
                          const clean = {
                            ...emptyWorkspace(),
                            users: data.users,
                            settings: data.settings,
                          };
                          setCart([]);
                          commit(clean, 'All test and business records cleared.');
                        } catch (err: any) {
                          setError(err?.message || 'Could not clear database records.');
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      {busy ? 'Clearing...' : 'Clear all data'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const AUTH_MIGRATION_KEY = 'izzah-auth-migration';
const AUTH_MIGRATION_VER = 'v3';

function clearLegacySessionsAndCaches() {
  try {
    localStorage.removeItem('izzah-demo-v1');
    if (localStorage.getItem(AUTH_MIGRATION_KEY) !== AUTH_MIGRATION_VER) {
      const legacyKeys = [
        'izzah-demo-v1',
        'izzah-workspace-v1',
        'izzah-local-user',
        'izzah-session',
        'izzah-dismissed-update',
        'izzah-supabase-config',
      ];
      legacyKeys.forEach((k) => localStorage.removeItem(k));
      Object.keys(localStorage)
        .filter((k) => k.startsWith('sb-'))
        .forEach((k) => localStorage.removeItem(k));
      Object.keys(sessionStorage)
        .filter((k) => k.startsWith('sb-') || k === 'izzah-session')
        .forEach((k) => sessionStorage.removeItem(k));
      localStorage.setItem(AUTH_MIGRATION_KEY, AUTH_MIGRATION_VER);

      if ('caches' in window) {
        caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))).catch(() => { });
      }
    }
  } catch {
    // ignore storage access issues
  }
}

clearLegacySessionsAndCaches();

createRoot(document.getElementById('root')!).render(<App />);
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => reg.update().catch(() => { }))
      .catch(() => { });
  });
}
