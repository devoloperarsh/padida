"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FileText, ClipboardList, Layers, Map, Calendar,
  Camera, Bookmark, Info, Edit2, Zap, X, Check, Trophy, Gamepad2, Award
} from "lucide-react";

import { GlassCard } from "@/components/ui/GlassCard";
import { cn } from "@/lib/utils";
import { getProfile, saveProfile, UserProfile } from "@/lib/storage";

const features = [
  {
    title: "Summary Generator",
    icon: FileText,
    href: "/summary",
    color: "text-blue-400",
    bg: "bg-blue-400/10",
    description: "AI-powered educational summaries"
  },
  {
    title: "Mock Test Generator",
    icon: ClipboardList,
    href: "/mock-test",
    color: "text-purple-400",
    bg: "bg-purple-400/10",
    description: "Create custom test papers"
  },
  {
    title: "Flashcard Maker",
    icon: Layers,
    href: "/flashcards",
    color: "text-pink-400",
    bg: "bg-pink-400/10",
    description: "Interactive study cards"
  },
  {
    title: "Mindmap Generator",
    icon: Map,
    href: "/mindmap",
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
    description: "Visual concept mapping"
  },
  {
    title: "Study Planner",
    icon: Calendar,
    href: "/planner",
    color: "text-orange-400",
    bg: "bg-orange-400/10",
    description: "Manage your study schedule"
  },
  {
    title: "AI Quiz Game",
    icon: Gamepad2,
    href: "/quiz-game",
    color: "text-yellow-400",
    bg: "bg-yellow-400/10",
    description: "Test your knowledge & earn badges"
  },
  {
    title: "Padida Lens",
    icon: Camera,
    href: "/lens",
    color: "text-cyan-400",
    bg: "bg-cyan-400/10",
    description: "AI homework scanner"
  },

  {
    title: "Saved Items",
    icon: Bookmark,
    href: "/saved",
    color: "text-yellow-400",
    bg: "bg-yellow-400/10",
    description: "Your saved collections"
  },
  {
    title: "Diagram Artistry",
    icon: Zap,
    href: "/diagram",
    color: "text-rose-400",
    bg: "bg-rose-400/10",
    description: "AI-generated educational diagrams"
  },
  {
    title: "About Us",
    icon: Info,
    href: "/about",
    color: "text-white",
    bg: "bg-white/10",
    description: "Learn more about PADIDA"
  },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1 }
};

export default function Home() {
  const [profile, setProfile] = useState<UserProfile>({ name: "User", class: "12", board: "CBSE" });
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<UserProfile>(profile);

  useEffect(() => {
    const updateProfile = () => {
      const p = getProfile();
      setProfile(p);
      setEditForm(p);
    };
    
    updateProfile();
    window.addEventListener('profileUpdate', updateProfile);
    return () => window.removeEventListener('profileUpdate', updateProfile);
  }, []);

  const handleSaveProfile = () => {
    saveProfile(editForm);
    setProfile(editForm);
    setIsEditing(false);
    window.dispatchEvent(new Event('profileUpdate'));
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Profile Card */}
      <GlassCard className="relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
          <Zap className="w-32 h-32 text-blue-400" />
        </div>

        <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-4xl font-bold shadow-2xl border-2 border-white/20 overflow-hidden shrink-0">
            {profile.photo ? (
              <img src={profile.photo} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              profile.name[0]?.toUpperCase() || 'U'
            )}
          </div>
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-3xl font-bold text-white mb-1">Welcome back, {profile.name}!</h1>
            <div className="flex flex-wrap justify-center md:justify-start gap-4 text-gray-400">
              <span className="flex items-center gap-1"><span className="text-blue-400 font-semibold underline decoration-blue-400/30">Class:</span> {profile.class}</span>
              <span className="flex items-center gap-1"><span className="text-purple-400 font-semibold underline decoration-purple-400/30">Board:</span> {profile.board}</span>
            </div>
            
            {/* Badges Display */}
            {profile.badges && profile.badges.length > 0 && (
              <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-4">
                {profile.badges.map((badge, idx) => (
                  <motion.div 
                    initial={{ scale: 0 }} 
                    animate={{ scale: 1 }} 
                    key={idx} 
                    className="flex items-center gap-2 bg-yellow-400/10 border border-yellow-400/30 px-3 py-1.5 rounded-full"
                  >
                    <Award className="w-4 h-4 text-yellow-500" />
                    <span className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
                      {badge.type} {badge.count > 1 && `x${badge.count}`}
                    </span>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition-all text-sm font-medium"
          >
            <Edit2 className="w-4 h-4" />
            Edit Profile
          </button>
        </div>
      </GlassCard>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {isEditing && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditing(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md glass-card p-8 border-blue-500/30"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Edit Profile</h2>
                <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-white/10 rounded-lg"><X className="w-6 h-6" /></button>
              </div>

              <div className="flex flex-col items-center mb-6">
                <div className="relative w-24 h-24 rounded-full bg-white/10 flex flex-col items-center justify-center overflow-hidden border-2 border-dashed border-white/20 group cursor-pointer transition-colors hover:border-blue-400">
                  {editForm.photo ? (
                    <>
                      <img src={editForm.photo} alt="Avatar" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center">
                        <Camera className="w-6 h-6 text-white" />
                      </div>
                    </>
                  ) : (
                    <>
                      <Camera className="w-8 h-8 text-gray-400 mb-1 group-hover:text-blue-400 transition-colors" />
                      <span className="text-[10px] text-gray-400 group-hover:text-blue-400 transition-colors">Add Photo</span>
                    </>
                  )}
                  <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = () => setEditForm(prev => ({ ...prev, photo: reader.result as string }));
                      reader.readAsDataURL(file);
                    }
                  }} />
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm text-gray-400 ml-1">Name</label>
                  <input
                    className="input-field"
                    value={editForm.name}
                    onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-gray-400 ml-1">Class</label>
                  <select
                    className="input-field appearance-none bg-[#0a0f1e]"
                    value={editForm.class}
                    onChange={e => setEditForm({ ...editForm, class: e.target.value })}
                  >
                    {[6, 7, 8, 9, 10, 11, 12].map(c => <option key={c} value={c}>Class {c}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-gray-400 ml-1">Board</label>
                    <select
                      className="input-field appearance-none bg-[#0a0f1e]"
                      value={editForm.board}
                      onChange={e => setEditForm({ ...editForm, board: e.target.value })}
                    >
                      {['CBSE', 'Matric', 'ICSE'].map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-gray-400 ml-1">Gender</label>
                    <select
                      className="input-field appearance-none bg-[#0a0f1e]"
                      value={editForm.gender || "Male"}
                      onChange={e => setEditForm({ ...editForm, gender: e.target.value })}
                    >
                      {['Male', 'Female', 'Other'].map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>
                </div>

                <button
                  onClick={handleSaveProfile}
                  className="btn-primary w-full flex items-center justify-center gap-2 mt-4"
                >
                  <Check className="w-5 h-5" />
                  Save Changes
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Announcement Banner */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="glass-card flex items-center gap-4 py-4 px-6 border-blue-500/30 bg-blue-500/5"
      >
        <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse shrink-0" />
        <p className="text-blue-200 text-sm md:text-base font-medium">
          Announcement: Answer Book and Sample Paper of all Subjects will be launched soon.
        </p>
      </motion.div>

      {/* Feature Grid */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {features.map((feature) => (
          <Link key={feature.title} href={feature.href}>
            <motion.div variants={item}>
              <GlassCard hover className="h-full flex flex-col items-center text-center group cursor-pointer border-white/5 hover:border-blue-500/30 relative">
                <div className={cn("p-4 rounded-2xl mb-4 group-hover:scale-110 transition-transform duration-300 shadow-xl z-10", feature.bg)}>
                  <feature.icon className={cn("w-8 h-8", feature.color)} />
                </div>
                <h3 className="text-lg font-bold text-white mb-2 z-10">{feature.title}</h3>
                <p className="text-sm text-gray-400 z-10">{feature.description}</p>
              </GlassCard>
            </motion.div>
          </Link>
        ))}
      </motion.div>
    </div>
  );
}
