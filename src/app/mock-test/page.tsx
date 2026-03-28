"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ClipboardList, FileOutput, Loader2, Download, Bookmark, Check } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { callAI, streamAI } from "@/lib/ai";
import { saveItem, getProfile } from "@/lib/storage";
import jsPDF from "jspdf";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

export default function MockTestGenerator() {
    const [formData, setFormData] = useState({
        name: "", subject: "", class: "12", topic: "",
        durationH: "2", durationM: "00",
        marks: { mcq: "10", m2: "5", m3: "3", m4: "2", m5: "2", m6: "1", case: "1" }
    });


    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState("");
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        const p = getProfile();
        setFormData(prev => ({ ...prev, class: p.class }));
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setResult("");

        const profile = getProfile();
        const prompt = `Act as an AI examiner for ${profile.name}, a student in Class ${formData.class} (${profile.board} Board).
Generate a structured professional mock test paper for:
Test Name: ${formData.name}
Subject: ${formData.subject}
Topic: ${formData.topic}
Duration: ${formData.durationH}h ${formData.durationM}m
Questions distribution: 
- MCQ (1 mark): ${formData.marks.mcq}
- 2 Marks: ${formData.marks.m2}
- 3 Marks: ${formData.marks.m3}
- Case Study (4 Marks): ${formData.marks.case} - (Include a passage/paragraph followed by 4 MCQs based on it)
- 4 Marks: ${formData.marks.m4}
- 5 Marks: ${formData.marks.m5}
- 6 Marks: ${formData.marks.m6}

Format the output with Sections:
Section A: MCQs
Section B: Case-based Questions (Passage + 4 MCQs)
Section C: Short Answer (2-3 Marks)
Section D: Long Answer (4-6 Marks)

***

CRITICAL MANDATORY INSTRUCTION:
After the test paper, you MUST provide a separate section titled "✅ ANSWER KEY & STEP-BY-STEP SOLUTIONS". 
For EACH and EVERY question asked above, provide:
1. The correct answer/option.
2. A DETAILED, STEP-BY-STEP explanation of how to arrive at that answer.
3. Mark-scoring tips for each step.

Failure to provide the solutions will make the paper incomplete for the student. Do not skip any question's solution.`;


        try {
            await streamAI(prompt, (content) => {
                setResult(content);
            });
        } catch (error: any) {
            setResult(`Error: ${error.message || "Failed to generate."}`);
        } finally {
            setLoading(false);
        }
    };


    const handleDownload = () => {
        const doc = new jsPDF();
        doc.setFontSize(16);
        doc.text(formData.name || "Mock Test", 20, 20);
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

        doc.save(`${formData.name || "mock_test"}.pdf`);
    };

    const handleSave = () => {
        saveItem({ type: 'mock-test', title: formData.name || "Untitled Test", subject: formData.subject, content: result });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center gap-4 mb-2">
                <div className="p-3 bg-purple-500/20 rounded-2xl">
                    <ClipboardList className="w-8 h-8 text-purple-400" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-white">Mock Test Generator</h1>
                    <p className="text-gray-400">Create custom exam papers instantly</p>
                </div>
            </div>

            <GlassCard className="border-purple-500/20">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400 ml-1">Test Name</label>
                            <input required placeholder="e.g. Final Revision" className="input-field" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400 ml-1">Subject</label>
                            <input required placeholder="e.g. Mathematics" className="input-field" value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} />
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
                            <label className="text-sm font-medium text-gray-400 ml-1">Duration</label>
                            <div className="flex gap-4">
                                <div className="flex items-center gap-2">
                                    <input type="number" min="0" className="input-field w-20" value={formData.durationH} onChange={(e) => setFormData({ ...formData, durationH: e.target.value })} />
                                    <span className="text-gray-400">hrs</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <input type="number" min="0" max="59" className="input-field w-20" value={formData.durationM} onChange={(e) => setFormData({ ...formData, durationM: e.target.value })} />
                                    <span className="text-gray-400">min</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400 ml-1">Chapter / Topic</label>
                        <input required placeholder="e.g. Algebra & Geometry" className="input-field" value={formData.topic} onChange={(e) => setFormData({ ...formData, topic: e.target.value })} />
                    </div>

                    <div className="space-y-4">
                        <label className="text-sm font-medium text-gray-400 ml-1">Questions Distribution</label>
                        <div className="grid grid-cols-3 md:grid-cols-7 gap-4">
                            {[
                                { k: 'mcq', l: 'MCQ (1M)' }, { k: 'm2', l: '2 Marks' }, { k: 'm3', l: '3 Marks' },
                                { k: 'case', l: 'Case (4M)' },
                                { k: 'm4', l: '4 Marks' }, { k: 'm5', l: '5 Marks' }, { k: 'm6', l: '6 Marks' }
                            ].map(({ k, l }) => (
                                <div key={k} className="space-y-1">
                                    <label className="text-xs text-gray-500 text-center block">{l}</label>
                                    <input type="number" min="0" className="input-field text-center py-2" value={(formData.marks as any)[k]} onChange={(e) => setFormData({ ...formData, marks: { ...formData.marks, [k]: e.target.value } })} />
                                </div>
                            ))}
                        </div>
                    </div>

                    <button disabled={loading} type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
                        {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Generating Paper...</> : <><FileOutput className="w-5 h-5" /> Generate Mock Test</>}
                    </button>
                </form>
            </GlassCard>

            <AnimatePresence>
                {result && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                        <GlassCard className="border-pink-500/20 bg-pink-500/5">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-pink-400">Generated Mock Test</h3>
                                <div className="flex gap-2">
                                    <button onClick={handleDownload} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white" title="Download PDF">
                                        <Download className="w-5 h-5" />
                                    </button>
                                    <button onClick={handleSave} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white" title="Save Test">
                                        {saved ? <Check className="w-5 h-5 text-emerald-400" /> : <Bookmark className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>
                            <div className="bg-[#0f1525] border border-white/10 rounded-2xl p-6 sm:p-8 overflow-hidden shadow-inner markdown-body text-gray-200">
                                <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
                                    {result.replace(/\\\(/g, '$').replace(/\\\)/g, '$').replace(/\\\[/g, '$$').replace(/\\\]/g, '$$')}
                                </ReactMarkdown>
                            </div>
                        </GlassCard>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
