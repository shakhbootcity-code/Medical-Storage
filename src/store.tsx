import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AppState, Entry, Dispense, Item, ChatMessage } from './types';

interface AppContextType extends AppState {
  setBranches: (branches: string[]) => void;
  setEmployees: (employees: string[]) => void;
  addItem: (item: Item) => void;
  addEntry: (entry: Entry) => void;
  updateEntry: (id: string, entry: Partial<Entry>) => void;
  addDispense: (dispense: Dispense) => void;
  chatHistory: ChatMessage[];
  addChatMessage: (msg: ChatMessage) => void;
  clearChat: () => void;
}

const defaultState: AppState = {
  branches: [],
  employees: [],
  items: [],
  entries: [],
  dispenses: [],
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<AppState>(defaultState);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedState = localStorage.getItem('medical_inventory_state');
    if (savedState) {
      try {
        setState(JSON.parse(savedState));
      } catch (e) {
        console.error('Failed to parse state from local storage', e);
      }
    }
    const savedChat = localStorage.getItem('medical_inventory_chat');
    if (savedChat) {
      try {
        setChatHistory(JSON.parse(savedChat));
      } catch (e) {
        console.error('Failed to parse chat from local storage', e);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('medical_inventory_state', JSON.stringify(state));
    }
  }, [state, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('medical_inventory_chat', JSON.stringify(chatHistory));
    }
  }, [chatHistory, isLoaded]);

  const setBranches = (branches: string[]) => setState((s) => ({ ...s, branches }));
  const setEmployees = (employees: string[]) => setState((s) => ({ ...s, employees }));
  const addItem = (item: Item) => setState((s) => ({ ...s, items: [...s.items, item] }));
  const addEntry = (entry: Entry) => setState((s) => ({ ...s, entries: [...s.entries, entry] }));
  const updateEntry = (id: string, updated: Partial<Entry>) =>
    setState((s) => ({
      ...s,
      entries: s.entries.map((e) => (e.id === id ? { ...e, ...updated } : e)),
    }));
  const addDispense = (dispense: Dispense) => setState((s) => ({ ...s, dispenses: [...s.dispenses, dispense] }));
  const addChatMessage = (msg: ChatMessage) => setChatHistory((prev) => [...prev, msg]);
  const clearChat = () => setChatHistory([]);

  if (!isLoaded) return null;

  return (
    <AppContext.Provider
      value={{
        ...state,
        setBranches,
        setEmployees,
        addItem,
        addEntry,
        updateEntry,
        addDispense,
        chatHistory,
        addChatMessage,
        clearChat,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
