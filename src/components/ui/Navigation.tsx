"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Home, FileText, ClipboardList, Layers, Map, Calendar,
    Camera, Bookmark, Info, Menu, X, GraduationCap, ArrowLeft, Zap
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { getProfile, UserProfile } from "@/lib/storage";

const menuItems = [
    { icon: Home, label: "Dashboard", href: "/" },
    { icon: FileText, label: "Summary Gen", href: "/summary" },
    { icon: ClipboardList, label: "Mock Test", href: "/mock-test" },
    { icon: Layers, label: "Flashcards", href: "/flashcards" },
    { icon: Map, label: "Mindmap", href: "/mindmap" },
    { icon: Zap, label: "Diagram Artist", href: "/diagram" },
    { icon: Calendar, label: "Study Planner", href: "/planner" },
    { icon: Camera, label: "Padida Lens", href: "/lens" },
    { icon: Bookmark, label: "Saved Items", href: "/saved" },
    { icon: Info, label: "About Us", href: "/about" },
];

export function Navbar({ onMenuClick }: { onMenuClick: () => void }) {
    const pathname = usePathname();
    const isHome = pathname === "/";
    const [profile, setProfile] = useState<UserProfile>({ name: "User", class: "12", board: "CBSE" });

    useEffect(() => {
        setProfile(getProfile());
        const handleUpdate = () => setProfile(getProfile());
        window.addEventListener('profileUpdate', handleUpdate);
        return () => window.removeEventListener('profileUpdate', handleUpdate);
    }, []);

    return (
        <nav className="fixed top-0 left-0 right-0 h-16 border-b border-white/10 bg-[#0a0f1e]/80 backdrop-blur-xl z-50 px-6 flex items-center justify-between">
            {/* Left Section: Back/Menu */}
            <div className="flex items-center gap-4 w-1/3">
                {!isHome ? (
                    <>
                        <button onClick={onMenuClick} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                            <Menu className="w-6 h-6 text-blue-400" />
                        </button>
                        <Link href="/" className="p-2 hover:bg-white/10 rounded-lg transition-colors flex items-center gap-2 text-blue-400">
                            <ArrowLeft className="w-5 h-5" />
                            <span className="hidden sm:inline text-sm font-medium">Back</span>
                        </Link>
                    </>
                ) : (
                    <div className="w-10 h-10" />
                )}
            </div>

            {/* Center Section: Logo */}
            <div className="flex justify-center items-center w-1/3">
                <Link href="/" className="flex items-center gap-2 group">
                    <GraduationCap className="w-8 h-8 text-blue-500 group-hover:scale-110 transition-transform" />
                    <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                        PADIDA
                    </span>
                </Link>
            </div>

            {/* Right Section: Profile */}
            <div className="flex items-center justify-end gap-4 w-1/3">
                <div className="hidden md:flex flex-col items-end">
                    <span className="text-sm font-medium">{profile.name}</span>
                    <span className="text-xs text-blue-400">Class {profile.class} • {profile.board}</span>
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold text-white border-2 border-white/20 overflow-hidden shrink-0">
                    {profile.photo ? (
                        <img src={profile.photo} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                        profile.name[0]?.toUpperCase() || 'U'
                    )}
                </div>
            </div>
        </nav>
    );
}

export function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const pathname = usePathname();

    return (
        <>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
                    />
                )}
            </AnimatePresence>

            <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: isOpen ? 0 : "-100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="fixed top-0 left-0 bottom-0 w-72 bg-[#0a0f1e]/95 backdrop-blur-xl border-r border-white/10 z-[70] p-6"
            >
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-2">
                        <GraduationCap className="w-8 h-8 text-blue-500" />
                        <span className="text-xl font-bold">PADIDA</span>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <nav className="space-y-2">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={onClose}
                                className={cn(
                                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                                    isActive
                                        ? "bg-blue-600/20 text-blue-400 border border-blue-500/20"
                                        : "hover:bg-white/5 text-gray-400 hover:text-white"
                                )}
                            >
                                <Icon className={cn("w-5 h-5", isActive ? "text-blue-400" : "group-hover:text-blue-400")} />
                                <span className="font-medium">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="absolute bottom-10 left-6 right-6 p-4 rounded-xl border border-blue-500/20 bg-blue-500/5">
                    <p className="text-xs text-gray-400 text-center">
                        Made with AGF ❤️<br />@padida_edu
                    </p>
                </div>
            </motion.aside>
        </>
    );
}
