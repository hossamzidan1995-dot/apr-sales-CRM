'use client';

import { useState, useEffect, useCallback } from 'react';
import { SCRIPTS, OBJECTIONS } from '@/lib/data/config';
import { useAppStore } from '@/lib/store';

interface ScriptItem {
  title: string;
  content: string;
}

interface ScriptsMap {
  [category: string]: {
    [level: string]: ScriptItem[];
  };
}

interface ObjectionItem {
  objection: string;
  response: string;
  tip: string;
}

interface ObjectionsMap {
  [category: string]: {
    [level: string]: ObjectionItem[];
  };
}

interface SettingsData {
  scripts: ScriptsMap;
  objections: ObjectionsMap;
  waTemplate: string;
}

export function useSettings() {
  const { currentUser } = useAppStore();
  const [settings, setSettings] = useState<SettingsData>({
    scripts: SCRIPTS,
    objections: OBJECTIONS as ObjectionsMap,
    waTemplate: '',
  });
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (res.ok) {
        setSettings({
          scripts: data.scripts || SCRIPTS,
          objections: data.objections || OBJECTIONS,
          waTemplate: data.waTemplate || '',
        });
      }
    } catch {
      // Fall back to defaults from config
      setSettings({
        scripts: SCRIPTS,
        objections: OBJECTIONS as ObjectionsMap,
        waTemplate: '',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return {
    scripts: settings.scripts,
    objections: settings.objections,
    waTemplate: settings.waTemplate,
    loading,
    refresh: fetchSettings,
  };
}
