"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Wand2, Download, Bookmark, Loader2, Check, UploadCloud, X, Camera, Image as ImageIcon } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { useDropzone } from "react-dropzone";
import { callAI, streamAI } from "@/lib/ai";
import { generatePuterImage } from "@/lib/puter";
import { saveItem, getProfile } from "@/lib/storage";
import { cn } from "@/lib/utils";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import jsPDF from "jspdf";

export default function SummaryGenerator() {
    const [formData, setFormData] = useState({ name: "", subject: "", class: "12", topic: "" });
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState("");
    const [imageResult, setImageResult] = useState<string | null>(null);
    const [characterImage, setCharacterImage] = useState<string | null>(null);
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
        setCharacterImage(null);
        setSaved(false);

        const profile = getProfile();
        const prompt = `Act as an AI story-tutor for ${profile.name}, a student in Class ${formData.class} (${profile.board} Board).
Explain the following topic like an engaging story for easy understanding.
Topic: ${formData.topic || formData.name}
Subject: ${formData.subject}

Structure your story summary with:
1. The Protagonist (Represent the concept as a character)
2. The Adventure (The core process/event)
3. Key Lessons learned
4. Summary in 1-2 bold lines.`;

        try {
            // Generate Summary Text
            const summaryPromise = streamAI(prompt, (content) => {
                setResult(content);
            });

            // STORYBOOK CHARACTER IMAGE (Puter)
            const characterPrompt = `A cute educational character representing ${formData.topic || formData.name}, storybook style, vibrant high resolution, watercolor and ink, friendly, clear character design, white background.`;
            const characterPromise = generatePuterImage(characterPrompt, "black-forest-labs/FLUX.1-schnell", "high");

            // SCENE IMAGE (Puter)
            const scenePrompt = `Full storybook page illustration of ${formData.topic || formData.name} scene, professional high quality, cinematic lighting, photorealistic 8v2, educational, clear elements, sharp focus.`;
            const scenePromise = generatePuterImage(scenePrompt, "black-forest-labs/FLUX.1-schnell", "hd");

            const [summaryText, cImg, sImg] = await Promise.all([summaryPromise, characterPromise, scenePromise]);
            
            if (cImg) setCharacterImage(cImg);
            if (sImg) setImageResult(sImg);

        } catch (error: any) {
            setResult(`Error: ${error.message || "Failed to generate story summary."}`);
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = () => {
        const doc = new jsPDF();
        doc.setFontSize(16);
        doc.text(formData.name || "Summary", 20, 20);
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

        doc.save(`${formData.name || "summary"}.pdf`);
    };

    const handleSave = () => {
        saveItem({ type: 'summary', title: formData.name || "Untitled Summary", subject: formData.subject, content: result });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center gap-4 mb-2">
                <div className="p-3 bg-blue-500/20 rounded-2xl">
                    <FileText className="w-8 h-8 text-blue-400" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-white">Summary Generator</h1>
                    <p className="text-gray-400">Convert complex topics into clear summaries with AI visuals</p>
                </div>
            </div>

            <GlassCard className="border-blue-500/20">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400 ml-1">Summary Name</label>
                            <input required placeholder="e.g. Newton's Laws" className="input-field" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400 ml-1">Subject</label>
                            <input required placeholder="e.g. Physics" className="input-field" value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400 ml-1">Class</label>
                        <select className="input-field appearance-none bg-[#0a0f1e]" value={formData.class} onChange={(e) => setFormData({ ...formData, class: e.target.value })}>
                            {[6, 7, 8, 9, 10, 11, 12].map((c) => <option key={c} value={c}>Class {c}</option>)}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400 ml-1">Chapter / Topic Information</label>
                        <textarea rows={5} placeholder="Paste content or describe the topic here..." className="input-field resize-none" value={formData.topic} onChange={(e) => setFormData({ ...formData, topic: e.target.value })} />
                    </div>

                    <button disabled={loading} type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
                        {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Generating Summary & Visuals...</> : <><Wand2 className="w-5 h-5" /> Generate Summary</>}
                    </button>
                </form>
            </GlassCard>

            <AnimatePresence>
                {(result || imageResult || characterImage) && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                        <GlassCard className="border-purple-500/20 bg-purple-500/5">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-purple-400">Concept Story Summary</h3>
                                <div className="flex gap-2">
                                    <button onClick={handleDownload} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white" title="Download PDF">
                                        <Download className="w-5 h-5" />
                                    </button>
                                    <button onClick={handleSave} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white" title="Save to collection">
                                        {saved ? <Check className="w-5 h-5 text-emerald-400" /> : <Bookmark className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                                {/* Character Visual */}
                                {characterImage && (
                                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="rounded-2xl overflow-hidden border-2 border-dashed border-white/20 bg-black/40 p-2">
                                        <img src={characterImage} alt="Story Character" className="w-full aspect-square object-contain rounded-lg" />
                                        <div className="p-3 text-center">
                                            <p className="text-xs text-blue-400 font-bold uppercase tracking-widest">The Protagonist</p>
                                        </div>
                                    </motion.div>
                                )}

                                {/* Scene Visual */}
                                {imageResult && (
                                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="rounded-2xl overflow-hidden border-2 border-white/10 shadow-2xl bg-black/40 p-2">
                                        <img src={imageResult} alt="Story Scene" className="w-full aspect-square object-cover rounded-lg" />
                                        <div className="p-3 text-center">
                                            <p className="text-xs text-purple-400 font-bold uppercase tracking-widest">The Adventure</p>
                                        </div>
                                    </motion.div>
                                )}
                            </div>

                            <div className="bg-[#0f1525] border border-white/10 rounded-2xl p-6 sm:p-8 overflow-hidden shadow-inner markdown-body text-blue-50">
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
