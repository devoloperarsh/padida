export type UserProfile = {
    name: string;
    class: string;
    board: string;
    gender?: string;
    photo?: string;
    badges?: Array<{ type: string; count: number }>;
};


export const getProfile = (): UserProfile => {
    if (typeof window === 'undefined') return { name: "jashir", class: "12", board: "CBSE", gender: "Male", badges: [] };
    const saved = localStorage.getItem('padida_profile');
    if (saved) return JSON.parse(saved);
    return { name: "jashir", class: "12", board: "CBSE", gender: "Male", badges: [] };
};


export const saveProfile = (profile: UserProfile) => {
    if (typeof window !== 'undefined') {
        localStorage.setItem('padida_profile', JSON.stringify(profile));
    }
};

export const getItems = (): any[] => {
    if (typeof window === 'undefined') return [];
    const saved = localStorage.getItem('padida_items');
    return saved ? JSON.parse(saved) : [];
};

export const saveItem = (item: any) => {
    if (typeof window !== 'undefined') {
        const items = getItems();
        const newItem = { ...item, id: Date.now().toString(), date: new Date().toISOString() };
        localStorage.setItem('padida_items', JSON.stringify([newItem, ...items]));
    }
};

export const addBadge = (type: string) => {
    if (typeof window !== 'undefined') {
        const profile = getProfile();
        if (!profile.badges) profile.badges = [];
        const existing = profile.badges.find(b => b.type === type);
        if (existing) {
            existing.count += 1;
        } else {
            profile.badges.push({ type, count: 1 });
        }
        saveProfile(profile);
    }
};

