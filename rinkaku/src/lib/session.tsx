import React, { createContext, useContext, useMemo, useState } from "react";
import { MOCK_TRAITS, type MockTrait } from "../mock/data";

export interface ChatMessage { id: string; role: "user" | "assistant"; text: string; crisis?: boolean }
interface Ctx {
  consented: boolean; setConsented: (v: boolean) => void;
  scene: string; setScene: (s: string) => void;
  messages: ChatMessage[]; addMessage: (m: ChatMessage) => void; clearMessages: () => void;
  traits: MockTrait[]; react: (id: string, s: "confirmed" | "rejected") => void; restate: (id: string, t: string) => void;
  deleteAll: () => void;
}
const C = createContext<Ctx | null>(null);
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [consented, setConsented] = useState(false);
  const [scene, setScene] = useState("就活");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [traits, setTraits] = useState<MockTrait[]>(MOCK_TRAITS);
  const value = useMemo<Ctx>(() => ({
    consented, setConsented, scene, setScene, messages,
    addMessage: (m) => setMessages((p) => [...p, m]),
    clearMessages: () => setMessages([]),
    traits,
    react: (id, status) => setTraits((p) => p.map((t) => (t.id === id ? { ...t, status } : t))),
    restate: (id, restated) => setTraits((p) => p.map((t) => (t.id === id ? { ...t, restated } : t))),
    deleteAll: () => { setMessages([]); setTraits([]); setConsented(false); },
  }), [consented, scene, messages, traits]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
export function useSession() {
  const v = useContext(C);
  if (!v) throw new Error("SessionProvider が必要です");
  return v;
}
