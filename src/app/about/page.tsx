"use client";

import { Info, Heart, ArrowRight } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import Link from "next/link";

export default function About() {
    return (
        <div className="max-w-3xl mx-auto space-y-8">
            <div className="text-center space-y-4 mb-12">
                <div className="inline-flex items-center justify-center p-4 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-3xl mb-4">
                    <Info className="w-12 h-12 text-blue-400" />
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-white bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                    About PADIDA
                </h1>
                <p className="text-xl text-gray-400 max-w-xl mx-auto">
                    Your ultimate AI-powered educational companion designed to make learning smarter, faster, and more engaging.
                </p>
            </div>

            <GlassCard className="border-blue-500/10">
                <h2 className="text-2xl font-bold text-white mb-6">Our Features</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                        "Mock Test Generator",
                        "Summary Generator",
                        "Flashcard Generator",
                        "Mindmap Generator",
                        "Study Planner",
                        "Padida Lens",
                        "Saved Items Dashboard"
                    ].map((feature, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                            <div className="w-2 h-2 rounded-full bg-blue-500" />
                            <span className="text-gray-200">{feature}</span>
                        </div>
                    ))}
                </div>
            </GlassCard>

            <GlassCard className="border-purple-500/10 text-center py-12">
                <Heart className="w-12 h-12 text-pink-500 mx-auto mb-6 animate-pulse" />
                <h3 className="text-2xl font-bold text-white mb-2">Crafted with Purpose</h3>
                <p className="text-gray-400 mb-8 max-w-md mx-auto">
                    We made this educational tool with AGF ❤️ to empower students across the globe.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <a href="https://instagram.com/agf.startups" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-pink-500/20 to-orange-500/20 hover:from-pink-500/30 hover:to-orange-500/30 border border-pink-500/30 transition-all text-pink-300 font-medium">
                        Follow @agf.startups
                        <ArrowRight className="w-4 h-4" />
                    </a>
                    <a href="https://instagram.com/padida_edu" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500/20 to-indigo-500/20 hover:from-purple-500/30 hover:to-indigo-500/30 border border-purple-500/30 transition-all text-purple-300 font-medium">
                        Follow @padida_edu
                        <ArrowRight className="w-4 h-4" />
                    </a>
                </div>
            </GlassCard>

            <div className="text-center pt-8 pb-4">
                <Link href="/" className="text-sm text-gray-500 hover:text-white transition-colors">
                    Return to Dashboard
                </Link>
            </div>
        </div>
    );
}
