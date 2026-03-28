"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Image as ImageIcon, Loader2, UploadCloud, X, Download } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { useDropzone } from "react-dropzone";
import { callAI, streamAI } from "@/lib/ai";
import { getProfile } from "@/lib/storage";
import jsPDF from "jspdf";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';


export default function PadidaLens() {
    const [formData, setFormData] = useState({ class: "12", subject: "", mode: "Step-by-step Answer" });
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [loadingText, setLoadingText] = useState("Analyzing Image...");
    const [result, setResult] = useState("");

    useEffect(() => {
        const p = getProfile();
        setFormData(prev => ({ ...prev, class: p.class }));
    }, []);

    const onDrop = (acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => setImagePreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/*': [] },
        maxFiles: 1
    });

    const handleCamera = () => {
        alert("Camera feature would request device permission in production.");
    };

    const handleAnalyze = async () => {
        if (!imagePreview) return alert("Please upload an image first.");

        setLoading(true);
        setResult("");

        try {
            setLoadingText("PADIDA AI is analyzing your image...");
            
            const profile = getProfile();
            const prompt = `Act as an expert AI tutor for ${profile.name}, a student in Class ${formData.class} (${profile.board} Board).
I am providing an image of a homework or exam question. 
Analyze the image clearly and provide a ${formData.mode}. 
Format your response professionally with clean headers, bullet points, and clear steps. 
Subject hint: ${formData.subject || "General"}.`;

            // Using streaming for instant feedback
            await streamAI(prompt, (content) => {
                setResult(content);
                // Switch loading text once we start getting tokens
                if (content.length > 5) setLoadingText("Generating Answer...");
            }, imagePreview);

        } catch (error: any) {
            setResult(`Error: ${error.message || "Failed to analyze image."}`);
        } finally {
            setLoading(false);
            setLoadingText("Analyzing Image...");
        }
    };


    const handleDownload = () => {
        const doc = new jsPDF();
        doc.setFontSize(16);
        doc.text("Lens Analysis", 20, 20);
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

        doc.save(`lens_analysis.pdf`);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center gap-4 mb-2">
                <div className="p-3 bg-cyan-500/20 rounded-2xl">
                    <Camera className="w-8 h-8 text-cyan-400" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-white">Padida Lens</h1>
                    <p className="text-gray-400">AI homework solver & visual analysis</p>
                </div>
            </div>

            <GlassCard className="border-cyan-500/20">
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400 ml-1">Class</label>
                            <select className="input-field appearance-none bg-[#0a0f1e]" value={formData.class} onChange={(e) => setFormData({ ...formData, class: e.target.value })}>
                                {[6, 7, 8, 9, 10, 11, 12].map((c) => <option key={c} value={c}>Class {c}</option>)}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400 ml-1">Subject</label>
                            <input required placeholder="e.g. Chemistry" className="input-field" value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400 ml-1">Analysis Mode</label>
                            <select className="input-field appearance-none bg-[#0a0f1e]" value={formData.mode} onChange={(e) => setFormData({ ...formData, mode: e.target.value })}>
                                <option>Step-by-step Answer</option>
                                <option>Quick Answer</option>
                                <option>Explain Concept Found</option>
                            </select>
                        </div>
                    </div>

                    {!imagePreview ? (
                        <div
                            {...getRootProps()}
                            className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all ${isDragActive ? "border-cyan-400 bg-cyan-400/10" : "border-white/20 hover:border-cyan-400/50 hover:bg-white/5"
                                }`}
                        >
                            <input {...getInputProps()} />
                            <div className="flex justify-center mb-4">
                                <div className="p-4 bg-white/5 rounded-full">
                                    <UploadCloud className="w-10 h-10 text-cyan-400" />
                                </div>
                            </div>
                            <h3 className="text-lg font-medium text-white mb-2">
                                {isDragActive ? "Drop image here" : "Drag & drop homework image here"}
                            </h3>
                            <p className="text-sm text-gray-400 mb-6">Or click to browse files from your device</p>
                            <button type="button" onClick={(e) => { e.stopPropagation(); handleCamera(); }} className="btn-secondary flex items-center gap-2 mx-auto">
                                <Camera className="w-5 h-5 text-cyan-400" /> Take Photo
                            </button>
                        </div>
                    ) : (
                        <div className="relative rounded-2xl overflow-hidden border border-white/20 bg-black/50 flex justify-center py-6">
                            <button
                                onClick={() => setImagePreview(null)}
                                className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-red-500/80 rounded-full transition-colors text-white backdrop-blur-md"
                            >
                                <X className="w-5 h-5" />
                            </button>
                            <img src={imagePreview} alt="Preview" className="max-h-[400px] object-contain rounded-lg" />
                        </div>
                    )}

                    <button
                        disabled={loading || !imagePreview}
                        onClick={handleAnalyze}
                        className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> {loadingText}</> : <><ImageIcon className="w-5 h-5" /> Analyze with Lens</>}
                    </button>
                </div>
            </GlassCard>

            <AnimatePresence>
                {result && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                        <GlassCard className="border-cyan-500/20 bg-cyan-500/5">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-cyan-400">Lens Analysis</h3>
                                <button onClick={handleDownload} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white" title="Download PDF">
                                    <Download className="w-5 h-5" />
                                </button>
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
