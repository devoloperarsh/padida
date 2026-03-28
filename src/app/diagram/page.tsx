"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Loader2, Download, Bookmark, Check, Wand2 } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { generatePuterImage } from "@/lib/puter";
import { saveItem } from "@/lib/storage";

export default function DiagramArtistry() {
    const [prompt, setPrompt] = useState("");
    const [loading, setLoading] = useState(false);
    const [imageResult, setImageResult] = useState<string | null>(null);
    const [saved, setSaved] = useState(false);

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt) return;

        setLoading(true);
        setImageResult(null);
        setSaved(false);

        try {
            // Specialized diagram prompt for high quality
            const enhancedPrompt = `High quality, clear, professional educational diagram of: ${prompt}. Detailed, scientific accuracy, white background, masterpiece, photorealistic 8k.`;
            
            const imageUrl = await generatePuterImage(enhancedPrompt, "black-forest-labs/FLUX.1-schnell", "hd");
            
            if (imageUrl) {
                setImageResult(imageUrl);
            } else {
                alert("Failed to generate image. Please try again.");
            }
        } catch (error) {
            console.error("Diagram generation failed:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = () => {
        if (!imageResult) return;
        saveItem({ type: 'diagram', title: prompt, content: imageResult });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleDownload = () => {
        if (!imageResult) return;
        const link = document.createElement("a");
        link.href = imageResult;
        link.download = `diagram_${Date.now()}.png`;
        link.click();
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center gap-4 mb-2">
                <div className="p-3 bg-rose-500/20 rounded-2xl">
                    <Zap className="w-8 h-8 text-rose-400" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-white">Diagram Artistry</h1>
                    <p className="text-gray-400">Create high-quality, clear educational diagrams instantly</p>
                </div>
            </div>

            <GlassCard className="border-rose-500/20">
                <form onSubmit={handleGenerate} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400 ml-1">Describe the Diagram</label>
                        <textarea 
                            rows={4} 
                            placeholder="e.g. Cross section of a human eye with labels, water cycle diagram, or cell structure..." 
                            className="input-field resize-none" 
                            value={prompt} 
                            onChange={(e) => setPrompt(e.target.value)} 
                        />
                    </div>

                    <button disabled={loading || !prompt} type="submit" className="btn-primary w-full flex items-center justify-center gap-2 bg-gradient-to-r from-rose-500 to-orange-500 border-none shadow-lg shadow-rose-500/20">
                        {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Artist is drawing...</> : <><Wand2 className="w-5 h-5" /> Generate High-Quality Diagram</>}
                    </button>
                </form>
            </GlassCard>

            <AnimatePresence>
                {imageResult && (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
                        <GlassCard className="border-rose-500/20 bg-rose-500/5 p-4 overflow-hidden">
                            <div className="flex justify-between items-center mb-4 px-2">
                                <h3 className="text-lg font-bold text-rose-400">Generated Visual</h3>
                                <div className="flex gap-2">
                                    <button onClick={handleDownload} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white" title="Download">
                                        <Download className="w-5 h-5" />
                                    </button>
                                    <button onClick={handleSave} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white" title="Save">
                                        {saved ? <Check className="w-5 h-5 text-emerald-400" /> : <Bookmark className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>
                            
                            <div className="rounded-xl overflow-hidden shadow-2xl border border-white/10 bg-black/40">
                                <img src={imageResult} alt={prompt} className="w-full h-auto" />
                            </div>
                            
                            <p className="mt-4 text-center text-sm text-gray-400 italic">
                                "High-definition diagram created with PADIDA Artist"
                            </p>
                        </GlassCard>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
