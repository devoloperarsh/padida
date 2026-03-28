"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Loader2, Bookmark, Check, Download } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { callAI, streamAI } from "@/lib/ai";
import { saveItem, getProfile } from "@/lib/storage";
import jsPDF from "jspdf";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function StudyPlanner() {
    const [formData, setFormData] = useState({
        startDate: "", exams: "", subjects: "", goals: "", dailyHours: "3", breaks: "15 min per hour"
    });
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState("");
    const [saved, setSaved] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setResult("");
        setSaved(false);

        const profile = getProfile();
        const prompt = `Act as an expert remedial academic coach for ${profile.name}, a student in Class ${profile.class} (${profile.board} Board).
Generate a HIGH-INTENSITY, structured daily TIMETABLE specifically for a REMEDIAL focus to rapidly catch up on:
Subjects/Chapters: ${formData.subjects}
Exam/Deadlines: ${formData.exams}

Available Daily Revision Hours: ${formData.dailyHours} hours
Break Strategy: ${formData.breaks}

STRICT INSTRUCTION:
Provide the output as a PROFESSIONAL TIMETABLE (Markdown Table).
Include:
1. Time Slots
2. Subject/Topic Focus
3. Activity (e.g., Active Recall, Practice Questions)
4. Specific Strategy for Remedial Success.`;

        try {
            await streamAI(prompt, (content) => {
                setResult(content);
            });
        } catch (error: any) {
            setResult(`Error: ${error.message || "Failed to generate schedule."}`);
        } finally {
            setLoading(false);
        }
    };


    const handleSave = () => {
        saveItem({ type: 'planner', title: "Study Plan", subject: "General", content: result });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleDownload = () => {
        const doc = new jsPDF();
        doc.setFontSize(16);
        doc.text("Study Plan", 20, 20);
        doc.setFontSize(12);

        const splitText = doc.splitTextToSize(result, 170);
        let y = 30;
        for (let i = 0; i < splitText.length; i++) {
            if (y > 280) {
                doc.addPage();
                y = 20;
            }
            doc.text(splitText[i], 20, y);
            y += 7;
        }

        doc.save(`study_plan.pdf`);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center gap-4 mb-2">
                <div className="p-3 bg-red-500/20 rounded-2xl">
                    <Calendar className="w-8 h-8 text-red-500" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-white">Remedial Timetable</h1>
                    <p className="text-gray-400">High-intensity catch-up schedules for students</p>
                </div>
            </div>


            <GlassCard className="border-orange-500/20">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400 ml-1">Start Date</label>
                            <input type="date" required className="input-field" value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400 ml-1">Exam / Deadline Dates</label>
                            <input required placeholder="e.g. Finals on Oct 15" className="input-field" value={formData.exams} onChange={(e) => setFormData({ ...formData, exams: e.target.value })} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400 ml-1">Subjects & Chapters</label>
                        <textarea required rows={3} placeholder="Math: Ch 1-3, Sci: Physics..." className="input-field resize-none" value={formData.subjects} onChange={(e) => setFormData({ ...formData, subjects: e.target.value })} />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400 ml-1">Study Goals & Priorities</label>
                        <input required placeholder="e.g. Master weak areas in Math" className="input-field" value={formData.goals} onChange={(e) => setFormData({ ...formData, goals: e.target.value })} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400 ml-1">Daily Available Time (Hours)</label>
                            <input type="number" min="1" max="16" required className="input-field" value={formData.dailyHours} onChange={(e) => setFormData({ ...formData, dailyHours: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400 ml-1">Break Time / Strategy</label>
                            <input required placeholder="e.g. Pomodoro 50/10" className="input-field" value={formData.breaks} onChange={(e) => setFormData({ ...formData, breaks: e.target.value })} />
                        </div>
                    </div>

                    <button disabled={loading} type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
                        {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Structuring Plan...</> : <><Calendar className="w-5 h-5" /> Generate Study Plan</>}
                    </button>
                </form>
            </GlassCard>

            <AnimatePresence>
                {result && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                        <GlassCard className="border-orange-500/20 bg-orange-500/5">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-orange-400">Your Action Plan</h3>
                                <div className="flex gap-2">
                                    <button onClick={handleDownload} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white" title="Download PDF">
                                        <Download className="w-5 h-5" />
                                    </button>
                                    <button onClick={handleSave} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white flex items-center gap-2" title="Save Plan">
                                        {saved ? <><Check className="w-5 h-5 text-emerald-400" /> Saved</> : <><Bookmark className="w-5 h-5" /> Save Plan</>}
                                    </button>
                                </div>
                            </div>
                            <div className="bg-[#0f1525] border border-white/10 rounded-2xl p-6 sm:p-8 overflow-hidden shadow-inner markdown-body text-gray-200">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                    {result}
                                </ReactMarkdown>
                            </div>
                        </GlassCard>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
