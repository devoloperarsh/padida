"use client";

import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
    hover?: boolean;
}

export function GlassCard({ className, hover = false, children, ...props }: GlassCardProps) {
    return (
        <div
            className={cn(
                "rounded-3xl p-6 border border-white/10 shadow-2xl backdrop-blur-3xl",
                "bg-gradient-to-br from-white/5 to-white/[0.02]",
                hover && "transition-all duration-300 hover:border-white/20 hover:bg-white/10 hover:-translate-y-1 hover:shadow-cyan-500/10",
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
}
