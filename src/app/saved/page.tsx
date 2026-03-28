"use client";

import { useState, useEffect } from "react";
import { Bookmark, Search, Trash2, ExternalLink, X, RotateCw } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { getItems } from "@/lib/storage";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

export default function SavedItems() {
    const [items, setItems] = useState<any[]>([]);
    const [filter, setFilter] = useState("all");
    const [selectedItem, setSelectedItem] = useState<any | null>(null);

    useEffect(() => {
        setItems(getItems());
    }, []);

    const deleteItem = (id: string) => {
        const newItems = items.filter(item => item.id !== id);
        setItems(newItems);
        localStorage.setItem('padida_items', JSON.stringify(newItems));
    };

    const categories = [
        { id: "all", label: "All Items" },
        { id: "summary", label: "Summaries" },
        { id: "mock-test", label: "Mock Tests" },
        { id: "flashcard", label: "Flashcards" },
        { id: "mindmap", label: "Mindmaps" },
        { id: "planner", label: "Study Plans" },
    ];

    const filteredItems = filter === "all" ? items : items.filter(i => i.type === filter);

    const typeColors: Record<string, string> = {
        'summary': 'text-blue-400 bg-blue-500/10 border-blue-500/20',
        'mock-test': 'text-purple-400 bg-purple-500/10 border-purple-500/20',
        'flashcard': 'text-pink-400 bg-pink-500/10 border-pink-500/20',
        'mindmap': 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
        'planner': 'text-orange-400 bg-orange-500/10 border-orange-500/20'
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center gap-4 mb-2">
                <div className="p-3 bg-yellow-500/20 rounded-2xl">
                    <Bookmark className="w-8 h-8 text-yellow-400" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-white">Saved Items</h1>
                    <p className="text-gray-400">Access your saved study materials</p>
                </div>
            </div>

            <div className="flex overflow-x-auto pb-4 hide-scrollbar gap-2">
                {categories.map((c) => (
                    <button
                        key={c.id}
                        onClick={() => setFilter(c.id)}
                        className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === c.id ? "bg-white text-black" : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
                            }`}
                    >
                        {c.label} ({c.id === "all" ? items.length : items.filter(i => i.type === c.id).length})
                    </button>
                ))}
            </div>

            {filteredItems.length === 0 ? (
                <GlassCard className="text-center py-16 border-white/5">
                    <div className="flex justify-center mb-4 opacity-50"><Search className="w-12 h-12 text-gray-500" /></div>
                    <h3 className="text-xl font-medium text-white mb-2">No items found</h3>
                    <p className="text-gray-400">You haven't saved any {filter !== 'all' ? filter + 's' : 'items'} yet.</p>
                </GlassCard>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {filteredItems.map((item) => (
                        <GlassCard key={item.id} hover className="p-5 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between border-white/5">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-1">
                                    <span className={`px-2 py-0.5 rounded-md text-xs font-semibold border ${typeColors[item.type] || 'text-gray-400 border-gray-500/20'}`}>
                                        {item.type.toUpperCase()}
                                    </span>
                                    <span className="text-xs text-gray-500">{new Date(item.date).toLocaleDateString()}</span>
                                </div>
                                <h3 className="text-lg font-bold text-white">{item.title}</h3>
                                {item.subject && <p className="text-sm text-gray-400 mt-1">{item.subject}</p>}
                            </div>
                            <div className="flex gap-2 w-full md:w-auto mt-4 md:mt-0">
                                <button onClick={() => setSelectedItem(item)} className="flex-1 md:flex-none btn-secondary py-2 px-4 text-sm flex items-center justify-center gap-2">
                                    <span>View</span>
                                    <ExternalLink className="w-4 h-4" />
                                </button>
                                <button onClick={() => deleteItem(item.id)} className="p-2 border border-red-500/20 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors">
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>
                        </GlassCard>
                    ))}
                </div>
            )}

            <AnimatePresence>
                {selectedItem && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                        onClick={() => setSelectedItem(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-4xl max-h-[85vh] overflow-y-auto bg-[#0a0f1e] border border-white/10 rounded-3xl p-6 sm:p-8 hide-scrollbar shadow-2xl"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h2 className="text-2xl font-bold text-white">{selectedItem.title}</h2>
                                    {selectedItem.subject && <p className="text-gray-400 mt-1">{selectedItem.subject}</p>}
                                </div>
                                <button onClick={() => setSelectedItem(null)} className="p-2 bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-400 rounded-full transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {selectedItem.type === 'flashcard' ? (
                                <div className="space-y-4 mt-6">
                                    {(() => {
                                        try {
                                            const cards = JSON.parse(selectedItem.content || "[]");
                                            return cards.map((c: any, i: number) => (
                                                <div key={i} className="p-5 rounded-xl border border-pink-500/20 bg-pink-500/5">
                                                    <p className="font-semibold text-pink-300 mb-2">Q: {c.q}</p>
                                                    <p className="text-gray-300 leading-relaxed">A: {c.a}</p>
                                                </div>
                                            ));
                                        } catch (e) {
                                            return <p className="text-red-400">Error parsing flashcards.</p>;
                                        }
                                    })()}
                                </div>
                            ) : (
                                <div className="bg-[#0f1525] border border-white/5 rounded-2xl p-4 sm:p-8 mt-6 overflow-hidden shadow-inner markdown-body text-gray-200 text-base md:text-sm">
                                    <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
                                        {selectedItem.content ? selectedItem.content.replace(/\\\(/g, '$').replace(/\\\)/g, '$').replace(/\\\[/g, '$$').replace(/\\\]/g, '$$') : ""}
                                    </ReactMarkdown>
                                </div>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
