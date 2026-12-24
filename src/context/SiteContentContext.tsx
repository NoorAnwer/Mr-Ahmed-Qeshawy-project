import React, {
  Component,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  checkIsAdminUser,
  db,
  handleFirestoreError,
  signInWithEmailPassword,
  signInWithGooglePopup,
  signOutAdmin,
} from '../lib/firebase';
import {
  DEFAULT_SITE_CONTENT,
  SITE_SECTION_IDS,
  type SiteContent,
  type SiteSectionId,
  mergeSiteSection,
} from '../lib/siteContent';
import { applyWebsitePaletteToDocument } from '../lib/siteThemePalette';
import { applySiteTypographyToDocument } from '../lib/siteStudio';

interface SiteContentContextValue {
  content: SiteContent;
  loadingContent: boolean;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  sectionUpdatedAt: Partial<Record<SiteSectionId, string>>;
  signInAdmin: () => Promise<boolean>;
  signInAdminWithEmail: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  applySectionLocal: <K extends SiteSectionId>(
    sectionId: K,
    payload: SiteContent[K]
  ) => void;
  saveSection: <K extends SiteSectionId>(
    sectionId: K,
    payload: SiteContent[K]
  ) => Promise<void>;
  resetSection: (sectionId: SiteSectionId) => Promise<void>;
  refreshContent: () => Promise<void>;
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

const LOCAL_CACHE_KEY = 'qeshawy_cms_cache_v1';

function loadCachedContent(): SiteContent {
  if (typeof window === 'undefined') return DEFAULT_SITE_CONTENT;
  try {
    const raw = window.localStorage.getItem(LOCAL_CACHE_KEY);
    if (!raw) return DEFAULT_SITE_CONTENT;
    const parsed = JSON.parse(raw) as Partial<SiteContent>;
    let merged = DEFAULT_SITE_CONTENT;
    for (const id of SITE_SECTION_IDS) {
      if (parsed[id]) {
        merged = mergeSiteSection(merged, id, parsed[id]);
      }
    }
    return merged;
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(() => loadCachedContent());
  const [loadingContent, setLoadingContent] = useState(true);
  const [sectionUpdatedAt, setSectionUpdatedAt] = useState<
    Partial<Record<SiteSectionId, string>>
  >({});
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const refreshContent = useCallback(async () => {
    try {
      const snaps = await Promise.all(
        SITE_SECTION_IDS.map((id) => getDoc(doc(db, 'siteSections', id)))
      );
      let merged = loadCachedContent();
      const stamps: Partial<Record<SiteSectionId, string>> = {};

      snaps.forEach((snap, idx) => {
        const id = SITE_SECTION_IDS[idx];
        if (snap.exists()) {
          const data = snap.data();
          if (data?.payload) {
            merged = mergeSiteSection(merged, id, data.payload);
          }
          if (data?.updatedAt && typeof data.updatedAt.toDate === 'function') {
            stamps[id] = data.updatedAt.toDate().toISOString();
          }
        }
      });

      setContent(merged);
      setSectionUpdatedAt(stamps);
      try {
        window.localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(merged));
      } catch {
        // Ignore storage quota issues
      }
    } catch (error) {
      console.warn('CMS Firestore load fallback to defaults:', error);
    } finally {
      setLoadingContent(false);
    }
  }, []);

  useEffect(() => {
    void refreshContent();
  }, [refreshContent]);

  useEffect(() => {
    applyWebsitePaletteToDocument(content.general.sitePalette);
  }, [content.general.sitePalette]);

  useEffect(() => {
    applySiteTypographyToDocument(content.general.typography);
  }, [content.general.typography]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      const adminOk = await checkIsAdminUser(nextUser);
      setIsAdmin(adminOk);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const applySectionLocal = useCallback(
    <K extends SiteSectionId>(sectionId: K, payload: SiteContent[K]) => {
      setContent((prev) => {
        const next = mergeSiteSection(prev, sectionId, payload);
        try {
          window.localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota issues
        }
        return next;
      });
      setSectionUpdatedAt((prev) => ({
        ...prev,
        [sectionId]: new Date().toISOString(),
      }));
    },
    []
  );

  const signInAdmin = useCallback(async () => {
    const signedIn = await signInWithGooglePopup();
    const adminOk = await checkIsAdminUser(signedIn);
    setUser(signedIn);
    setIsAdmin(adminOk);
    return adminOk;
  }, []);

  const signInAdminWithEmail = useCallback(
    async (email: string, password: string) => {
      const signedIn = await signInWithEmailPassword(email, password);
      const adminOk = await checkIsAdminUser(signedIn);
      setUser(signedIn);
      setIsAdmin(adminOk);
      return adminOk;
    },
    []
  );

  const signOut = useCallback(async () => {
    await signOutAdmin();
    setUser(null);
    setIsAdmin(false);
  }, []);

  const saveSection = useCallback(
    async <K extends SiteSectionId>(sectionId: K, payload: SiteContent[K]) => {
      const currentUser = auth.currentUser;
      if (!currentUser || !isAdmin) {
        throw new Error('يجب تسجيل الدخول بحساب مدير النظام المعتمد لحفظ التعديلات.');
      }

      const docPath = `siteSections/${sectionId}`;
      try {
        await setDoc(doc(db, 'siteSections', sectionId), {
          sectionId,
          payload,
          updatedAt: serverTimestamp(),
          updatedBy: currentUser.uid,
          updatedByEmail: currentUser.email || 'admin@qeshawy.com',
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, docPath);
      }

      setContent((prev) => {
        const next = mergeSiteSection(prev, sectionId, payload);
        try {
          window.localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota issues
        }
        return next;
      });
      setSectionUpdatedAt((prev) => ({
        ...prev,
        [sectionId]: new Date().toISOString(),
      }));
    },
    [isAdmin]
  );

  const resetSection = useCallback(
    async (sectionId: SiteSectionId) => {
      const currentUser = auth.currentUser;
      if (!currentUser || !isAdmin) {
        throw new Error('يجب تسجيل الدخول بحساب مدير النظام المعتمد لإعادة الضبط.');
      }

      const docPath = `siteSections/${sectionId}`;
      try {
        await deleteDoc(doc(db, 'siteSections', sectionId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, docPath);
      }

      setContent((prev) => {
        const next: SiteContent = {
          ...prev,
          [sectionId]: DEFAULT_SITE_CONTENT[sectionId],
        };
        try {
          window.localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota issues
        }
        return next;
      });
    },
    [isAdmin]
  );

  return (
    <SiteContentContext.Provider
      value={{
        content,
        loadingContent,
        user,
        authReady,
        isAdmin,
        sectionUpdatedAt,
        signInAdmin,
        signInAdminWithEmail,
        signOut,
        applySectionLocal,
        saveSection,
        resetSection,
        refreshContent,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent(): SiteContentContextValue {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    throw new Error('useSiteContent must be used inside SiteContentProvider');
  }
  return ctx;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class AppErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Unexpected error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('AppErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6 text-[#0F172A]"
        >
          <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <h1 className="text-xl font-bold">حدث خطأ غير متوقع</h1>
            <p className="mt-2 text-sm text-[#475569]">
              يرجى إعادة تحميل الصفحة أو العودة للرئيسية.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-full bg-[#0F172A] px-6 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
