import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import defaultCmsData from '../data/cms-default.json';
import type { CmsStore } from '../types/cms';

interface CmsContextValue {
  cms: CmsStore;
  loading: boolean;
  saving: boolean;
  lastSavedAt: string | null;
  error: string | null;
  updateCms: (updater: (prev: CmsStore) => CmsStore) => void;
  saveCms: (nextState?: CmsStore) => Promise<boolean>;
  uploadAsset: (slotId: string, file: File) => Promise<string | null>;
  resetCms: () => Promise<boolean>;
  importCmsJson: (jsonText: string) => Promise<boolean>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

const LOCAL_FALLBACK_KEY = 'sunday-brew-cms-backup-v1';

export const CmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cms, setCms] = useState<CmsStore>(defaultCmsData as CmsStore);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch('/api/cms');
        if (res.ok) {
          const data = (await res.json()) as CmsStore;
          if (active) {
            setCms(data);
            setLoading(false);
          }
          return;
        }
      } catch {
        // Static build fallback: check localStorage override if present
      }

      try {
        const saved = localStorage.getItem(LOCAL_FALLBACK_KEY);
        if (saved && active) {
          setCms(JSON.parse(saved) as CmsStore);
        }
      } catch {
        // Ignore malformed localStorage
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, []);

  const updateCms = useCallback((updater: (prev: CmsStore) => CmsStore) => {
    setCms((prev) => updater(prev));
    setError(null);
  }, []);

  const saveCms = useCallback(
    async (nextState?: CmsStore): Promise<boolean> => {
      const payload = nextState ?? cms;
      setSaving(true);
      setError(null);
      try {
        const res = await fetch('/api/cms/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          throw new Error('Could not persist CMS store to local disk');
        }
        try {
          localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(payload));
        } catch {
          // Ignore quota error in browser fallback
        }
        setLastSavedAt(new Date().toLocaleTimeString());
        return true;
      } catch (err) {
        try {
          localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(payload));
          setLastSavedAt(new Date().toLocaleTimeString());
          return true;
        } catch {
          setError(err instanceof Error ? err.message : 'Save failed');
          return false;
        }
      } finally {
        setSaving(false);
      }
    },
    [cms],
  );

  const fileToDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });

  const uploadAsset = useCallback(async (slotId: string, file: File): Promise<string | null> => {
    setError(null);
    try {
      const dataUrl = await fileToDataUrl(file);
      const res = await fetch('/api/cms/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slotId, filename: file.name, dataUrl }),
      });
      if (res.ok) {
        const json = (await res.json()) as { url: string };
        return json.url;
      }
      // Fallback to dataUrl if running in pure static preview without Vite middleware
      return dataUrl;
    } catch {
      try {
        return await fileToDataUrl(file);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Upload failed');
        return null;
      }
    }
  }, []);

  const resetCms = useCallback(async (): Promise<boolean> => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/cms/reset', { method: 'POST' });
      if (res.ok) {
        const fresh = (await res.json()) as CmsStore;
        setCms(fresh);
        localStorage.removeItem(LOCAL_FALLBACK_KEY);
        setLastSavedAt(new Date().toLocaleTimeString());
        return true;
      }
      setCms(defaultCmsData as CmsStore);
      localStorage.removeItem(LOCAL_FALLBACK_KEY);
      return true;
    } catch {
      setCms(defaultCmsData as CmsStore);
      localStorage.removeItem(LOCAL_FALLBACK_KEY);
      return true;
    } finally {
      setSaving(false);
    }
  }, []);

  const importCmsJson = useCallback(
    async (jsonText: string): Promise<boolean> => {
      try {
        const parsed = JSON.parse(jsonText) as CmsStore;
        if (!parsed.brand || !parsed.assets || !Array.isArray(parsed.menuItems)) {
          throw new Error('Invalid CMS JSON structure');
        }
        setCms(parsed);
        return await saveCms(parsed);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Invalid JSON');
        return false;
      }
    },
    [saveCms],
  );

  return (
    <CmsContext.Provider
      value={{
        cms,
        loading,
        saving,
        lastSavedAt,
        error,
        updateCms,
        saveCms,
        uploadAsset,
        resetCms,
        importCmsJson,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
};

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used inside CmsProvider');
  }
  return ctx;
}
