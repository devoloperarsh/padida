"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Clock, Target, Loader2, CheckCircle2, XCircle, Award, Volume2, ArrowRight } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { callAI } from "@/lib/ai";
import { getProfile, addBadge } from "@/lib/storage";
import { cn } from "@/lib/utils";

type Question = {
    q: string;
    options: string[];
    ai: number; // Correct index
};

export default function QuizGame() {
    const [gameState, setGameState] = useState<"setup" | "loading" | "playing" | "results">("setup");
    const [formData, setFormData] = useState({ subject: "", topic: "", class: "12", count: "5", time: "30" });
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(0);
    const [showCorrection, setShowCorrection] = useState(false);
    const [isBadgeAwarded, setIsBadgeAwarded] = useState(false);
    
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        const p = getProfile();
        setFormData(prev => ({ ...prev, class: p.class }));
    }, []);

    // Timer effect
    useEffect(() => {
        if (gameState === "playing" && timeLeft > 0 && !showCorrection) {
            timerRef.current = setInterval(() => {
                setTimeLeft(prev => prev - 1);
            }, 1000);
        } else if (timeLeft === 0 && gameState === "playing" && !showCorrection) {
            handleAnswer(-1); // Time out
        }

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [timeLeft, gameState, showCorrection]);

    const startQuiz = async () => {
        setGameState("loading");
        
        const profile = getProfile();
        const prompt = `Act as a quiz master for ${profile.name}, a student in Class ${formData.class}.
Generate exactly ${formData.count} high-quality Multiple Choice Questions for:
Subject: ${formData.subject}
Topic: ${formData.topic}

Format strictly as a JSON array of objects with keys:
"q": (the question string)
"options": (array of 4 strings)
"ai": (integer index 0-3 of the correct option)

Response MUST be ONLY valid JSON array. Do not include markdown or text.`;

        try {
            let res = await callAI(prompt);
            res = res.replace(/```json/g, "").replace(/```/g, "").trim();
            const parsed = JSON.parse(res);
            
            if (Array.isArray(parsed)) {
                setQuestions(parsed);
                setGameState("playing");
                setCurrentIdx(0);
                setScore(0);
                setTimeLeft(parseInt(formData.time));
                setSelectedIdx(null);
                setShowCorrection(false);
            } else {
                throw new Error("Invalid format");
            }
        } catch (error) {
            alert("Failed to generate quiz. Check your connection or API key.");
            setGameState("setup");
        }
    };

    const handleAnswer = (idx: number) => {
        if (showCorrection) return;
        
        setSelectedIdx(idx);
        const isCorrect = idx === questions[currentIdx].ai;
        
        if (isCorrect) setScore(prev => prev + 1);
        
        setShowCorrection(true);
        
        // Show correction for 2 seconds before moving on
        setTimeout(() => {
            if (currentIdx < questions.length - 1) {
                setCurrentIdx(prev => prev + 1);
                setSelectedIdx(null);
                setShowCorrection(false);
                setTimeLeft(parseInt(formData.time));
            } else {
                const finalScore = isCorrect ? score + 1 : score;
                setGameState("results");
                if (finalScore === questions.length) {
                    addBadge("Perfect Score");
                    setIsBadgeAwarded(true);
                    window.dispatchEvent(new Event('profileUpdate'));
                }
            }
        }, 2500);
    };

    if (gameState === "setup") {
        return (
            <div className="max-w-2xl mx-auto space-y-8">
                <div className="text-center space-y-2">
                    <Trophy className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
                    <h1 className="text-4xl font-bold text-white">AI Quiz Mastery</h1>
                    <p className="text-gray-400">Challenge yourself and earn badges!</p>
                </div>

                <GlassCard className="border-yellow-500/20">
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm text-gray-400">Subject</label>
                                <input placeholder="e.g. Biology" className="input-field" value={formData.subject} onChange={e => setFormData({ ...formData, subject: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm text-gray-400">Class</label>
                                <select className="input-field" value={formData.class} onChange={e => setFormData({ ...formData, class: e.target.value })}>
                                    {[6, 7, 8, 9, 10, 11, 12].map(c => <option key={c} value={c}>Class {c}</option>)}
                                </select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">Topic / Chapter</label>
                            <input placeholder="e.g. Cell Structure" className="input-field" value={formData.topic} onChange={e => setFormData({ ...formData, topic: e.target.value })} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm text-gray-400">Questions (1-20)</label>
                                <input type="number" min="1" max="20" className="input-field" value={formData.count} onChange={e => setFormData({ ...formData, count: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm text-gray-400">Time / Question (sec)</label>
                                <input type="number" min="5" max="120" className="input-field" value={formData.time} onChange={e => setFormData({ ...formData, time: e.target.value })} />
                            </div>
                        </div>
                        <button onClick={startQuiz} disabled={!formData.subject || !formData.topic} className="btn-primary w-full py-4 text-lg">
                            Start Quiz Game
                        </button>
                    </div>
                </GlassCard>
            </div>
        );
    }

    if (gameState === "loading") {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
                <Loader2 className="w-16 h-16 text-blue-500 animate-spin" />
                <h2 className="text-2xl font-bold text-white">AI is crafting your challenge...</h2>
                <p className="text-gray-400">Preparing high-quality educational MCQs</p>
            </div>
        );
    }

    if (gameState === "playing") {
        const q = questions[currentIdx];
        return (
            <div className="max-w-3xl mx-auto space-y-6">
                <div className="flex justify-between items-center px-4">
                    <div className="flex items-center gap-2">
                        <Target className="w-5 h-5 text-blue-400" />
                        <span className="text-gray-400 font-medium">Question {currentIdx + 1} of {questions.length}</span>
                    </div>
                    <div className={cn("flex items-center gap-2 px-4 py-2 rounded-full border bg-black/40", timeLeft < 10 ? "text-red-400 border-red-500/50 animate-pulse" : "text-yellow-400 border-yellow-500/30")}>
                        <Clock className="w-5 h-5" />
                        <span className="text-xl font-bold font-mono">{timeLeft}s</span>
                    </div>
                </div>

                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                        initial={{ width: 0 }} 
                        animate={{ width: `${((currentIdx) / questions.length) * 100}%` }}
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                    />
                </div>

                <GlassCard className="p-8 md:p-12 relative border-white/10">
                    <h2 className="text-2xl md:text-3xl font-bold text-white mb-10 leading-snug">
                        {q.q}
                    </h2>

                    <div className="grid grid-cols-1 gap-4">
                        {q.options.map((opt, i) => {
                            const isSelected = selectedIdx === i;
                            const isCorrect = i === q.ai;
                            const showResult = showCorrection;
                            
                            return (
                                <button
                                    key={i}
                                    onClick={() => handleAnswer(i)}
                                    disabled={showCorrection}
                                    className={cn(
                                        "flex items-center justify-between p-5 rounded-2xl border transition-all text-left text-lg group relative overflow-hidden",
                                        !showResult && "bg-white/5 border-white/10 hover:border-blue-400 hover:bg-white/10 active:scale-[0.98]",
                                        showResult && isCorrect && "bg-emerald-500/20 border-emerald-500 text-emerald-400",
                                        showResult && isSelected && !isCorrect && "bg-red-500/20 border-red-500 text-red-400",
                                        showResult && !isCorrect && !isSelected && "opacity-40 border-white/5"
                                    )}
                                >
                                    <span className="relative z-10 flex-1">{opt}</span>
                                    {showResult && isCorrect && <CheckCircle2 className="w-6 h-6 shrink-0 ml-4 animate-in zoom-in" />}
                                    {showResult && isSelected && !isCorrect && <XCircle className="w-6 h-6 shrink-0 ml-4 animate-in zoom-in" />}
                                </button>
                            );
                        })}
                    </div>
                </GlassCard>

                {showCorrection && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }} 
                        animate={{ opacity: 1, y: 0 }}
                        className={cn("text-center py-4 rounded-xl font-medium", selectedIdx === q.ai ? "text-emerald-400" : "text-red-400")}
                    >
                        {selectedIdx === q.ai ? "Excellent! That's correct ✨" : `Oops! The correct answer was: ${q.options[q.ai]}`}
                    </motion.div>
                )}
            </div>
        );
    }

    if (gameState === "results") {
        const percentage = Math.round((score / questions.length) * 100);
        return (
            <div className="max-w-2xl mx-auto text-center space-y-8">
                <GlassCard className="p-12 border-blue-500/20 py-16">
                    <div className="relative inline-block mb-8">
                        <Trophy className="w-24 h-24 text-yellow-400" />
                        {percentage === 100 && (
                            <motion.div 
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="absolute -top-4 -right-4 bg-purple-600 p-3 rounded-full shadow-xl border-2 border-white"
                            >
                                <Award className="w-8 h-8 text-white" />
                            </motion.div>
                        )}
                    </div>

                    <h2 className="text-4xl font-bold text-white mb-2">Quiz Completed!</h2>
                    <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 mb-6">
                        {percentage}%
                    </div>
                    
                    <p className="text-xl text-gray-400 mb-10">
                        You scored <span className="text-white font-bold">{score}</span> out of <span className="text-white font-bold">{questions.length}</span> questions.
                    </p>

                    {percentage === 100 && (
                        <div className="bg-purple-500/10 border border-purple-500/30 rounded-2xl p-6 mb-10 animate-pulse">
                            <h3 className="text-purple-400 font-bold text-xl mb-2 flex items-center justify-center gap-2">
                                <Award className="w-6 h-6" /> Perfect Score Badge Unlocked!
                            </h3>
                            <p className="text-purple-300/80">Amazing work! This badge is now visible on your profile.</p>
                        </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <button onClick={() => setGameState("setup")} className="btn-primary flex items-center justify-center gap-2 px-10">
                            Play Again <ArrowRight className="w-5 h-5" />
                        </button>
                    </div>
                </GlassCard>
            </div>
        );
    }

    return null;
}
