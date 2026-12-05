'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface JarvisContextType {
  isPasswordVerified: boolean;
  setPasswordVerified: (verified: boolean) => void;
  isLoadingKnowledgeEntries: boolean;
  isLoadingGeneratedPrompts: boolean;
  isLoadingTheme: boolean;
  isLoadingAIConfig: boolean;
  knowledgeEntries: Array<any>;
  totalEntries: number;
  currentPage: number;
  pageSize: number;
  setPage: (page: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  addKnowledgeEntry: (entry: any) => Promise<void>;
  updateKnowledgeEntry: (id: string, entry: any) => Promise<void>;
  deleteKnowledgeEntry: (id: string) => Promise<void>;
  generatedPrompts: Array<any>;
  addGeneratedPrompt: (prompt: any) => Promise<void>;
  clearHistory: () => Promise<void>;
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => Promise<void>;
  defaultProvider: 'openai' | 'gemini' | 'groq';
  setDefaultProvider: (provider: 'openai' | 'gemini' | 'groq') => Promise<void>;
  defaultModel: string;
  setDefaultModel: (model: string) => Promise<void>;
  verifyPassword: (password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshData: () => Promise<void>;
  refetchKnowledgeEntries: () => Promise<void>;
}

const JarvisContext = createContext<JarvisContextType | undefined>(undefined);

export function JarvisProvider({ children }: { children: ReactNode }) {
  const [isPasswordVerified, setPasswordVerified] = useState(false);
  const [isLoadingKnowledgeEntries, setIsLoadingKnowledgeEntries] = useState(false);
  const [isLoadingGeneratedPrompts, setIsLoadingGeneratedPrompts] = useState(false);
  const [isLoadingTheme, setIsLoadingTheme] = useState(false);
  const [knowledgeEntries, setKnowledgeEntries] = useState<Array<any>>([]);
  const [totalEntries, setTotalEntries] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5; // fixed page size
  const [generatedPrompts, setGeneratedPrompts] = useState<Array<any>>([]);
  const [theme, setThemeState] = useState<'light' | 'dark' | 'system'>('system');
  const [defaultProvider, setDefaultProviderState] = useState<'openai' | 'gemini' | 'groq'>('openai');
  const [defaultModel, setDefaultModelState] = useState<string>('gpt-3.5-turbo');
  const [isLoadingAIConfig, setIsLoadingAIConfig] = useState(false);

  const loadData = async () => {
    // Load each dataset independently with individual loading states
    
    // Load knowledge entries
    setIsLoadingKnowledgeEntries(true);
    try {
      const success = await loadKnowledgeEntries();
      setIsLoadingKnowledgeEntries(!success);
    } catch (error) {
      console.error('Failed to load knowledge entries:', error);
      setIsLoadingKnowledgeEntries(true); // Keep loading state true on error so UI can show error
    }
    
    // Load generated prompts
    setIsLoadingGeneratedPrompts(true);
    try {
      const success = await loadGeneratedPrompts();
      setIsLoadingGeneratedPrompts(!success);
    } catch (error) {
      console.error('Failed to load generated prompts:', error);
      setIsLoadingGeneratedPrompts(true); // Keep loading state true on error
    }
    
    // Load theme
    setIsLoadingTheme(true);
    try {
      const success = await loadTheme();
      setIsLoadingTheme(!success);
    } catch (error) {
      console.error('Failed to load theme:', error);
      setIsLoadingTheme(true); // Keep loading state true on error
    }

    // Load AI config (provider + model)
    setIsLoadingAIConfig(true);
    try {
      const success = await loadAIConfig();
      setIsLoadingAIConfig(!success);
    } catch (error) {
      console.error('Failed to load AI config:', error);
      setIsLoadingAIConfig(true);
    }
  };

  useEffect(() => {
    loadData();
    fetch('/api/auth/verify')
      .then((response) => response.ok ? response.json() : { verified: false })
      .then((session) => setPasswordVerified(session.verified === true))
      .catch(() => setPasswordVerified(false));
  }, []);

  // Refetch knowledge entries when password verification status changes
  useEffect(() => {
    loadKnowledgeEntries();
  }, [isPasswordVerified]);

  const loadKnowledgeEntries = async () => {
    return await fetchKnowledgeEntries(currentPage, pageSize);
  };

  // Function to refetch only the knowledge entries
  const refetchKnowledgeEntries = async () => {
    await loadKnowledgeEntries();
  };

  const fetchKnowledgeEntries = async (page: number, limit: number): Promise<boolean> => {
    try {
      // We always request pageSize=5, ignore limit param from API (API will enforce 5)
      const response = await fetch(`/api/knowledge-entries?page=${page}&limit=${pageSize}`);
      if (!response.ok) return false;

      const data = await response.json();
      // Expecting { entries: any[], total: number, page: number, limit: number }
      if (data && Array.isArray(data.entries)) {
        setKnowledgeEntries(data.entries);
        setTotalEntries(data.total ?? 0);
        setCurrentPage(data.page ?? page);
        // pageSize is constant, no need to set
        return true;
      } else {
        // fallback if old format
        setKnowledgeEntries(Array.isArray(data) ? data : []);
        setTotalEntries(Array.isArray(data) ? data.length : 0);
        setCurrentPage(page);
        return true;
      }
    } catch {
      return false;
    }
  };

  const loadGeneratedPrompts = async () => {
    try {
      const response = await fetch('/api/generated-prompts');
      if (!response.ok) return false;

      const data = await response.json();
      setGeneratedPrompts(Array.isArray(data) ? data.map((prompt) => ({
        id: prompt.id,
        query: prompt.user_query,
        targetTool: prompt.target_tool,
        modelUsed: prompt.model_used,
        modelTier: prompt.model_tier,
        isPaid: prompt.model_tier === 'paid',
        retrievedChunkIds: prompt.retrieved_chunk_ids || [],
        generatedOutput: prompt.generated_output,
        createdAt: prompt.created_at,
      })) : []);
      return true;
    } catch {
      return false;
    }
  };

  const loadTheme = async () => {
    try {
      const response = await fetch('/api/settings');
      if (!response.ok) return false;

      const data = await response.json();
      setThemeState(data?.theme || 'system');
      return true;
    } catch {
      return false;
    }
  };

  const loadAIConfig = async () => {
    try {
      const response = await fetch('/api/settings');
      if (!response.ok) return false;

      const data = await response.json();
      setDefaultProviderState(data?.default_provider || 'openai');
      setDefaultModelState(data?.default_model || 'gpt-3.5-turbo');
      return true;
    } catch {
      return false;
    }
  };

  const refreshData = async () => {
    await loadData();
  };

  const verifyPassword = async (password: string) => {
    try {
      const response = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) return false;

      const result = await response.json();
      const verified = result?.success === true;
      setPasswordVerified(verified);
      return verified;
    } catch {
      return false;
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/verify', { method: 'DELETE' });
    } finally {
      setPasswordVerified(false);
    }
  };

  const addKnowledgeEntry = async (entry: any) => {
    const response = await fetch('/api/knowledge-entries', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(entry),
    });
    if (response.ok) {
      const data = await response.json();
      await loadKnowledgeEntries(); // refresh current page
      return data;
    } else {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to add knowledge entry');
    }
  };

  const updateKnowledgeEntry = async (id: string, entry: any) => {
    const response = await fetch(`/api/knowledge-entries?id=${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(entry),
    });
    if (response.ok) {
      const data = await response.json();
      await loadKnowledgeEntries(); // refresh current page
      return data;
    } else {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to update knowledge entry');
    }
  };

  const deleteKnowledgeEntry = async (id: string) => {
    const response = await fetch(`/api/knowledge-entries?id=${id}`, {
      method: 'DELETE',
    });
    if (response.ok) {
      await loadKnowledgeEntries(); // refresh current page
    } else {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to delete knowledge entry');
    }
  };

  const addGeneratedPrompt = async (prompt: any) => {
    const response = await fetch('/api/generated-prompts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_query: prompt.query,
        target_tool: prompt.targetTool,
        model_used: prompt.modelUsed,
        model_tier: prompt.modelTier,
        retrieved_chunk_ids: prompt.retrievedChunkIds,
        generated_output: prompt.generatedOutput,
      }),
    });
    if (response.ok) {
      const data = await response.json();
      await loadGeneratedPrompts();
      return data;
    } else {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to add generated prompt');
    }
  };

  const clearHistory = async () => {
    const response = await fetch('/api/generated-prompts', {
      method: 'DELETE',
    });
    if (response.ok) {
      await loadGeneratedPrompts();
    } else {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to clear history');
    }
  };

  const setTheme = async (theme: 'light' | 'dark' | 'system') => {
    const response = await fetch('/api/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ theme }),
    });
    if (response.ok) {
      setThemeState(theme);
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else if (theme === 'light') {
        document.documentElement.classList.remove('dark');
      } else {
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      }
    } else {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to set theme');
    }
  };

  const setDefaultProvider = async (provider: 'openai' | 'gemini' | 'groq') => {
    const response = await fetch('/api/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ default_provider: provider }),
    });
    if (response.ok) {
      setDefaultProviderState(provider);
    } else {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to set default provider');
    }
  };

  const setDefaultModel = async (model: string) => {
    const response = await fetch('/api/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ default_model: model }),
    });
    if (response.ok) {
      setDefaultModelState(model);
    } else {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to set default model');
    }
  };

  return (
    <JarvisContext.Provider value={{
      isPasswordVerified,
      setPasswordVerified,
      isLoadingKnowledgeEntries,
      isLoadingGeneratedPrompts,
      isLoadingTheme,
      isLoadingAIConfig,
      knowledgeEntries,
      totalEntries,
      currentPage,
      pageSize,
      setPage: (page: number) => setCurrentPage(page),
      nextPage: () => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(totalEntries / pageSize) || 1)),
      prevPage: () => setCurrentPage(prev => Math.max(prev - 1, 1)),
      addKnowledgeEntry,
      updateKnowledgeEntry,
      deleteKnowledgeEntry,
      generatedPrompts,
      addGeneratedPrompt,
      clearHistory,
      theme,
      setTheme,
      defaultProvider,
      setDefaultProvider,
      defaultModel,
      setDefaultModel,
      verifyPassword,
      logout,
      refreshData,
      refetchKnowledgeEntries,
    }}>
      {children}
    </JarvisContext.Provider>
  );
}

export function useJarvis() {
  const context = useContext(JarvisContext);
  if (context === undefined) {
    throw new Error('useJarvis must be used within a JarvisProvider');
  }
  return context;
}