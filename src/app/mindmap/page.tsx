"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Map, Loader2, Bookmark, Check, Download, UploadCloud, X, Image as ImageIcon } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { useDropzone } from "react-dropzone";
import { callAI, streamAI } from "@/lib/ai";
import { generatePuterImage } from "@/lib/puter";
import { saveItem, getProfile } from "@/lib/storage";
import { cn } from "@/lib/utils";
import jsPDF from "jspdf";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function MindmapGenerator() {
    const [formData, setFormData] = useState({ name: "", subject: "", class: "12", topic: "" });
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState("");
    const [imageResult, setImageResult] = useState<string | null>(null);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        const p = getProfile();
        setFormData(prev => ({ ...prev, class: p.class }));
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setResult("");
        setImageResult(null);
        setSaved(false);

        const profile = getProfile();
        const prompt = `Act as an AI tutor for ${profile.name}, a student in Class ${formData.class} (${profile.board} Board).
Generate a text-based hierarchical mindmap structure for:
Topic: ${formData.topic}
Subject: ${formData.subject}

Format the output elegantly using indentation and bullet points (like a tree diagram) so it's easy to read as a visual mindmap.
Break down complex concepts into sub-nodes.`;

        try {
            // Generate Mindmap Text
            const mapPromise = callAI(prompt);

            // Generate Mindmap Visual Prompt
            const visualPrompt = `A clear, professional educational mindmap or concept diagram about ${formData.topic}, ${formData.subject} theme, minimalist white background, high resolution, academic style.`;
            
            // Generate image
            const imagePromise = generatePuterImage(visualPrompt, "black-forest-labs/FLUX.1-schnell", "hd");

            const [mapData, imageUrl] = await Promise.all([mapPromise, imagePromise]);
            
            setResult(mapData);
            if (imageUrl) {
                // Puter might return a blob URL or a data URL
                setImageResult(imageUrl);
            }
        } catch (error: any) {
            setResult(`Error: ${error.message || "Failed to generate."}`);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = () => {
        saveItem({ type: 'mindmap', title: formData.name || "Untitled Mindmap", subject: formData.subject, content: result });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleDownload = () => {
        const doc = new jsPDF();
        doc.setFontSize(16);
        doc.text(formData.name || "Mindmap", 20, 20);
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

        doc.save(`${formData.name || "mindmap"}.pdf`);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center gap-4 mb-2">
                <div className="p-3 bg-emerald-500/20 rounded-2xl">
                    <Map className="w-8 h-8 text-emerald-400" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-white">Mindmap Generator</h1>
                    <p className="text-gray-400">Generate hierarchical concept maps with AI visuals</p>
                </div>
            </div>

            <GlassCard className="border-emerald-500/20">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400 ml-1">Mindmap Name</label>
                            <input required placeholder="e.g. Ecosystems" className="input-field" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400 ml-1">Subject</label>
                            <input required placeholder="e.g. Biology" className="input-field" value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400 ml-1">Class</label>
                        <select className="input-field appearance-none bg-[#0a0f1e]" value={formData.class} onChange={(e) => setFormData({ ...formData, class: e.target.value })}>
                            {[6, 7, 8, 9, 10, 11, 12].map((c) => <option key={c} value={c}>Class {c}</option>)}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400 ml-1">Chapter / Topic</label>
                        <input required placeholder="Describe what to map out..." className="input-field" value={formData.topic} onChange={(e) => setFormData({ ...formData, topic: e.target.value })} />
                    </div>

                    <button disabled={loading} type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
                        {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Structuring Mindmap & Visuals...</> : <><Map className="w-5 h-5" /> Generate Mindmap</>}
                    </button>
                </form>
            </GlassCard>

            <AnimatePresence>
                {(result || imageResult) && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                        <GlassCard className="border-emerald-500/20 bg-emerald-500/5">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-emerald-400">Concept Structure</h3>
                                <div className="flex gap-2">
                                    <button onClick={handleDownload} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white" title="Download PDF">
                                        <Download className="w-5 h-5" />
                                    </button>
                                    <button onClick={handleSave} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white flex items-center gap-2" title="Save Collection">
                                        {saved ? <><Check className="w-5 h-5 text-emerald-400" /> Saved</> : <><Bookmark className="w-5 h-5" /> Save Mindmap</>}
                                    </button>
                                </div>
                            </div>

                            {/* AI Generated Image */}
                            {imageResult && (
                                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="mb-8 rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-black/40">
                                    <img src={imageResult} alt="Educational AI Visual" className="w-full h-auto object-cover" />
                                    <div className="p-3 bg-white/5 text-center">
                                        <p className="text-xs text-gray-400 italic">AI Generated mindmap visual for: {formData.name}</p>
                                    </div>
                                </motion.div>
                            )}

                            <div className="bg-[#0f1525] border border-white/10 rounded-2xl p-6 sm:p-8 overflow-hidden shadow-inner markdown-body text-emerald-100">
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
