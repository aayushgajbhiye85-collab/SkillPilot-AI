import React, { useState } from 'react';
import {
  AlertCircle,
  Bot,
  Check,
  Copy,
  FileText,
  Send,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AssistantMode, ChatMessage } from '../types';

const MODES: { id: AssistantMode; label: string; hint: string }[] = [
  { id: 'tutor', label: 'Academic Tutor', hint: 'Ask any engineering, science, or coursework question' },
  { id: 'explain', label: 'Simple Explanation', hint: 'Break down tough concepts into intuitive steps' },
  { id: 'notes', label: 'Revision Notes', hint: 'Generate concise exam-ready revision sheets' },
  { id: 'mcq', label: 'Practice MCQs', hint: 'Create 4 multiple-choice questions with answers' },
  { id: 'exercises', label: 'Practice Exercises', hint: 'Get progressive problems with hints' },
  { id: 'summarize', label: 'Summarize Material', hint: 'Paste lecture notes below and summarize' },
];

const STARTER_PROMPTS = [
  'Explain Dynamic Programming memoization vs tabulation with a Python example',
  'Create 4 MCQs on TCP Congestion Control and slow start',
  'Give step-by-step intuition for Eigenvalues and Eigenvectors',
  'Generate revision notes for ACID properties and B+ Tree indexing',
];

export function AssistantPage() {
  const { workspace, geminiConfigured, appendChatMessages, clearChatHistory } = useApp();

  const [mode, setMode] = useState<AssistantMode>('tutor');
  const [input, setInput] = useState('');
  const [studyMaterial, setStudyMaterial] = useState('');
  const [showMaterialBox, setShowMaterialBox] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const sendMessage = async (promptOverride?: string) => {
    const text = (promptOverride ?? input).trim();
    if (!text || sending) return;

    setError('');
    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: text,
      mode,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...workspace.chatMessages, userMsg];
    appendChatMessages([userMsg]);
    if (!promptOverride) setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          studyMaterial: studyMaterial.trim(),
          messages: nextHistory.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to get a response from Gemini.');
        setSending(false);
        return;
      }

      const aiMsg: ChatMessage = {
        id: `msg-a-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        mode,
        timestamp: new Date().toISOString(),
      };
      appendChatMessages([aiMsg]);
    } catch {
      setError('Network error while contacting the AI Learning Assistant.');
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage();
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const activeModeObj = MODES.find((m) => m.id === mode) ?? MODES[0];

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              AI Academic Tutor
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {activeModeObj.hint}. Verify important formulas and syllabus specifics against course materials.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowMaterialBox((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{showMaterialBox ? 'Hide Study Notes' : 'Paste Study Material'}</span>
            </button>
            {workspace.chatMessages.length > 0 && (
              <button
                type="button"
                onClick={clearChatHistory}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Chat</span>
              </button>
            )}
          </div>
        </div>

        {/* Mode Selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMode(m.id);
                if (m.id === 'summarize') setShowMaterialBox(true);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                mode === m.id
                  ? 'bg-indigo-950 text-white dark:bg-indigo-600'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {showMaterialBox && (
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <label className="block text-xs font-medium mb-1.5" htmlFor="study-material-input">
              Reference notes or textbook excerpt (included with your next question)
            </label>
            <textarea
              id="study-material-input"
              rows={4}
              value={studyMaterial}
              onChange={(e) => setStudyMaterial(e.target.value)}
              placeholder="Paste lecture slides, definitions, or reading notes here to summarize or turn into practice MCQs..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>
        )}
      </div>

      {!geminiConfigured && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Gemini API is not currently configured on the server. Add GEMINI_API_KEY in Settings &gt; Secrets to enable live academic responses.
          </span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-sm text-red-800 dark:text-red-200 flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Chat Transcript Window */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col min-h-[440px]">
        <div className="flex-1 p-5 sm:p-6 space-y-5 overflow-y-auto max-h-[540px]">
          {workspace.chatMessages.length === 0 ? (
            <div className="py-10 max-w-2xl mx-auto text-center space-y-5">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-400 flex items-center justify-center mx-auto">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-950 dark:text-white">
                  Ask a question or pick a study prompt
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Switch modes above for step-by-step explanations, revision notes, MCQs, or material summaries.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-2.5 text-left">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            workspace.chatMessages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-[78%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                      isUser
                        ? 'bg-indigo-950 text-white dark:bg-indigo-600'
                        : 'bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <div className="whitespace-pre-wrap break-words">{msg.content}</div>
                    <div
                      className={`mt-2 flex items-center justify-between gap-4 text-[11px] ${
                        isUser
                          ? 'text-indigo-200'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      <span>
                        {new Date(msg.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      {!isUser && (
                        <button
                          type="button"
                          onClick={() => void handleCopy(msg.id, msg.content)}
                          className="inline-flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {sending && (
            <div className="flex justify-start">
              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
                Thinking through your question...
              </div>
            </div>
          )}
        </div>

        {/* Input Composer */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-end gap-3"
        >
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void sendMessage();
              }
            }}
            placeholder={`Ask in ${activeModeObj.label} mode (Press Enter to send)...`}
            className="flex-1 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 resize-none"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-indigo-950 hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-semibold transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
