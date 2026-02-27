/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  History, 
  Send, 
  Loader2, 
  Trash2,
  Info,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeText, AnalysisResult } from './services/geminiService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface HistoryItem extends AnalysisResult {
  id: string;
  text: string;
  timestamp: number;
}

export default function App() {
  const [inputText, setInputText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Load history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('bullying_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem('bullying_history', JSON.stringify(history));
  }, [history]);

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;

    setIsAnalyzing(true);
    setError(null);
    try {
      const analysis = await analyzeText(inputText);
      setResult(analysis);
      
      const newItem: HistoryItem = {
        ...analysis,
        id: crypto.randomUUID(),
        text: inputText,
        timestamp: Date.now()
      };
      
      setHistory(prev => [newItem, ...prev].slice(0, 20));
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('bullying_history');
  };

  const deleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <ShieldAlert className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-xl tracking-tight">GuardianAI</h1>
              <p className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">Cyberbullying Detection</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <a 
              href="https://www.stopbullying.gov/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-xs font-medium text-slate-500 hover:text-indigo-600 flex items-center gap-1 transition-colors"
            >
              Resources <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Input & Results */}
        <div className="lg:col-span-2 space-y-6">
          {/* Input Section */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-lg flex items-center gap-2">
                Analyze Content
              </h2>
              <span className="text-xs text-slate-400 font-mono">
                {inputText.length} characters
              </span>
            </div>
            
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste social media posts, messages, or comments here to analyze for cyberbullying..."
              className="w-full h-40 p-4 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none text-slate-700 placeholder:text-slate-400"
            />

            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Info className="w-4 h-4" />
                <span>AI analysis is for guidance only.</span>
              </div>
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing || !inputText.trim()}
                className={cn(
                  "flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all shadow-md",
                  isAnalyzing || !inputText.trim() 
                    ? "bg-slate-100 text-slate-400 cursor-not-allowed shadow-none" 
                    : "bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95"
                )}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Run Analysis
                  </>
                )}
              </button>
            </div>
            {error && (
              <p className="mt-3 text-sm text-red-500 font-medium flex items-center gap-1">
                <AlertTriangle className="w-4 h-4" /> {error}
              </p>
            )}
          </section>

          {/* Result Section */}
          <AnimatePresence mode="wait">
            {result && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={cn(
                  "rounded-2xl border p-6 shadow-sm transition-colors",
                  result.isBullying 
                    ? "bg-red-50/50 border-red-100" 
                    : "bg-emerald-50/50 border-emerald-100"
                )}
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center shadow-sm",
                      result.isBullying ? "bg-red-500 text-white" : "bg-emerald-500 text-white"
                    )}>
                      {result.isBullying ? <ShieldAlert className="w-7 h-7" /> : <ShieldCheck className="w-7 h-7" />}
                    </div>
                    <div>
                      <h3 className="font-bold text-xl">
                        {result.isBullying ? "Bullying Detected" : "Content Safe"}
                      </h3>
                      <p className="text-sm opacity-70">
                        Confidence: {(result.confidence * 100).toFixed(1)}%
                      </p>
                    </div>
                  </div>
                  <div className={cn(
                    "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                    result.severity === 'high' ? "bg-red-200 text-red-700" :
                    result.severity === 'medium' ? "bg-orange-200 text-orange-700" :
                    result.severity === 'low' ? "bg-yellow-200 text-yellow-700" :
                    "bg-emerald-200 text-emerald-700"
                  )}>
                    {result.severity} Severity
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold uppercase text-slate-400 mb-2 tracking-widest">Categories</h4>
                    <div className="flex flex-wrap gap-2">
                      {result.category.map((cat, i) => (
                        <span key={i} className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-sm font-medium shadow-sm">
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase text-slate-400 mb-2 tracking-widest">AI Reasoning</h4>
                    <p className="text-slate-700 leading-relaxed bg-white/50 p-4 rounded-xl border border-slate-100">
                      {result.explanation}
                    </p>
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column: History */}
        <div className="space-y-6">
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm h-fit">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-semibold text-lg flex items-center gap-2">
                <History className="w-5 h-5 text-slate-400" />
                History
              </h2>
              {history.length > 0 && (
                <button 
                  onClick={clearHistory}
                  className="text-xs font-medium text-slate-400 hover:text-red-500 transition-colors"
                >
                  Clear All
                </button>
              )}
            </div>

            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {history.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3">
                    <History className="w-6 h-6" />
                  </div>
                  <p className="text-sm">No analysis history yet.</p>
                </div>
              ) : (
                history.map((item) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={item.id}
                    className="group relative bg-slate-50 rounded-xl p-4 border border-slate-100 hover:border-indigo-200 transition-all cursor-pointer"
                    onClick={() => {
                      setResult(item);
                      setInputText(item.text);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteHistoryItem(item.id);
                      }}
                      className="absolute top-2 right-2 p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-2 mb-2">
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        item.isBullying ? "bg-red-500" : "bg-emerald-500"
                      )} />
                      <span className="text-[10px] font-bold uppercase text-slate-400">
                        {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 line-clamp-2 italic">
                      "{item.text}"
                    </p>
                  </motion.div>
                ))
              )}
            </div>
          </section>

          {/* Education Card */}
          <section className="bg-indigo-600 rounded-2xl p-6 text-white shadow-lg shadow-indigo-200">
            <h3 className="font-bold text-lg mb-2">What is Cyberbullying?</h3>
            <p className="text-indigo-100 text-sm leading-relaxed mb-4">
              Cyberbullying is bullying that takes place over digital devices like cell phones, computers, and tablets. It includes sending, posting, or sharing negative, harmful, false, or mean content about someone else.
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs bg-white/10 p-2 rounded-lg">
                <ShieldAlert className="w-4 h-4" />
                <span>Repeated harassment</span>
              </div>
              <div className="flex items-center gap-2 text-xs bg-white/10 p-2 rounded-lg">
                <ShieldAlert className="w-4 h-4" />
                <span>Hate speech & threats</span>
              </div>
              <div className="flex items-center gap-2 text-xs bg-white/10 p-2 rounded-lg">
                <ShieldAlert className="w-4 h-4" />
                <span>Public humiliation</span>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="max-w-5xl mx-auto px-4 py-12 border-t border-slate-200 mt-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 opacity-50">
            <ShieldAlert className="w-5 h-5" />
            <span className="font-bold text-sm">GuardianAI</span>
          </div>
          <p className="text-xs text-slate-400 text-center md:text-right">
            Built with Gemini AI for a safer digital world. <br />
            © 2026 GuardianAI Safety Systems.
          </p>
        </div>
      </footer>
    </div>
  );
}
