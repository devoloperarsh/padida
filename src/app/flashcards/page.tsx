"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Layers, Loader2, Bookmark, Check, ChevronLeft, ChevronRight, RotateCw } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { callAI } from "@/lib/ai";
import { saveItem, getProfile } from "@/lib/storage";

export default function FlashcardMaker() {
    const [formData, setFormData] = useState({ name: "", subject: "", class: "12", topic: "", count: "10", difficulty: "Medium" });
    const [loading, setLoading] = useState(false);
    const [cards, setCards] = useState<{ q: string, a: string }[]>([]);
    const [saved, setSaved] = useState(false);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);

    useEffect(() => {
        const p = getProfile();
        setFormData(prev => ({ ...prev, class: p.class }));
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setCards([]);
        setCurrentIdx(0);
        setIsFlipped(false);
        setSaved(false);

        const profile = getProfile();
        const prompt = `Act as an AI tutor for ${profile.name}, a student in Class ${formData.class} (${profile.board} Board).
    Generate exactly ${formData.count} flashcards for:
    Set Name: ${formData.name}
    Subject: ${formData.subject}
    Topic: ${formData.topic}
    Difficulty: ${formData.difficulty}

    Format strictly as a JSON array of objects with keys "q" (question) and "a" (answer). Response MUST be ONLY valid JSON, starting with [ and ending with ]. Do not include markdown formatting or backticks around the json.`;

        try {
            let res = await callAI(prompt);
            res = res.replace(/```json/g, "").replace(/```/g, "").trim();
            const parsed = JSON.parse(res);
            if (Array.isArray(parsed)) {
                setCards(parsed);
            } else {
                throw new Error("Invalid format returned");
            }
        } catch (error: any) {
            alert(`Error: ${error.message || "Failed to generate."}`);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = () => {
        saveItem({ type: 'flashcard', title: formData.name || "Untitled Flashcards", subject: formData.subject, content: JSON.stringify(cards) });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center gap-4 mb-2">
                <div className="p-3 bg-pink-500/20 rounded-2xl">
                    <Layers className="w-8 h-8 text-pink-400" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-white">Flashcard Maker</h1>
                    <p className="text-gray-400">Generate interactive study cards</p>
                </div>
            </div>

            <GlassCard className="border-pink-500/20">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400 ml-1">Card Set Name</label>
                            <input required placeholder="e.g. Physics Formulas" className="input-field" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400 ml-1">Subject</label>
                            <input required placeholder="e.g. Physics" className="input-field" value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400 ml-1">Class</label>
                            <select className="input-field appearance-none bg-[#0a0f1e]" value={formData.class} onChange={(e) => setFormData({ ...formData, class: e.target.value })}>
                                {[6, 7, 8, 9, 10, 11, 12].map((c) => <option key={c} value={c}>Class {c}</option>)}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400 ml-1">Topic</label>
                            <input required placeholder="e.g. Kinematics" className="input-field" value={formData.topic} onChange={(e) => setFormData({ ...formData, topic: e.target.value })} />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400 ml-1 flex justify-between">
                                Number of Cards <span>{formData.count}</span>
                            </label>
                            <input type="range" min="1" max="20" className="w-full accent-pink-500" value={formData.count} onChange={(e) => setFormData({ ...formData, count: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400 ml-1">Difficulty</label>
                            <div className="flex gap-2">
                                {["Easy", "Medium", "Hard"].map((lvl) => (
                                    <button key={lvl} type="button" onClick={() => setFormData({ ...formData, difficulty: lvl })} className={`flex-1 py-2 px-4 rounded-xl border text-sm font-medium transition-all ${formData.difficulty === lvl ? "bg-pink-500/20 border-pink-500 text-pink-400" : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10"}`}>
                                        {lvl}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <button disabled={loading} type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
                        {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Generating Cards...</> : <><Layers className="w-5 h-5" /> Generate Flashcards</>}
                    </button>
                </form>
            </GlassCard>

            <AnimatePresence>
                {cards.length > 0 && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                        <div className="flex justify-between items-center mb-6 px-2">
                            <h3 className="text-xl font-bold text-pink-400">Card Set ({currentIdx + 1} / {cards.length})</h3>
                            <button onClick={handleSave} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white flex items-center gap-2">
                                {saved ? <><Check className="w-5 h-5 text-emerald-400" /> Saved</> : <><Bookmark className="w-5 h-5" /> Save Set</>}
                            </button>
                        </div>

                        <div className="flex items-center justify-center gap-6">
                            <button
                                onClick={() => { setCurrentIdx(Math.max(0, currentIdx - 1)); setIsFlipped(false); }}
                                disabled={currentIdx === 0}
                                className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full disabled:opacity-30 transition-all text-white"
                            >
                                <ChevronLeft className="w-6 h-6" />
                            </button>

                            <div
                                className="w-full max-w-sm h-80 relative cursor-pointer"
                                style={{ perspective: "1000px" }}
                                onClick={() => setIsFlipped(!isFlipped)}
                            >
                                <motion.div
                                    initial={false}
                                    animate={{ rotateY: isFlipped ? 180 : 0 }}
                                    transition={{ type: "spring", stiffness: 200, damping: 20 }}
                                    className="w-full h-full relative"
                                    style={{ transformStyle: "preserve-3d" }}
                                >
                                    {/* Front */}
                                    <div
                                        className="absolute inset-0 flex flex-col items-center justify-center p-8 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-3xl border border-white/20 rounded-3xl shadow-xl"
                                        style={{ backfaceVisibility: "hidden" }}
                                    >
                                        <div className="absolute top-6 left-6 text-sm font-medium text-pink-400 tracking-widest uppercase">Question</div>
                                        <h4 className="text-2xl font-semibold text-center mt-4 text-white">{cards[currentIdx]?.q}</h4>
                                        <div className="absolute bottom-6 flex items-center gap-2 text-gray-500 text-sm">
                                            <RotateCw className="w-4 h-4" /> Tap to flip
                                        </div>
                                    </div>

                                    {/* Back */}
                                    <div
                                        className="absolute inset-0 flex flex-col items-center justify-center p-8 bg-gradient-to-br from-pink-600/20 to-purple-600/20 backdrop-blur-3xl border border-pink-500/30 rounded-3xl shadow-xl"
                                        style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                                    >
                                        <div className="absolute top-6 left-6 text-sm font-medium text-pink-300 tracking-widest uppercase">Answer</div>
                                        <div className="text-xl text-center mt-4 text-white leading-relaxed">{cards[currentIdx]?.a}</div>
                                    </div>
                                </motion.div>
                            </div>

                            <button
                                onClick={() => { setCurrentIdx(Math.min(cards.length - 1, currentIdx + 1)); setIsFlipped(false); }}
                                disabled={currentIdx === cards.length - 1}
                                className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full disabled:opacity-30 transition-all text-white"
                            >
                                <ChevronRight className="w-6 h-6" />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
