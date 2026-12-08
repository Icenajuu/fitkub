import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Zap, Flame, Trophy, LogOut, Menu, X, AlertCircle, CheckCircle2,
  Sparkles, ArrowRight, Play, Dumbbell, Utensils, TrendingUp, Clock,
  ChevronRight, Star, Eye, EyeOff, RefreshCw, Lock, Calendar, Check,
  Plus, Search, Volume2, VolumeX, Pause, RotateCcw, Info, Droplets,
  Trash2, Send, Heart, MessageSquare, Flag, Shield, Database, Image as ImageIcon, Link2,
  Camera, ScanLine, SwitchCamera, FileSearch
} from 'lucide-react';

const SUPABASE_CONFIG = {
  url: '',
  anonKey: ''
};
const isSupabaseConfigured = Boolean(SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey);

const getLocalDateString = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const safeLoadStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
};

const renderFormattedText = (text) => {
  if (!text) return null;
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx} className="font-bold text-white">{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
};

const INITIAL_CHALLENGES = [
  { id: 'ch-1', type: 'Daily', title: 'Active 30 Minutes', desc: 'ออกกำลังกายสะสมวันนี้ให้ครบ 30 นาที', target: 30, unit: 'นาที', xp: 100 },
  { id: 'ch-2', type: 'Daily', title: 'Hydration Goal', desc: 'ดื่มน้ำวันนี้ให้ครบ 2,500 ml', target: 2500, unit: 'ml', xp: 80 },
  { id: 'ch-3', type: 'Weekly', title: '3x Weekly Warrior', desc: 'ฝึกสำเร็จอย่างน้อย 3 ครั้งในสัปดาห์นี้', target: 3, unit: 'ครั้ง', xp: 250 }
];

const INITIAL_COMMUNITY_POSTS = [
  {
    id: 'post-1',
    userId: 'admin-1',
    authorName: 'FITKUB Admin',
    authorHandle: '@admin',
    authorLevel: 5,
    avatar: '🛡️',
    avatarImage: null,
    avatarFrame: 'frame-champion',
    createdAt: Date.now() - 2 * 60 * 60 * 1000,
    timestamp: '2 ชั่วโมงที่แล้ว',
    tag: 'Milestone',
    content: 'ยินดีต้อนรับนักกีฬา FITKUB ทุกคน! อย่าลืมอัปโหลดรูปโปรไฟล์และปลดล็อกกรอบรูปสวยๆ ในหน้าจัดการโปรไฟล์กันนะครับ 🔥',
    image: null,
    likes: ['admin-1'],
    comments: [{ id: 'c-1', userId: 'admin-1', author: 'FITKUB Admin', text: 'สู้ไปด้วยกันครับทุกคน!' }],
    reportedBy: [],
    reports: 0
  }
];

const EXERCISE_DIAGRAMS = {
  'ex-1': {
    label: 'BARBELL BENCH PRESS • CHEST FOCUS',
    accent: '#B6F542',
    cues: ['นอนราบหลังติดเบาะ', 'ดันบาร์ขึ้นเหนือกลางอก', 'กางศอกทำมุม 45°'],
    render: () => (
      <svg viewBox="0 0 400 200" className="w-full h-full">
        <defs>
          <linearGradient id="bg-ex1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0E1216" />
            <stop offset="100%" stopColor="#181F26" />
          </linearGradient>
        </defs>
        <rect width="400" height="200" fill="url(#bg-ex1)" />
        <line x1="20" y1="172" x2="380" y2="172" stroke="#2D353F" strokeWidth="2" />
        <rect x="115" y="122" width="165" height="12" rx="6" fill="#28303A" />
        <line x1="140" y1="134" x2="140" y2="172" stroke="#3B4654" strokeWidth="5" strokeLinecap="round" />
        <line x1="255" y1="134" x2="255" y2="172" stroke="#3B4654" strokeWidth="5" strokeLinecap="round" />
        <circle cx="132" cy="112" r="13" fill="#CBD5E1" />
        <path d="M145 117 L225 117 L265 152 L292 170" fill="none" stroke="#E2E8F0" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="182" cy="117" r="9" fill="#B6F542" fillOpacity="0.35" stroke="#B6F542" strokeWidth="2.5" />
        <path d="M184 117 L176 82 L198 62" fill="none" stroke="#B6F542" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M202 117 L212 82 L198 62" fill="none" stroke="#B6F542" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="125" y1="62" x2="270" y2="62" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
        <rect x="132" y="48" width="10" height="28" rx="3" fill="#B6F542" />
        <rect x="253" y="48" width="10" height="28" rx="3" fill="#B6F542" />
        <path d="M198 96 L198 72" stroke="#B6F542" strokeWidth="2.5" strokeDasharray="4 3" />
        <polygon points="198,67 193,75 203,75" fill="#B6F542" />
      </svg>
    )
  },
  'ex-2': {
    label: 'PUSH-UPS • CHEST & TRICEPS',
    accent: '#B6F542',
    cues: ['ลำตัวตรงเป็นเส้นเดียว', 'ลดอกลงเกือบแตะพื้น', 'เกร็งแกนกลางลำตัว'],
    render: () => (
      <svg viewBox="0 0 400 200" className="w-full h-full">
        <defs>
          <linearGradient id="bg-ex2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0E1216" />
            <stop offset="100%" stopColor="#1A2118" />
          </linearGradient>
        </defs>
        <rect width="400" height="200" fill="url(#bg-ex2)" />
        <line x1="85" y1="88" x2="315" y2="152" stroke="#B6F542" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="6 4" />
        <line x1="20" y1="164" x2="380" y2="164" stroke="#2D353F" strokeWidth="2.5" />
        <circle cx="110" cy="96" r="12" fill="#CBD5E1" />
        <line x1="122" y1="102" x2="305" y2="154" stroke="#E2E8F0" strokeWidth="10" strokeLinecap="round" />
        <circle cx="135" cy="106" r="9" fill="#B6F542" fillOpacity="0.35" stroke="#B6F542" strokeWidth="2.5" />
        <path d="M136 106 L146 136 L136 164" fill="none" stroke="#B6F542" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="305" cy="154" r="5" fill="#B6F542" />
      </svg>
    )
  },
  'ex-3': {
    label: 'BARBELL BACK SQUAT • QUADS & GLUTES',
    accent: '#B6F542',
    cues: ['วางบาร์บนบ่าด้านหลัง', 'ดันสะโพกไปด้านหลัง', 'หลังตรง เข่าตามปลายเท้า'],
    render: () => (
      <svg viewBox="0 0 400 200" className="w-full h-full">
        <defs>
          <linearGradient id="bg-ex3" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0E1216" />
            <stop offset="100%" stopColor="#182028" />
          </linearGradient>
        </defs>
        <rect width="400" height="200" fill="url(#bg-ex3)" />
        <line x1="20" y1="172" x2="380" y2="172" stroke="#2D353F" strokeWidth="2.5" />
        <circle cx="212" cy="64" r="12" fill="#CBD5E1" />
        <line x1="206" y1="76" x2="178" y2="122" stroke="#E2E8F0" strokeWidth="10" strokeLinecap="round" />
        <line x1="178" y1="122" x2="226" y2="128" stroke="#B6F542" strokeWidth="10" strokeLinecap="round" />
        <line x1="226" y1="128" x2="215" y2="172" stroke="#E2E8F0" strokeWidth="9" strokeLinecap="round" />
        <circle cx="202" cy="78" r="7" fill="#B6F542" />
        <path d="M202 80 L216 98 L202 82" fill="none" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
        <path d="M160 98 L160 122" stroke="#B6F542" strokeWidth="2.5" strokeDasharray="4 3" />
        <polygon points="160,127 155,119 165,119" fill="#B6F542" />
      </svg>
    )
  },
  'ex-4': {
    label: 'BODYWEIGHT LUNGES • LEGS & BALANCE',
    accent: '#B6F542',
    cues: ['ก้าวเท้าไปข้างหน้า', 'เข่าหน้าและหลังงอ ~90°', 'ลำตัวตั้งตรง มั่นคง'],
    render: () => (
      <svg viewBox="0 0 400 200" className="w-full h-full">
        <defs>
          <linearGradient id="bg-ex4" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0E1216" />
            <stop offset="100%" stopColor="#1A2118" />
          </linearGradient>
        </defs>
        <rect width="400" height="200" fill="url(#bg-ex4)" />
        <line x1="20" y1="172" x2="380" y2="172" stroke="#2D353F" strokeWidth="2.5" />
        <circle cx="195" cy="52" r="12" fill="#CBD5E1" />
        <line x1="195" y1="64" x2="195" y2="118" stroke="#E2E8F0" strokeWidth="10" strokeLinecap="round" />
        <line x1="195" y1="118" x2="245" y2="122" stroke="#B6F542" strokeWidth="9" strokeLinecap="round" />
        <line x1="245" y1="122" x2="245" y2="172" stroke="#E2E8F0" strokeWidth="9" strokeLinecap="round" />
        <line x1="195" y1="118" x2="145" y2="154" stroke="#94A3B8" strokeWidth="8" strokeLinecap="round" />
        <line x1="145" y1="154" x2="125" y2="172" stroke="#94A3B8" strokeWidth="8" strokeLinecap="round" />
        <path d="M195 72 L212 96 L196 114" fill="none" stroke="#B6F542" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  },
  'ex-5': {
    label: 'DUMBBELL BENT-OVER ROW • BACK & LATS',
    accent: '#B6F542',
    cues: ['พับสะโพกโน้มตัว ~45°', 'หลังตรง ไม่โก่ง', 'ดึงศอกเข้าข้างลำตัว บีบสะบัก'],
    render: () => (
      <svg viewBox="0 0 400 200" className="w-full h-full">
        <defs>
          <linearGradient id="bg-ex5" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0E1216" />
            <stop offset="100%" stopColor="#181F26" />
          </linearGradient>
        </defs>
        <rect width="400" height="200" fill="url(#bg-ex5)" />
        <line x1="20" y1="172" x2="380" y2="172" stroke="#2D353F" strokeWidth="2.5" />
        <circle cx="242" cy="78" r="12" fill="#CBD5E1" />
        <line x1="232" y1="86" x2="165" y2="114" stroke="#E2E8F0" strokeWidth="10" strokeLinecap="round" />
        <circle cx="198" cy="100" r="9" fill="#B6F542" fillOpacity="0.35" stroke="#B6F542" strokeWidth="2.5" />
        <line x1="165" y1="114" x2="180" y2="145" stroke="#E2E8F0" strokeWidth="9" strokeLinecap="round" />
        <line x1="180" y1="145" x2="172" y2="172" stroke="#E2E8F0" strokeWidth="9" strokeLinecap="round" />
        <path d="M222 90 L205 118 L226 132" fill="none" stroke="#B6F542" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="218" y="130" width="18" height="9" rx="3" fill="#B6F542" />
      </svg>
    )
  },
  'ex-6': {
    label: 'OVERHEAD DUMBBELL PRESS • SHOULDERS',
    accent: '#B6F542',
    cues: ['เกร็งหน้าท้อง ไม่แอ่นหลัง', 'ดันดัมเบลขึ้นเหนือศีรษะ', 'ลดลงระดับหูอย่างช้าๆ'],
    render: () => (
      <svg viewBox="0 0 400 200" className="w-full h-full">
        <defs>
          <linearGradient id="bg-ex6" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0E1216" />
            <stop offset="100%" stopColor="#1A2118" />
          </linearGradient>
        </defs>
        <rect width="400" height="200" fill="url(#bg-ex6)" />
        <line x1="20" y1="172" x2="380" y2="172" stroke="#2D353F" strokeWidth="2.5" />
        <circle cx="200" cy="74" r="12" fill="#CBD5E1" />
        <line x1="200" y1="86" x2="200" y2="132" stroke="#E2E8F0" strokeWidth="10" strokeLinecap="round" />
        <line x1="200" y1="132" x2="184" y2="172" stroke="#E2E8F0" strokeWidth="9" strokeLinecap="round" />
        <line x1="200" y1="132" x2="216" y2="172" stroke="#E2E8F0" strokeWidth="9" strokeLinecap="round" />
        <circle cx="200" cy="88" r="8" fill="#B6F542" fillOpacity="0.35" stroke="#B6F542" strokeWidth="2.5" />
        <path d="M188 88 L172 60 L172 36" fill="none" stroke="#B6F542" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M212 88 L228 60 L228 36" fill="none" stroke="#B6F542" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="160" y="28" width="24" height="8" rx="3" fill="#B6F542" />
        <rect x="216" y="28" width="24" height="8" rx="3" fill="#B6F542" />
      </svg>
    )
  },
  'ex-7': {
    label: 'FOREARM PLANK • CORE STABILITY',
    accent: '#B6F542',
    cues: ['ข้อศอกอยู่ใต้หัวไหล่', 'ลำตัวตรง ไม่หย่อนหรือโด่ง', 'เกร็งหน้าท้อง หายใจสม่ำเสมอ'],
    render: () => (
      <svg viewBox="0 0 400 200" className="w-full h-full">
        <defs>
          <linearGradient id="bg-ex7" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0E1216" />
            <stop offset="100%" stopColor="#181F26" />
          </linearGradient>
        </defs>
        <rect width="400" height="200" fill="url(#bg-ex7)" />
        <line x1="20" y1="164" x2="380" y2="164" stroke="#2D353F" strokeWidth="2.5" />
        <circle cx="105" cy="112" r="11" fill="#CBD5E1" />
        <line x1="116" y1="116" x2="305" y2="146" stroke="#E2E8F0" strokeWidth="10" strokeLinecap="round" />
        <circle cx="205" cy="130" r="9" fill="#B6F542" fillOpacity="0.35" stroke="#B6F542" strokeWidth="2.5" />
        <path d="M132 119 L132 164 L168 164" fill="none" stroke="#B6F542" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="305" cy="146" r="5" fill="#B6F542" />
      </svg>
    )
  },
  'ex-8': {
    label: 'KETTLEBELL SWING • HIP DRIVE & CARDIO',
    accent: '#B6F542',
    cues: ['ดีดสะโพกไปข้างหน้า', 'แขนตึงทำหน้าที่เป็นสายคล้อง', 'เหวี่ยงเคตเทิลเบลระดับอก'],
    render: () => (
      <svg viewBox="0 0 400 200" className="w-full h-full">
        <defs>
          <linearGradient id="bg-ex8" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0E1216" />
            <stop offset="100%" stopColor="#1A2118" />
          </linearGradient>
        </defs>
        <rect width="400" height="200" fill="url(#bg-ex8)" />
        <line x1="20" y1="172" x2="380" y2="172" stroke="#2D353F" strokeWidth="2.5" />
        <circle cx="195" cy="66" r="12" fill="#CBD5E1" />
        <line x1="190" y1="78" x2="172" y2="118" stroke="#E2E8F0" strokeWidth="10" strokeLinecap="round" />
        <line x1="172" y1="118" x2="200" y2="144" stroke="#E2E8F0" strokeWidth="9" strokeLinecap="round" />
        <line x1="200" y1="144" x2="195" y2="172" stroke="#E2E8F0" strokeWidth="9" strokeLinecap="round" />
        <line x1="186" y1="84" x2="255" y2="76" stroke="#B6F542" strokeWidth="7" strokeLinecap="round" />
        <circle cx="264" cy="80" r="10" fill="#B6F542" />
        <path d="M220 135 Q275 115 264 76" fill="none" stroke="#B6F542" strokeWidth="2" strokeDasharray="4 3" />
      </svg>
    )
  },
  'ex-9': {
    label: 'DUMBBELL BICEP CURLS • BICEPS',
    accent: '#B6F542',
    cues: ['ล็อกข้อศอกให้นิ่งข้างลำตัว', 'พับแขนขึ้นจนสุดช่วง', 'ไม่เหวี่ยงลำตัวช่วยยก'],
    render: () => (
      <svg viewBox="0 0 400 200" className="w-full h-full">
        <defs>
          <linearGradient id="bg-ex9" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0E1216" />
            <stop offset="100%" stopColor="#181F26" />
          </linearGradient>
        </defs>
        <rect width="400" height="200" fill="url(#bg-ex9)" />
        <line x1="20" y1="172" x2="380" y2="172" stroke="#2D353F" strokeWidth="2.5" />
        <circle cx="195" cy="54" r="12" fill="#CBD5E1" />
        <line x1="195" y1="66" x2="195" y2="122" stroke="#E2E8F0" strokeWidth="10" strokeLinecap="round" />
        <line x1="195" y1="122" x2="182" y2="172" stroke="#E2E8F0" strokeWidth="9" strokeLinecap="round" />
        <line x1="195" y1="122" x2="208" y2="172" stroke="#E2E8F0" strokeWidth="9" strokeLinecap="round" />
        <path d="M195 72 L195 108 L224 84" fill="none" stroke="#B6F542" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="195" cy="92" r="7" fill="#B6F542" fillOpacity="0.4" stroke="#B6F542" strokeWidth="2" />
        <rect x="220" y="76" width="16" height="8" rx="3" fill="#B6F542" />
      </svg>
    )
  },
  'ex-10': {
    label: 'BURPEES • FULL BODY CONDITIONING',
    accent: '#B6F542',
    cues: ['ย่อตัววางมือบนพื้น', 'ถีบขาไปท่าแพลงก์ & ดึงกลับ', 'กระโดดตัวลอยขึ้นอย่างต่อเนื่อง'],
    render: () => (
      <svg viewBox="0 0 400 200" className="w-full h-full">
        <defs>
          <linearGradient id="bg-ex10" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0E1216" />
            <stop offset="100%" stopColor="#1A2118" />
          </linearGradient>
        </defs>
        <rect width="400" height="200" fill="url(#bg-ex10)" />
        <line x1="20" y1="176" x2="380" y2="176" stroke="#2D353F" strokeWidth="2.5" />
        <circle cx="200" cy="58" r="12" fill="#CBD5E1" />
        <line x1="200" y1="70" x2="200" y2="114" stroke="#E2E8F0" strokeWidth="10" strokeLinecap="round" />
        <path d="M192 74 L172 34" stroke="#B6F542" strokeWidth="7" strokeLinecap="round" />
        <path d="M208 74 L228 34" stroke="#B6F542" strokeWidth="7" strokeLinecap="round" />
        <line x1="200" y1="114" x2="180" y2="146" stroke="#E2E8F0" strokeWidth="9" strokeLinecap="round" />
        <line x1="200" y1="114" x2="220" y2="146" stroke="#E2E8F0" strokeWidth="9" strokeLinecap="round" />
        <path d="M255 120 L255 78" stroke="#B6F542" strokeWidth="2.5" strokeDasharray="4 3" />
        <polygon points="255,72 250,80 260,80" fill="#B6F542" />
      </svg>
    )
  }
};

const renderExerciseVisual = (ex) => {
  const diagram = EXERCISE_DIAGRAMS[ex?.id];
  if (diagram) {
    return (
      <div className="relative w-full h-full bg-[#0E1216] overflow-hidden">
        {diagram.render()}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          <span className="px-2.5 py-1 rounded-md bg-[#0B0D0F]/85 border border-[#B6F542]/30 text-[10px] font-bold tracking-wider text-[#B6F542] truncate">
            {diagram.label}
          </span>
        </div>
      </div>
    );
  }
  return (
    <div className="relative w-full h-full bg-[#0E1216] flex flex-col items-center justify-center p-4 text-center">
      <Dumbbell className="w-10 h-10 text-[#B6F542] mb-2" />
      <span className="text-xs font-bold text-white">{ex?.name}</span>
      <span className="text-[11px] text-gray-400">{ex?.muscle} • {ex?.equipment}</span>
    </div>
  );
};

const INITIAL_EXERCISES = [
  {
    id: 'ex-1',
    name: 'Barbell Bench Press',
    nameTh: 'ดันบาร์เบลบนม้านั่งราบ',
    muscle: 'Chest',
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    sets: '4 เซต',
    reps: '8-12 ครั้ง',
    caloriesPerSet: 18,
    image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=800&q=80',
    steps: [
      'นอนราบบนม้านั่ง เท้าวางมั่นคงบนพื้น แอ่นหลังเล็กน้อยตามธรรมชาติ',
      'จับบาร์เบลกว้างกว่าช่วงหัวไหล่เล็กน้อย ยกบาร์ออกจากแร็คให้อยู่เหนือหน้าอก',
      'หายใจเข้า ค่อยๆ ลดบาร์ลงมาแตะบริเวณกลางหน้าอกอย่างควบคุม',
      'หายใจออก ดันบาร์กลับขึ้นสู่จุดเริ่มต้นจนแขนเกือบตึง'
    ],
    tips: 'บีบสะบักเข้าหากันตลอดการเคลื่อนไหวเพื่อป้องกันการบาดเจ็บหัวไหล่'
  },
  {
    id: 'ex-2',
    name: 'Push-Ups',
    nameTh: 'วิดพื้นมาตรฐาน',
    muscle: 'Chest',
    equipment: 'Bodyweight',
    difficulty: 'Beginner',
    sets: '3 เซต',
    reps: '12-20 ครั้ง',
    caloriesPerSet: 12,
    image: 'https://images.unsplash.com/photo-1598971639058-fab3c3109a00?auto=format&fit=crop&w=800&q=80',
    steps: [
      'ตั้งท่าแพลงก์ วางมือบนพื้นกว้างกว่าหัวไหล่เล็กน้อย ลำตัวตรงเป็นเส้นเดียว',
      'เกร็งหน้าท้องและสะโพก ลดหน้าอกลงจนเกือบแตะพื้น กางศอกทำมุม 45 องศา',
      'ออกแรงดันพื้นกลับขึ้นมาสู่ท่าเริ่มต้น'
    ],
    tips: 'ไม่ปล่อยให้สะโพกตกหรือโด่งจนเกินไป'
  },
  {
    id: 'ex-3',
    name: 'Barbell Back Squat',
    nameTh: 'สควอทแบกบาร์เบล',
    muscle: 'Legs',
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    sets: '4 เซต',
    reps: '8-10 ครั้ง',
    caloriesPerSet: 25,
    image: 'https://images.unsplash.com/photo-1566241440091-ec10de8db2e1?auto=format&fit=crop&w=800&q=80',
    steps: [
      'วางบาร์บนกล้ามเนื้อบ่าด้านหลัง ยืนแยกเท้ากว้างเท่าหัวไหล่ ปลายเท้าเปิดออกเล็กน้อย',
      'สูดลมหายใจเข้า เกร็งแกนกลางลำตัว ดันสะโพกไปด้านหลังแล้วย่อเข่าลง',
      'ย่อลงจนต้นขาขนานกับพื้นหรือต่ำกว่าเล็กน้อย โดยให้เข่าชี้ไปทางเดียวกับปลายเท้า',
      'ดันส้นเท้าขึ้นกลับสู่ท่ายืนตรง พร้อมหายใจออก'
    ],
    tips: 'รักษาแนวกระดูกสันหลังให้ตรงและมองตรงไปข้างหน้าเสมอ'
  },
  {
    id: 'ex-4',
    name: 'Bodyweight Lunges',
    nameTh: 'ก้าวขาแล้วย่อตัว',
    muscle: 'Legs',
    equipment: 'Bodyweight',
    difficulty: 'Beginner',
    sets: '3 เซต',
    reps: '12 ครั้ง/ข้าง',
    caloriesPerSet: 15,
    image: 'https://images.unsplash.com/photo-1434608519344-49d77a699e1d?auto=format&fit=crop&w=800&q=80',
    steps: [
      'ยืนตัวตรง เท้าชิด มือเท้าเอวหรือประสานไว้ด้านหน้า',
      'ก้าวเท้าขวาไปข้างหน้า ย่อตัวลงจนเข่าทั้งสองข้างทำมุมประมาณ 90 องศา',
      'เข่าหลังเกือบแตะพื้น เข่าหน้าไม่เลยปลายเท้ามากเกินไป',
      'ถีบส้นเท้าหน้ากลับสู่ท่ายืนตรง แล้วสลับข้าง'
    ],
    tips: 'รักษาสมดุลลำตัวให้ตั้งตรง ไม่โน้มตัวไปข้างหน้า'
  },
  {
    id: 'ex-5',
    name: 'Dumbbell Bent-Over Row',
    nameTh: 'ดึงดัมเบลก้มตัวสร้างกล้ามหลัง',
    muscle: 'Back',
    equipment: 'Dumbbells',
    difficulty: 'Beginner',
    sets: '4 เซต',
    reps: '10-12 ครั้ง',
    caloriesPerSet: 16,
    image: 'https://images.unsplash.com/photo-1603287681836-b174ce5074c2?auto=format&fit=crop&w=800&q=80',
    steps: [
      'ถือดัมเบลทั้งสองมือ พับสะโพกโน้มตัวไปข้างหน้าประมาณ 45 องศา หลังตรง',
      'ปล่อยแขนลงตรงตามแรงโน้มถ่วง',
      'ดึงดัมเบลขึ้นมาข้างลำตัว โดยดึงศอกไปด้านหลังและบีบสะบักเข้าหากัน',
      'ค่อยๆ ลดดัมเบลลงอย่างช้าๆ'
    ],
    tips: 'ใช้แรงจากกล้ามเนื้อหลังและสะบัก ไม่กระชากด้วยท่อนแขน'
  },
  {
    id: 'ex-6',
    name: 'Overhead Dumbbell Press',
    nameTh: 'ดันดัมเบลเหนือศีรษะ',
    muscle: 'Shoulders',
    equipment: 'Dumbbells',
    difficulty: 'Beginner',
    sets: '3 เซต',
    reps: '10-12 ครั้ง',
    caloriesPerSet: 14,
    image: 'https://images.unsplash.com/photo-1581009137042-c552e485697a?auto=format&fit=crop&w=800&q=80',
    steps: [
      'นั่งหลังตรงหรือยืนถือดัมเบลระดับหัวไหล่ หันฝ่ามือไปด้านหน้า',
      'เกร็งหน้าท้อง ดันดัมเบลขึ้นเหนือศีรษะจนแขนเกือบตึง',
      'ค่อยๆ ลดดัมเบลลงกลับมาที่ระดับหูอย่างควบคุม'
    ],
    tips: 'ระวังไม่แอ่นหลังส่วนล่างขณะดันน้ำหนักขึ้น'
  },
  {
    id: 'ex-7',
    name: 'Forearm Plank',
    nameTh: 'แพลงก์เกร็งแกนกลางลำตัว',
    muscle: 'Core',
    equipment: 'Bodyweight',
    difficulty: 'Beginner',
    sets: '3 เซต',
    reps: '45-60 วินาที',
    caloriesPerSet: 10,
    image: 'https://images.unsplash.com/photo-1566241142559-40e1dab266c6?auto=format&fit=crop&w=800&q=80',
    steps: [
      'นอนคว่ำ วางข้อศอกตั้งฉากกับพื้นให้อยู่ใต้หัวไหล่พอดี',
      'ยกสะโพกขึ้นให้ศีรษะ หลัง สะโพก และส้นเท้าอยู่ในแนวเส้นตรง',
      'เกร็งหน้าท้องและก้นค้างไว้ หายใจเข้าออกสม่ำเสมอ'
    ],
    tips: 'อย่ากลั้นหายใจ และอย่าให้หลังส่วนล่างแอ่น'
  },
  {
    id: 'ex-8',
    name: 'Kettlebell Swing',
    nameTh: 'เหวี่ยงเคตเทิลเบลเบิร์นไขมัน',
    muscle: 'Full Body',
    equipment: 'Kettlebell',
    difficulty: 'Intermediate',
    sets: '4 เซต',
    reps: '15-20 ครั้ง',
    caloriesPerSet: 24,
    image: 'https://images.unsplash.com/photo-1517963879433-6ad2b056d712?auto=format&fit=crop&w=800&q=80',
    steps: [
      'ยืนแยกเท้ากว้างกว่าไหล่เล็กน้อย จับหูเคตเทิลเบลด้วยสองมือ',
      'พับสะโพกไปด้านหลัง ลอดเคตเทิลเบลระหว่างขา',
      'ดีดสะโพกไปข้างหน้าอย่างมีพลังเพื่อส่งแรงเหวี่ยงเคตเทิลเบลขึ้นระดับอก',
      'ควบคุมจังหวะลงและทำต่อเนื่อง'
    ],
    tips: 'แรงส่งมาจากสะโพกและต้นขาด้านหลัง ไม่ใช่การยกด้วยหัวไหล่'
  },
  {
    id: 'ex-9',
    name: 'Dumbbell Bicep Curls',
    nameTh: 'พับแขนยกดัมเบลหน้าแขน',
    muscle: 'Arms',
    equipment: 'Dumbbells',
    difficulty: 'Beginner',
    sets: '3 เซต',
    reps: '12-15 ครั้ง',
    caloriesPerSet: 10,
    image: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=800&q=80',
    steps: [
      'ยืนตัวตรง ถือดัมเบลข้างลำตัว หันฝ่ามือไปด้านหน้า',
      'ล็อกข้อศอกให้นิ่งข้างลำตัว พับแขนยกดัมเบลขึ้นมาหาหัวไหล่',
      'เกร็งหน้าแขนค้างไว้ 1 วินาที แล้วค่อยๆ ลดลง'
    ],
    tips: 'ไม่เหวี่ยงลำตัวช่วยยกน้ำหนัก'
  },
  {
    id: 'ex-10',
    name: 'Burpees',
    nameTh: 'เบอร์พีเผาผลาญขั้นสุด',
    muscle: 'Full Body',
    equipment: 'Bodyweight',
    difficulty: 'Advanced',
    sets: '4 เซต',
    reps: '12-15 ครั้ง',
    caloriesPerSet: 28,
    image: 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=800&q=80',
    steps: [
      'เริ่มจากท่ายืน ย่อตัววางมือบนพื้น',
      'กระโดดถีบขาไปด้านหลังให้อยู่ในท่าแพลงก์ วิดพื้น 1 ครั้ง',
      'กระโดดดึงขากลับมาด้านหน้า แล้วกระโดดตัวลอยขึ้นพร้อมชูมือเหนือศีรษะ'
    ],
    tips: 'ลงพื้นด้วยปลายเท้าอย่างนุ่มนวลเพื่อลดแรงกระแทก'
  }
];

const INITIAL_PROGRAMS = [
  {
    id: 'prog-1',
    title: 'Zero to Hero: Full Body Starter',
    titleTh: 'เริ่มต้นปั้นหุ่นฟิตทั่วร่าง 4 สัปดาห์',
    category: 'Beginner',
    tags: ['Beginner', 'Full Body', 'Home Workout'],
    difficulty: 'Beginner',
    durationMinutes: 30,
    daysPerWeek: 3,
    estimatedCalories: 240,
    xpReward: 150,
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80',
    description: 'โปรแกรมออกแบบพิเศษสำหรับผู้เริ่มต้น สร้างพื้นฐานความแข็งแรง ระบบหายใจ และความยืดหยุ่น โดยใช้น้ำหนักตัวเป็นหลัก ทำได้ที่บ้าน',
    exercises: [
      { exerciseId: 'ex-2', sets: 3, reps: '12 ครั้ง', restSec: 45 },
      { exerciseId: 'ex-4', sets: 3, reps: '12 ครั้ง/ข้าง', restSec: 45 },
      { exerciseId: 'ex-7', sets: 3, reps: '45 วินาที', restSec: 30 },
      { exerciseId: 'ex-9', sets: 3, reps: '12 ครั้ง', restSec: 45 }
    ]
  },
  {
    id: 'prog-2',
    title: 'Hypertrophy Pro: Muscle Builder',
    titleTh: 'สร้างกล้ามเนื้อคมชัดสไตล์นักกีฬา',
    category: 'Muscle Building',
    tags: ['Intermediate', 'Muscle Building', 'Gym Workout', 'Strength Training'],
    difficulty: 'Intermediate',
    durationMinutes: 50,
    daysPerWeek: 4,
    estimatedCalories: 410,
    xpReward: 250,
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80',
    description: 'เน้นการเพิ่มขนาดกล้ามเนื้อ (Hypertrophy) ด้วยท่า Compound หลัก ผสานการควบคุมจังหวะยกเพื่อกระตุ้นเส้นใยกล้ามเนื้อสูงสุด',
    exercises: [
      { exerciseId: 'ex-1', sets: 4, reps: '10 ครั้ง', restSec: 90 },
      { exerciseId: 'ex-3', sets: 4, reps: '8 ครั้ง', restSec: 90 },
      { exerciseId: 'ex-5', sets: 4, reps: '12 ครั้ง', restSec: 60 },
      { exerciseId: 'ex-6', sets: 3, reps: '10 ครั้ง', restSec: 60 }
    ]
  },
  {
    id: 'prog-3',
    title: 'Neon Shred: High-Intensity Fat Loss',
    titleTh: 'เบิร์นไขมันเร่งด่วน ปลุกพลังเมตาบอลิซึม',
    category: 'Fat Loss',
    tags: ['Advanced', 'Fat Loss', 'Cardio', 'Full Body'],
    difficulty: 'Advanced',
    durationMinutes: 35,
    daysPerWeek: 5,
    estimatedCalories: 460,
    xpReward: 300,
    image: 'https://images.unsplash.com/photo-1549060279-7e168fcee0c2?auto=format&fit=crop&w=900&q=80',
    description: 'การฝึกแบบเข้มข้นสูงสลับช่วงพักสั้น กระตุ้น Afterburn Effect ให้ร่างกายเผาผลาญแคลอรีต่อเนื่องแม้หลังจบการฝึก',
    exercises: [
      { exerciseId: 'ex-10', sets: 4, reps: '15 ครั้ง', restSec: 30 },
      { exerciseId: 'ex-8', sets: 4, reps: '20 ครั้ง', restSec: 30 },
      { exerciseId: 'ex-2', sets: 4, reps: '15 ครั้ง', restSec: 30 },
      { exerciseId: 'ex-7', sets: 3, reps: '60 วินาที', restSec: 30 }
    ]
  },
  {
    id: 'prog-4',
    title: 'Dumbbell Home Powerhouse',
    titleTh: 'ปั้นหุ่นแกร่งที่บ้านด้วยดัมเบลคู่เดียว',
    category: 'Home Workout',
    tags: ['Intermediate', 'Home Workout', 'Strength Training'],
    difficulty: 'Intermediate',
    durationMinutes: 40,
    daysPerWeek: 4,
    estimatedCalories: 320,
    xpReward: 200,
    image: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=900&q=80',
    description: 'ไม่ต้องง้อยิมใหญ่ แค่มีดัมเบลคู่เดียวก็สร้างกล้ามเนื้ออก หลัง ไหล่ และแขนได้อย่างสมส่วนและแข็งแรง',
    exercises: [
      { exerciseId: 'ex-5', sets: 4, reps: '12 ครั้ง', restSec: 60 },
      { exerciseId: 'ex-6', sets: 4, reps: '10 ครั้ง', restSec: 60 },
      { exerciseId: 'ex-9', sets: 3, reps: '12 ครั้ง', restSec: 45 },
      { exerciseId: 'ex-4', sets: 3, reps: '12 ครั้ง/ข้าง', restSec: 45 }
    ]
  }
];

const INITIAL_USERS = [
  {
    id: 'admin-1',
    fullName: 'FITKUB Admin',
    username: 'admin',
    email: 'admin@fitkub.io',
    password: 'Admin@2026!',
    dob: '1995-05-15',
    initialWeight: 72,
    height: 176,
    role: 'admin',
    status: 'active',
    avatar: '🛡️',
    avatarImage: null,
    avatarFrame: 'frame-champion',
    experience: 'Advanced',
    goal: 'Strength Training',
    equipment: 'Full Gym',
    availableDays: 5,
    xp: 1250,
    streak: 7,
    calorieTarget: 2400,
    proteinTarget: 145,
    carbsTarget: 260,
    fatTarget: 75,
    waterTarget: 2520,
    savedPlans: ['prog-2', 'prog-3'],
    workoutHistory: [
      { id: 'wh-admin-1', programId: 'prog-2', programTitle: 'Hypertrophy Pro: Muscle Builder', date: getLocalDateString(-2), duration: 50, calories: 410, xp: 250 },
      { id: 'wh-admin-2', programId: 'prog-3', programTitle: 'Neon Shred: High-Intensity Fat Loss', date: getLocalDateString(-1), duration: 35, calories: 460, xp: 300 }
    ],
    nutritionLogs: [],
    waterLogs: { [getLocalDateString()]: 1500 },
    weightLogs: [
      { date: getLocalDateString(-14), weight: 73.5 },
      { date: getLocalDateString(-7), weight: 72.8 },
      { date: getLocalDateString(), weight: 72.0 }
    ],
    personalRecords: [
      { id: 'pr-1', exercise: 'Barbell Bench Press', weight: 90, reps: 8, date: getLocalDateString(-3) }
    ],
    unlockedAchievements: ['ach-first', 'ach-streak7', 'ach-lifter'],
    claimedChallenges: [],
    following: [],
    leaderboardOptIn: true,
    publicProfileEnabled: true,
    dailyGoals: [
      { id: 'dg-1', text: 'ออกกำลังกายอย่างน้อย 30 นาที', done: false },
      { id: 'dg-2', text: 'ดื่มน้ำให้ครบ 2,520 ml', done: false }
    ]
  },
  {
    id: 'user-demo',
    fullName: 'ธนากร สายฟิต',
    username: 'thanakorn_fit',
    email: 'demo@fitkub.io',
    password: 'Demo@2026!',
    dob: '1999-08-20',
    initialWeight: 68,
    height: 172,
    role: 'user',
    status: 'active',
    avatar: '⚡',
    avatarImage: null,
    avatarFrame: 'frame-neon',
    experience: 'Intermediate',
    goal: 'Muscle Building',
    equipment: 'Dumbbells',
    availableDays: 4,
    xp: 480,
    streak: 3,
    calorieTarget: 2240,
    proteinTarget: 122,
    carbsTarget: 252,
    fatTarget: 62,
    waterTarget: 2380,
    savedPlans: ['prog-1', 'prog-4'],
    workoutHistory: [
      { id: 'wh-demo-1', programId: 'prog-1', programTitle: 'Zero to Hero: Full Body Starter', date: getLocalDateString(-2), duration: 30, calories: 240, xp: 150 },
      { id: 'wh-demo-2', programId: 'prog-4', programTitle: 'Dumbbell Home Powerhouse', date: getLocalDateString(-1), duration: 40, calories: 320, xp: 200 }
    ],
    nutritionLogs: [],
    waterLogs: { [getLocalDateString()]: 1000 },
    weightLogs: [
      { date: getLocalDateString(-10), weight: 69.2 },
      { date: getLocalDateString(-5), weight: 68.5 },
      { date: getLocalDateString(), weight: 68.0 }
    ],
    personalRecords: [],
    unlockedAchievements: ['ach-first'],
    claimedChallenges: [],
    following: ['admin-1'],
    leaderboardOptIn: true,
    publicProfileEnabled: true,
    dailyGoals: [
      { id: 'dg-1', text: 'ออกกำลังกายอย่างน้อย 30 นาที', done: false },
      { id: 'dg-2', text: 'ดื่มน้ำให้ครบ 2,380 ml', done: false }
    ]
  }
];

const FOOD_PRESETS = [
  { name: 'อกไก่ย่างพริกไทยดำ + ข้าวกล้อง', calories: 420, protein: 42, carbs: 45, fat: 7 },
  { name: 'ไข่ต้ม 2 ฟอง + ขนมปังโฮลวีต 2 แผ่น', calories: 290, protein: 18, carbs: 32, fat: 10 },
  { name: 'เวย์โปรตีน 1 สกู๊ป + กล้วยหอม 1 ลูก', calories: 225, protein: 25, carbs: 27, fat: 2 },
  { name: 'สเต็กปลาแซลมอนย่าง + สลัดผักรวม', calories: 480, protein: 36, carbs: 14, fat: 28 },
  { name: 'ข้าวกะเพราอกไก่ไม่หนัง ไข่ดาวน้ำ', calories: 460, protein: 38, carbs: 52, fat: 9 },
  { name: 'กรีกโยเกิร์ต + อัลมอนด์ + เบอร์รีรวม', calories: 240, protein: 17, carbs: 20, fat: 9 }
];

const ACHIEVEMENTS_LIST = [
  { id: 'ach-first', title: 'First Workout', titleTh: 'ก้าวแรกสู่นักกีฬา', desc: 'ออกกำลังกายสำเร็จครั้งแรก', xp: 100, icon: '⚡' },
  { id: 'ach-streak7', title: '7 Days Streak', titleTh: 'วินัยเหล็ก 7 วันติด', desc: 'ออกกำลังกายต่อเนื่อง 7 วัน', xp: 300, icon: '🔥' },
  { id: 'ach-master', title: 'Workout Master', titleTh: 'จอมยุทธ์แห่งยิม', desc: 'ฝึกสำเร็จครบ 10 โปรแกรม', xp: 500, icon: '🏆' },
  { id: 'ach-consistency', title: 'Consistency Champion', titleTh: 'แชมป์ความสม่ำเสมอ', desc: 'อัปเดตน้ำหนักหรือสถิติ 5 ครั้ง', xp: 200, icon: '📈' },
  { id: 'ach-hydration', title: 'Hydration Hero', titleTh: 'ฮีโร่สายดื่มน้ำ', desc: 'ดื่มน้ำครบเป้าหมาย 2,500 ml/วัน', xp: 150, icon: '💧' },
  { id: 'ach-lifter', title: 'Heavy Lifter', titleTh: 'จอมพลังทำลายสถิติ', desc: 'บันทึกสถิติ Personal Record (PR)', xp: 250, icon: '🏋️' }
];

const AVATAR_FRAMES = [
  {
    id: 'frame-default',
    name: 'Classic Obsidian',
    unlockHint: 'ปลดล็อกเริ่มต้นสำหรับสมาชิกทุกคน',
    badge: '',
    ringClass: 'ring-2 ring-white/20',
    isUnlocked: () => true
  },
  {
    id: 'frame-neon',
    name: 'Neon Volt Starter',
    unlockHint: 'ทำภารกิจ First Workout (ออกกำลังกายสำเร็จครั้งแรก)',
    badge: '⚡',
    ringClass: 'ring-[3px] ring-[#B6F542] shadow-[0_0_16px_rgba(182,245,66,0.55)]',
    isUnlocked: (u) => u?.role === 'admin' || (u?.unlockedAchievements || []).includes('ach-first') || (u?.workoutHistory?.length || 0) >= 1
  },
  {
    id: 'frame-aqua',
    name: 'Hydration Crystal',
    unlockHint: 'ทำภารกิจ Hydration Hero (ดื่มน้ำครบเป้าหมายรายวัน)',
    badge: '💧',
    ringClass: 'ring-[3px] ring-sky-400 shadow-[0_0_16px_rgba(56,189,248,0.55)]',
    isUnlocked: (u) => u?.role === 'admin' || (u?.unlockedAchievements || []).includes('ach-hydration')
  },
  {
    id: 'frame-inferno',
    name: 'Inferno 7-Day Streak',
    unlockHint: 'ทำภารกิจ 7 Days Streak (ฝึกต่อเนื่อง 7 วันติด)',
    badge: '🔥',
    ringClass: 'ring-[3px] ring-orange-500 shadow-[0_0_18px_rgba(249,115,22,0.65)]',
    isUnlocked: (u) => u?.role === 'admin' || (u?.unlockedAchievements || []).includes('ach-streak7') || (u?.streak || 0) >= 7
  },
  {
    id: 'frame-titan',
    name: 'Heavy Lifter Steel',
    unlockHint: 'ทำภารกิจ Heavy Lifter (บันทึกสถิติ Personal Record)',
    badge: '🏋️',
    ringClass: 'ring-[3px] ring-purple-400 shadow-[0_0_18px_rgba(192,132,252,0.6)]',
    isUnlocked: (u) => u?.role === 'admin' || (u?.unlockedAchievements || []).includes('ach-lifter') || (u?.personalRecords?.length || 0) >= 1
  },
  {
    id: 'frame-champion',
    name: 'Grand Master Gold',
    unlockHint: 'ปลดล็อกเมื่อถึง Level 5 หรือจบภารกิจ Workout Master',
    badge: '👑',
    ringClass: 'ring-[3px] ring-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.7)]',
    isUnlocked: (u) => u?.role === 'admin' || (u?.unlockedAchievements || []).includes('ach-master') || Math.floor((u?.xp || 0) / 250) + 1 >= 5
  }
];

function UserAvatarDisplay({ user, avatarOverride, photoOverride, frameIdOverride, sizeClass = 'w-11 h-11 text-sm', showBadge = true }) {
  const frameId = frameIdOverride || user?.avatarFrame || 'frame-default';
  const frame = AVATAR_FRAMES.find(f => f.id === frameId) || AVATAR_FRAMES[0];
  const photo = photoOverride !== undefined ? photoOverride : user?.avatarImage;
  const label = avatarOverride !== undefined ? avatarOverride : (user?.avatar || 'FK');

  return (
    <div className={`relative inline-flex items-center justify-center rounded-2xl bg-[#B6F542] text-[#0B0D0F] font-black shrink-0 ${sizeClass} ${frame.ringClass}`}>
      {photo ? (
        <img src={photo} alt={user?.fullName || 'Profile'} className="w-full h-full object-cover rounded-2xl" />
      ) : (
        <span>{label}</span>
      )}
      {showBadge && frame.badge && (
        <span className="absolute -bottom-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#0B0D0F] border border-white/20 text-[10px] flex items-center justify-center shadow">
          {frame.badge}
        </span>
      )}
    </div>
  );
}

// ============================================================================
// 1. LANDING PAGE (REAL STATS FROM DATABASE)
// ============================================================================
function LandingPage({ users, programs, exercises, posts, navigateTo }) {
  const totalCompletedWorkouts = useMemo(
    () => users.reduce((sum, u) => sum + (u.workoutHistory?.length || 0), 0),
    [users]
  );
  const totalTrainingMinutes = useMemo(
    () => users.reduce((sum, u) => sum + (u.workoutHistory || []).reduce((s, w) => s + (w.duration || 0), 0), 0),
    [users]
  );

  return (
    <div className="space-y-20 pb-16">
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#B6F542]/15 border border-[#B6F542]/40 text-xs font-extrabold text-[#B6F542]">
              <Sparkles className="w-3.5 h-3.5" /> BUILD YOUR BODY. LEVEL UP YOUR LIFE.
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08]">
              YOUR FITNESS JOURNEY <span className="text-[#B6F542]">STARTS HERE</span>
            </h1>
            <p className="text-base sm:text-lg text-gray-300 max-w-2xl leading-relaxed">
              แพลตฟอร์ม Fitness Technology ครบวงจรสำหรับคนยุคใหม่ วางแผนการฝึก ติดตามแคลอรีและพัฒนาการจริง พร้อมผู้ช่วย FITKUB AI และระบบภารกิจสร้างวินัยในที่เดียว
            </p>
            <div className="flex flex-wrap gap-3.5 pt-2">
              <button
                onClick={() => navigateTo('register')}
                className="px-7 py-4 rounded-2xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-sm hover:bg-[#c5fa64] transition flex items-center gap-2"
              >
                เริ่มต้นใช้งานฟรี (Get Started) <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigateTo('workouts')}
                className="px-7 py-4 rounded-2xl bg-[#171A1D] border border-white/15 text-white font-bold text-sm hover:border-[#B6F542]/50 transition flex items-center gap-2"
              >
                <Play className="w-4 h-4 text-[#B6F542] fill-current" /> สำรวจโปรแกรมฝึก
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10 max-w-lg">
              <div>
                <p className="text-2xl sm:text-3xl font-black text-white">{users.length}</p>
                <p className="text-xs text-gray-400">สมาชิกในระบบจริง</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-black text-[#B6F542]">{totalCompletedWorkouts}</p>
                <p className="text-xs text-gray-400">ครั้งที่ฝึกสำเร็จจริง</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-black text-white">{programs.length} / {exercises.length}</p>
                <p className="text-xs text-gray-400">โปรแกรม / ท่าฝึกในคลัง</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative rounded-3xl overflow-hidden border border-white/15 bg-[#171A1D] shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=80"
                alt="FITKUB Athlete Training"
                className="w-full h-[420px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0F] via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 p-4 rounded-2xl bg-[#0B0D0F]/90 backdrop-blur-md border border-white/10 flex items-center justify-between">
                <div>
                  <p className="text-[11px] text-[#B6F542] font-bold">REAL-TIME SYSTEM TELEMETRY</p>
                  <p className="text-sm font-black text-white mt-0.5">
                    เวลารวม {totalTrainingMinutes} นาที • {posts.length} โพสต์ในชุมชน
                  </p>
                </div>
                <span className="px-3 py-1.5 rounded-xl bg-[#B6F542] text-[#0B0D0F] text-xs font-black">LIVE</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#B6F542]">ALL-IN-ONE ECOSYSTEM</span>
          <h2 className="text-3xl font-black mt-1">ฟีเจอร์หลักที่ออกแบบเพื่อผลลัพธ์จริง</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: Dumbbell, title: 'Smart Workout Plans', desc: 'โปรแกรมฝึกแยกตามเป้าหมายและอุปกรณ์ พร้อมโหมดจับเวลาพักรายเซต', page: 'workouts' },
            { icon: Utensils, title: 'AI Calorie & Nutrition', desc: 'บันทึกมื้ออาหาร คำนวณมาโคร น้ำดื่ม และสแกนแคลอรีด้วยกล้อง AI', page: 'nutrition' },
            { icon: TrendingUp, title: 'Progress & BMI Analytics', desc: 'บันทึกน้ำหนัก กราฟพัฒนาการ ค่า BMI และสถิติ Personal Records', page: 'progress' },
            { icon: Sparkles, title: 'FITKUB AI Coach', desc: 'ผู้ช่วยอัจฉริยะจัดตารางฝึกและตอบทุกข้อสงสัยด้านสุขภาพ 24 ชม.', page: 'ai' }
          ].map((feat, idx) => (
            <div
              key={idx}
              onClick={() => navigateTo(feat.page)}
              className="p-6 rounded-3xl bg-[#171A1D] border border-white/10 hover:border-[#B6F542]/50 transition cursor-pointer space-y-3"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#B6F542]/15 text-[#B6F542] flex items-center justify-center">
                <feat.icon className="w-5 h-5" />
              </div>
              <h3 className="font-black text-base text-white">{feat.title}</h3>
              <p className="text-xs text-gray-400 leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-end justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#B6F542]">FEATURED PROGRAMS</span>
            <h2 className="text-3xl font-black mt-1">โปรแกรมออกกำลังกายยอดนิยม</h2>
          </div>
          <button onClick={() => navigateTo('workouts')} className="text-xs font-bold text-[#B6F542] flex items-center gap-1">
            ดูทั้งหมด <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {programs.slice(0, 3).map(prog => (
            <div key={prog.id} className="rounded-3xl bg-[#171A1D] border border-white/10 overflow-hidden flex flex-col justify-between">
              <div>
                <img src={prog.image} alt={prog.title} className="w-full h-44 object-cover" />
                <div className="p-5 space-y-2">
                  <span className="text-[11px] font-bold text-[#B6F542]">{prog.difficulty} • {prog.durationMinutes} นาที</span>
                  <h3 className="font-black text-lg text-white">{prog.title}</h3>
                  <p className="text-xs text-gray-400 line-clamp-2">{prog.description}</p>
                </div>
              </div>
              <div className="p-5 pt-0">
                <button
                  onClick={() => navigateTo('workouts')}
                  className="w-full py-3 rounded-xl bg-white/5 hover:bg-[#B6F542] hover:text-[#0B0D0F] text-xs font-extrabold transition"
                >
                  ดูรายละเอียดโปรแกรม
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// 2. AUTHENTICATION PAGES (REGISTER, LOGIN, FORGOT PASSWORD, SETUP PROFILE)
// ============================================================================
function RegisterPage({ users, setUsers, setCurrentUser, navigateTo, showToast }) {
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [dob, setDob] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submitTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    };
  }, []);

  const passStrength = useMemo(() => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  }, [password]);

  const handleRegister = (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = fullName.trim();
    const cleanUser = username.trim().toLowerCase();
    const cleanEmail = email.trim().toLowerCase();
    const numWeight = Number(weight);
    const numHeight = Number(height);

    if (!cleanName || !cleanUser || !cleanEmail || !dob || !weight || !height || !password || !confirmPassword) {
      setErrorMsg('กรุณากรอกข้อมูลให้ครบทุกช่อง');
      return;
    }
    if (!/^[a-z0-9_.-]{3,24}$/.test(cleanUser)) {
      setErrorMsg('Username ต้องมี 3-24 ตัวอักษร (a-z, 0-9, _, ., -)');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('รูปแบบ Email ไม่ถูกต้อง');
      return;
    }
    if (numWeight < 25 || numWeight > 300 || numHeight < 100 || numHeight > 250) {
      setErrorMsg('กรุณากรอกน้ำหนัก (25-300 kg) และส่วนสูง (100-250 cm) ให้ถูกต้อง');
      return;
    }
    if (users.some(u => u.username.toLowerCase() === cleanUser)) {
      setErrorMsg('Username นี้ถูกใช้งานแล้ว กรุณาเปลี่ยนใหม่');
      return;
    }
    if (users.some(u => u.email.toLowerCase() === cleanEmail)) {
      setErrorMsg('Email นี้มีบัญชีอยู่ในระบบแล้ว');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน');
      return;
    }
    if (!acceptTerms) {
      setErrorMsg('กรุณายอมรับข้อกำหนดและนโยบายความเป็นส่วนตัว');
      return;
    }

    setSubmitting(true);
    submitTimerRef.current = setTimeout(() => {
      const today = getLocalDateString();
      const newUser = {
        id: `user-${Date.now()}`,
        fullName: cleanName,
        username: cleanUser,
        email: cleanEmail,
        password,
        dob,
        initialWeight: numWeight,
        height: numHeight,
        role: 'user',
        status: 'active',
        avatar: cleanName.slice(0, 2).toUpperCase(),
        avatarImage: null,
        avatarFrame: 'frame-default',
        experience: 'Beginner',
        goal: 'General Health',
        equipment: 'Bodyweight',
        availableDays: 3,
        xp: 50,
        streak: 0,
        calorieTarget: Math.round(numWeight * 30),
        proteinTarget: Math.round(numWeight * 1.6),
        carbsTarget: Math.round((numWeight * 30 * 0.45) / 4),
        fatTarget: Math.round((numWeight * 30 * 0.25) / 9),
        waterTarget: Math.round(numWeight * 35),
        savedPlans: ['prog-1'],
        workoutHistory: [],
        nutritionLogs: [],
        waterLogs: {},
        weightLogs: [{ date: today, weight: numWeight }],
        personalRecords: [],
        unlockedAchievements: [],
        claimedChallenges: [],
        following: [],
        leaderboardOptIn: true,
        publicProfileEnabled: true,
        dailyGoals: [
          { id: 'dg-1', text: 'ออกกำลังกายอย่างน้อย 30 นาที', done: false },
          { id: 'dg-2', text: `ดื่มน้ำให้ครบ ${Math.round(numWeight * 35).toLocaleString()} ml`, done: false }
        ]
      };

      setUsers(prev => [...prev, newUser]);
      sessionStorage.removeItem('fitkub_session_uid');
      localStorage.setItem('fitkub_session_uid', newUser.id);
      setCurrentUser(newUser);
      setSubmitting(false);
      showToast('สมัครสมาชิกสำเร็จ! ยินดีต้อนรับสู่ FITKUB');
      navigateTo('setup-profile');
    }, 300);
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <div className="p-6 sm:p-8 rounded-3xl bg-[#171A1D] border border-white/10 space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#B6F542]">CREATE ACCOUNT</span>
          <h1 className="text-2xl sm:text-3xl font-black mt-1">สมัครสมาชิก FITKUB</h1>
          <p className="text-xs text-gray-400 mt-1">เริ่มต้นวางแผนการฝึกและติดตามสุขภาพเฉพาะบุคคล</p>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-red-500/15 border border-red-500/40 text-xs text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">ชื่อ-นามสกุล (Full Name)</label>
              <input type="text" placeholder="เช่น ธนากร รักสุขภาพ" value={fullName} onChange={e => setFullName(e.target.value)} className="w-full px-4 py-3 rounded-2xl bg-[#0B0D0F] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">Username</label>
              <input type="text" placeholder="เช่น thanakorn_fit" value={username} onChange={e => setUsername(e.target.value)} className="w-full px-4 py-3 rounded-2xl bg-[#0B0D0F] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">Email</label>
              <input type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-3 rounded-2xl bg-[#0B0D0F] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">วันเกิด (Date of Birth)</label>
              <input type="date" value={dob} onChange={e => setDob(e.target.value)} className="w-full px-4 py-3 rounded-2xl bg-[#0B0D0F] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">น้ำหนักปัจจุบัน (kg)</label>
              <input type="number" step="0.1" placeholder="เช่น 68.5" value={weight} onChange={e => setWeight(e.target.value)} className="w-full px-4 py-3 rounded-2xl bg-[#0B0D0F] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">ส่วนสูง (cm)</label>
              <input type="number" placeholder="เช่น 172" value={height} onChange={e => setHeight(e.target.value)} className="w-full px-4 py-3 rounded-2xl bg-[#0B0D0F] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="อย่างน้อย 6 ตัวอักษร"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-[#0B0D0F] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none pr-10"
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-3 text-gray-400">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {password && (
                <div className="flex gap-1 mt-1.5">
                  {[1, 2, 3, 4].map(lvl => (
                    <div key={lvl} className={`h-1 flex-1 rounded-full ${passStrength >= lvl ? 'bg-[#B6F542]' : 'bg-white/10'}`} />
                  ))}
                </div>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">Confirm Password</label>
              <input
                type={showPass ? 'text' : 'password'}
                placeholder="พิมพ์รหัสผ่านอีกครั้ง"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-[#0B0D0F] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-gray-300 cursor-pointer pt-1">
            <input type="checkbox" checked={acceptTerms} onChange={e => setAcceptTerms(e.target.checked)} className="accent-[#B6F542] w-4 h-4" />
            <span>ฉันยอมรับข้อกำหนดการใช้งานและนโยบายความเป็นส่วนตัวของ FITKUB</span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-2xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-sm hover:bg-[#c5fa64] transition flex items-center justify-center gap-2"
          >
            {submitting ? <><RefreshCw className="w-4 h-4 animate-spin" /> กำลังสร้างบัญชี...</> : 'สมัครสมาชิกเลย'}
          </button>
        </form>

        <p className="text-center text-xs text-gray-400">
          มีบัญชี FITKUB อยู่แล้ว?{' '}
          <button onClick={() => navigateTo('login')} className="text-[#B6F542] font-bold hover:underline">
            เข้าสู่ระบบ
          </button>
        </p>
      </div>
    </div>
  );
}

function LoginPage({ users, setCurrentUser, navigateTo, showToast }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    setErrorMsg('');
    const found = users.find(
      u => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!found) {
      setErrorMsg('Email หรือ Password ไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
      return;
    }
    if (found.status === 'suspended') {
      setErrorMsg('บัญชีนี้ถูกระงับการใช้งานชั่วคราว กรุณาติดต่อผู้ดูแลระบบ');
      return;
    }

    localStorage.removeItem('fitkub_session_uid');
    sessionStorage.removeItem('fitkub_session_uid');
    if (rememberMe) {
      localStorage.setItem('fitkub_session_uid', found.id);
    } else {
      sessionStorage.setItem('fitkub_session_uid', found.id);
    }
    setCurrentUser(found);
    showToast(`ยินดีต้อนรับกลับครับ คุณ ${found.fullName}!`);
    navigateTo('dashboard');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="p-6 sm:p-8 rounded-3xl bg-[#171A1D] border border-white/10 space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#B6F542]">MEMBER LOGIN</span>
          <h1 className="text-2xl sm:text-3xl font-black mt-1">เข้าสู่ระบบ FITKUB</h1>
          <p className="text-xs text-gray-400 mt-1">
            {isSupabaseConfigured ? 'เชื่อมต่อฐานข้อมูล Supabase Cloud แล้ว' : 'พร้อมเข้าใช้งานระบบสมาชิกและ Dashboard ส่วนตัว'}
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-red-500/15 border border-red-500/40 text-xs text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-[#0B0D0F] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-gray-300">Password</label>
              <button
                type="button"
                onClick={() => navigateTo('forgot-password')}
                className="text-xs text-[#B6F542] hover:underline"
              >
                ลืมรหัสผ่าน?
              </button>
            </div>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                placeholder="กรอกรหัสผ่านของคุณ"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-[#0B0D0F] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none pr-10"
              />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-3 text-gray-400">
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
              <input type="checkbox" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)} className="accent-[#B6F542]" />
              <span>จดจำการเข้าสู่ระบบ</span>
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => { setEmail('demo@fitkub.io'); setPassword('Demo@2026!'); }}
                className="text-[11px] text-gray-400 hover:text-[#B6F542] underline"
              >
                บัญชีทดลอง (Demo)
              </button>
              <button
                type="button"
                onClick={() => { setEmail('admin@fitkub.io'); setPassword('Admin@2026!'); }}
                className="text-[11px] text-gray-400 hover:text-[#B6F542] underline"
              >
                บัญชี Admin
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-sm hover:bg-[#c5fa64] transition"
          >
            เข้าสู่ระบบ (Login)
          </button>
        </form>

        <p className="text-center text-xs text-gray-400">
          ยังไม่มีบัญชีสมาชิก?{' '}
          <button onClick={() => navigateTo('register')} className="text-[#B6F542] font-bold hover:underline">
            สมัครสมาชิกใหม่
          </button>
        </p>
      </div>
    </div>
  );
}

function ForgotPasswordPage({ users, setUsers, navigateTo, showToast }) {
  const [email, setEmail] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [newPass, setNewPass] = useState('');
  const [step, setStep] = useState(1);

  const handleSendReset = (e) => {
    e.preventDefault();
    const targetUser = users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!targetUser) {
      showToast('ไม่พบ Email นี้ในระบบสมาชิก', 'error');
      return;
    }
    if (targetUser.role === 'admin' && !isSupabaseConfigured) {
      showToast('บัญชี Admin ไม่สามารถรีเซ็ตผ่านหน้านี้ในโหมด Local Demo ได้', 'error');
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setStep(2);
    showToast(`รหัสยืนยัน (Demo OTP): ${code}`);
  };

  const handleResetConfirm = (e) => {
    e.preventDefault();
    if (otpInput.trim() !== generatedOtp) {
      showToast('รหัสยืนยัน OTP ไม่ถูกต้อง', 'error');
      return;
    }
    if (newPass.length < 6) {
      showToast('รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร', 'error');
      return;
    }
    setUsers(prev =>
      prev.map(u => (u.email.toLowerCase() === email.trim().toLowerCase() ? { ...u, password: newPass } : u))
    );
    showToast('รีเซ็ตรหัสผ่านสำเร็จ! กรุณาเข้าสู่ระบบด้วยรหัสผ่านใหม่');
    navigateTo('login');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="p-6 sm:p-8 rounded-3xl bg-[#171A1D] border border-white/10 space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#B6F542]">PASSWORD RECOVERY</span>
          <h1 className="text-2xl font-black mt-1">รีเซ็ตรหัสผ่าน</h1>
        </div>

        {step === 1 ? (
          <form onSubmit={handleSendReset} className="space-y-4">
            <input
              type="email"
              placeholder="กรอก Email ที่ใช้สมัครสมาชิก"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-[#0B0D0F] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none"
            />
            <button type="submit" className="w-full py-3.5 rounded-2xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-xs">
              ส่งรหัสยืนยันรีเซ็ตรหัสผ่าน
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetConfirm} className="space-y-4">
            <p className="text-xs text-gray-300">กำลังตั้งรหัสผ่านใหม่สำหรับ: <strong>{email}</strong></p>
            {!isSupabaseConfigured && generatedOtp && (
              <div className="p-3 rounded-xl bg-[#B6F542]/10 border border-[#B6F542]/30 text-xs text-[#B6F542]">
                รหัสยืนยันจำลอง (Local Mode): <strong className="font-mono">{generatedOtp}</strong>
              </div>
            )}
            <input
              type="text"
              placeholder="กรอกรหัส OTP 6 หลัก"
              value={otpInput}
              onChange={e => setOtpInput(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-[#0B0D0F] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none"
            />
            <input
              type="password"
              placeholder="ตั้งรหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)"
              value={newPass}
              onChange={e => setNewPass(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-[#0B0D0F] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none"
            />
            <button type="submit" className="w-full py-3.5 rounded-2xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-xs">
              ยืนยันรหัสผ่านใหม่
            </button>
          </form>
        )}

        <button onClick={() => navigateTo('login')} className="text-xs text-gray-400 hover:text-white">
          ← กลับไปหน้าเข้าสู่ระบบ
        </button>
      </div>
    </div>
  );
}

function SetupProfilePage({ user, updateCurrentUser, navigateTo, showToast }) {
  const [experience, setExperience] = useState(user.experience || 'Beginner');
  const [goal, setGoal] = useState(user.goal || 'Muscle Building');
  const [equipment, setEquipment] = useState(user.equipment || 'Bodyweight');
  const [availableDays, setAvailableDays] = useState(user.availableDays || 3);

  const handleCompleteSetup = (e) => {
    e.preventDefault();
    const w = user.initialWeight || 68;
    const cal = goal === 'Fat Loss' ? Math.round(w * 25) : goal === 'Muscle Building' ? Math.round(w * 33) : Math.round(w * 30);
    updateCurrentUser({
      experience,
      goal,
      equipment,
      availableDays: Number(availableDays),
      calorieTarget: cal,
      proteinTarget: Math.round(w * (goal === 'Muscle Building' ? 1.8 : 1.5))
    });
    showToast('ตั้งค่าโปรไฟล์การฝึกเรียบร้อยแล้ว!');
    navigateTo('dashboard');
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <div className="p-6 sm:p-8 rounded-3xl bg-[#171A1D] border border-white/10 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#B6F542]">PERSONALIZATION</span>
            <h1 className="text-2xl font-black mt-1">ตั้งค่าเป้าหมายการออกกำลังกาย</h1>
          </div>
          <button onClick={() => navigateTo('dashboard')} className="text-xs text-gray-400 hover:text-white underline">
            ข้ามขั้นตอนนี้
          </button>
        </div>

        <form onSubmit={handleCompleteSetup} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">ระดับประสบการณ์ออกกำลังกาย</label>
            <select value={experience} onChange={e => setExperience(e.target.value)} className="w-full px-4 py-3 rounded-2xl bg-[#0B0D0F] border border-white/10 text-xs text-white">
              <option value="Beginner">Beginner (ผู้เริ่มต้น)</option>
              <option value="Intermediate">Intermediate (ปานกลาง)</option>
              <option value="Advanced">Advanced (ระดับสูง)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">เป้าหมายหลักของคุณ</label>
            <select value={goal} onChange={e => setGoal(e.target.value)} className="w-full px-4 py-3 rounded-2xl bg-[#0B0D0F] border border-white/10 text-xs text-white">
              <option value="Muscle Building">Muscle Building (สร้างกล้ามเนื้อ)</option>
              <option value="Fat Loss">Fat Loss (ลดไขมัน / กระชับสัดส่วน)</option>
              <option value="Strength Training">Strength Training (เพิ่มความแข็งแรง)</option>
              <option value="General Health">General Health (ดูแลสุขภาพทั่วไป)</option>
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">อุปกรณ์ที่มี</label>
              <select value={equipment} onChange={e => setEquipment(e.target.value)} className="w-full px-4 py-3 rounded-2xl bg-[#0B0D0F] border border-white/10 text-xs text-white">
                <option value="Bodyweight">Bodyweight (ไม่ใช้อุปกรณ์)</option>
                <option value="Dumbbells">Dumbbells (ดัมเบลที่บ้าน)</option>
                <option value="Full Gym">Full Gym (ฟิตเนสครบวงจร)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">วันที่สะดวกฝึกต่อสัปดาห์</label>
              <input type="number" min="1" max="7" value={availableDays} onChange={e => setAvailableDays(e.target.value)} className="w-full px-4 py-3 rounded-2xl bg-[#0B0D0F] border border-white/10 text-xs text-white" />
            </div>
          </div>

          <button type="submit" className="w-full py-3.5 rounded-2xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-sm">
            บันทึกและเข้าสู่ Dashboard
          </button>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// 3. PERSONAL DASHBOARD (INLINE WORKOUT SESSION & INSTANT LOGGING)
// ============================================================================
function DashboardPage({ user, programs, exercises, completeWorkout, updateCurrentUser, getLevelFromXp, getXpProgress, navigateTo, todayStr }) {
  const [selectedTodayProgId, setSelectedTodayProgId] = useState(user.savedPlans?.[0] || programs[0]?.id || 'prog-1');
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [checkedSets, setCheckedSets] = useState({});
  const [newGoalText, setNewGoalText] = useState('');

  useEffect(() => {
    if (programs.length > 0 && !programs.some(p => p.id === selectedTodayProgId)) {
      setSelectedTodayProgId(programs[0].id);
    }
  }, [programs, selectedTodayProgId]);

  const todayProgram = programs.find(p => p.id === selectedTodayProgId) || programs[0];
  const history = user.workoutHistory || [];
  const totalMinutes = history.reduce((sum, item) => sum + (item.duration || 0), 0);
  const totalCalories = history.reduce((sum, item) => sum + (item.calories || 0), 0);

  const weekStartStr = getLocalDateString(-6);
  const uniqueDaysThisWeek = new Set(history.filter(w => w.date >= weekStartStr).map(w => w.date)).size;

  const last7Days = useMemo(() => {
    const dayNames = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
    return Array.from({ length: 7 }).map((_, idx) => {
      const dateStr = getLocalDateString(idx - 6);
      const dObj = new Date();
      dObj.setDate(dObj.getDate() + (idx - 6));
      const mins = history.filter(w => w.date === dateStr).reduce((s, w) => s + (w.duration || 0), 0);
      return {
        dateStr,
        label: idx === 6 ? 'วันนี้' : dayNames[dObj.getDay()],
        mins
      };
    });
  }, [history, todayStr]);

  const maxChartMins = Math.max(...last7Days.map(d => d.mins), 60);

  const handleAddDailyGoal = (e) => {
    e.preventDefault();
    if (!newGoalText.trim()) return;
    updateCurrentUser(prev => ({
      ...prev,
      dailyGoals: [...(prev.dailyGoals || []), { id: `dg-${Date.now()}`, text: newGoalText.trim(), done: false }]
    }));
    setNewGoalText('');
  };

  const toggleDailyGoal = (gid) => {
    updateCurrentUser(prev => ({
      ...prev,
      dailyGoals: (prev.dailyGoals || []).map(g => (g.id === gid ? { ...g, done: !g.done } : g))
    }));
  };

  const deleteDailyGoal = (gid) => {
    updateCurrentUser(prev => ({
      ...prev,
      dailyGoals: (prev.dailyGoals || []).filter(g => g.id !== gid)
    }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="p-6 sm:p-8 rounded-3xl bg-[#171A1D] border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <UserAvatarDisplay user={user} sizeClass="w-14 h-14 text-lg" />
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B6F542]/15 text-[#B6F542] text-xs font-extrabold">
              🔥 {user.streak || 0} Days Workout Streak
            </span>
            <h1 className="text-2xl sm:text-3xl font-black mt-1">
              สวัสดี, <span className="text-[#B6F542]">{user.fullName}</span> 👋
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">
              เป้าหมาย: {user.goal} • ระดับ: {user.experience}
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#0B0D0F] border border-white/10 w-full lg:w-80 space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-[#B6F542]">LEVEL {getLevelFromXp(user.xp || 0)}</span>
            <span className="text-white">{user.xp || 0} XP</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full bg-[#B6F542] rounded-full" style={{ width: `${getXpProgress(user.xp || 0)}%` }} />
          </div>
          <div className="flex justify-between text-[11px] text-gray-400">
            <span>อีก {250 - ((user.xp || 0) % 250)} XP เพื่อเลื่อนระดับ</span>
            <button onClick={() => navigateTo('gamification')} className="text-[#B6F542] font-bold">ดูภารกิจ →</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-[#171A1D] border border-white/10">
          <p className="text-xs text-gray-400">ออกกำลังกายสัปดาห์นี้</p>
          <p className="text-2xl sm:text-3xl font-black mt-2">{uniqueDaysThisWeek} / {user.availableDays || 3} วัน</p>
          <p className="text-[11px] text-gray-500 mt-1">ตามเป้าหมายรายสัปดาห์</p>
        </div>
        <div className="p-5 rounded-3xl bg-[#171A1D] border border-white/10">
          <p className="text-xs text-gray-400">เวลาฝึกรวมทั้งหมด</p>
          <p className="text-2xl sm:text-3xl font-black mt-2">{totalMinutes} นาที</p>
          <p className="text-[11px] text-gray-500 mt-1">เฉลี่ย {history.length ? Math.round(totalMinutes / history.length) : 0} นาที/ครั้ง</p>
        </div>
        <div className="p-5 rounded-3xl bg-[#171A1D] border border-white/10">
          <p className="text-xs text-gray-400">Workout ที่ทำสำเร็จ</p>
          <p className="text-2xl sm:text-3xl font-black text-[#B6F542] mt-2">{history.length} ครั้ง</p>
          <p className="text-[11px] text-gray-500 mt-1">บันทึกในประวัติจริง</p>
        </div>
        <div className="p-5 rounded-3xl bg-[#171A1D] border border-white/10">
          <p className="text-xs text-gray-400">พลังงานเผาผลาญสะสม</p>
          <p className="text-2xl sm:text-3xl font-black mt-2">{totalCalories.toLocaleString()} kcal</p>
          <p className="text-[11px] text-gray-500 mt-1">ค่าประมาณการจากการฝึก</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {todayProgram && (
          <div className="lg:col-span-5 rounded-3xl bg-[#171A1D] border border-white/10 overflow-hidden flex flex-col justify-between">
            <div>
              <div className="relative h-44">
                <img src={todayProgram.image} alt={todayProgram.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#171A1D] via-transparent to-transparent" />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#B6F542] text-[#0B0D0F] text-[10px] font-black">
                  TODAY'S WORKOUT
                </span>
              </div>
              <div className="p-5 pt-2 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <select
                    value={todayProgram.id}
                    onChange={e => setSelectedTodayProgId(e.target.value)}
                    className="px-3 py-1.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-gray-200 max-w-full"
                  >
                    {programs.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                  </select>
                </div>
                <h3 className="text-xl font-black">{todayProgram.title}</h3>
                <p className="text-xs text-gray-400">{todayProgram.titleTh}</p>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-lg bg-[#0B0D0F]">⏱ {todayProgram.durationMinutes} นาที</span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#0B0D0F]">🔥 ~{todayProgram.estimatedCalories} kcal</span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#0B0D0F] text-[#B6F542] font-bold">+{todayProgram.xpReward} XP</span>
                </div>
              </div>
            </div>

            <div className="p-5 pt-0 flex gap-2">
              <button
                onClick={() => { setCheckedSets({}); setQuickModalOpen(true); }}
                className="flex-1 py-3.5 rounded-2xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-xs hover:bg-[#c5fa64] transition flex items-center justify-center gap-1.5"
              >
                <Play className="w-4 h-4 fill-current" /> เริ่มฝึกโปรแกรมนี้เลย
              </button>
              <button
                onClick={() => completeWorkout(todayProgram)}
                className="px-4 py-3.5 rounded-2xl bg-[#0B0D0F] border border-[#B6F542]/40 text-[#B6F542] font-extrabold text-xs hover:bg-[#B6F542]/15 transition"
                title="บันทึกจบโปรแกรมนี้ทันที"
              >
                ✓ บันทึกเลย
              </button>
            </div>
          </div>
        )}

        <div className="lg:col-span-7 p-6 rounded-3xl bg-[#171A1D] border border-white/10 flex flex-col justify-between space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-black">Weekly Activity Chart</h3>
              <p className="text-xs text-gray-400">จำนวนนาทีการออกกำลังกายในรอบ 7 วันล่าสุด (อัปเดตตามฝึกจริง)</p>
            </div>
            <button onClick={() => navigateTo('progress')} className="text-xs font-bold text-[#B6F542]">
              ดูกราฟพัฒนาการเชิงลึก →
            </button>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-48 pt-4">
            {last7Days.map((day, idx) => {
              const heightPct = day.mins > 0 ? Math.max(18, Math.round((day.mins / maxChartMins) * 100)) : 8;
              return (
                <div key={idx} className="flex flex-col items-center justify-end h-full">
                  <span className="text-[11px] font-bold text-gray-300 mb-2">{day.mins > 0 ? `${day.mins}m` : '-'}</span>
                  <div className="w-full max-w-[34px] h-32 rounded-2xl bg-[#0B0D0F] p-1 flex items-end">
                    <div
                      className={`w-full rounded-xl transition-all ${day.mins > 0 ? 'bg-[#B6F542]' : 'bg-white/5'}`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className={`text-xs mt-2 font-bold ${idx === 6 ? 'text-[#B6F542]' : 'text-gray-400'}`}>{day.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 p-6 rounded-3xl bg-[#171A1D] border border-white/10 space-y-4">
          <h3 className="text-lg font-black">Daily Goals (เป้าหมายวันนี้)</h3>
          <form onSubmit={handleAddDailyGoal} className="flex gap-2">
            <input
              type="text"
              placeholder="เพิ่มเป้าหมายวันนี้..."
              value={newGoalText}
              onChange={e => setNewGoalText(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-xs">เพิ่ม</button>
          </form>
          <div className="space-y-2">
            {(user.dailyGoals || []).map(g => (
              <div
                key={g.id}
                className="p-3 rounded-2xl bg-[#0B0D0F] border border-white/10 flex items-center justify-between gap-3"
              >
                <div onClick={() => toggleDailyGoal(g.id)} className="flex items-center gap-3 cursor-pointer flex-1">
                  <div className={`w-5 h-5 rounded-lg flex items-center justify-center border shrink-0 ${g.done ? 'bg-[#B6F542] border-[#B6F542] text-[#0B0D0F]' : 'border-white/25'}`}>
                    {g.done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                  <span className={`text-xs ${g.done ? 'line-through text-gray-500' : 'text-white'}`}>{g.text}</span>
                </div>
                <button
                  type="button"
                  onClick={() => deleteDailyGoal(g.id)}
                  className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-white/5"
                  title="ลบเป้าหมาย"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 p-6 rounded-3xl bg-[#171A1D] border border-white/10 space-y-4">
          <h3 className="text-lg font-black">Workout History (ประวัติการฝึกจริง)</h3>
          {history.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#0B0D0F] text-center text-xs text-gray-400">
              ยังไม่มีประวัติการฝึก กด "เริ่มฝึกโปรแกรมนี้เลย" ด้านบนเพื่อเริ่มต้นบันทึกครั้งแรก!
            </div>
          ) : (
            <div className="space-y-2.5 max-h-64 overflow-y-auto">
              {history.map(item => (
                <div key={item.id} className="p-3.5 rounded-2xl bg-[#0B0D0F] border border-white/10 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-white">{item.programTitle}</p>
                    <p className="text-[11px] text-gray-400">{item.date} • {item.duration} นาที • ~{item.calories} kcal</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[#B6F542]/15 text-[#B6F542] text-xs font-black">+{item.xp} XP</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {quickModalOpen && todayProgram && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-lg w-full rounded-3xl bg-[#171A1D] border border-white/15 p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-[#B6F542]">บันทึกการฝึกบน Dashboard</span>
                <h3 className="text-xl font-black">{todayProgram.title}</h3>
              </div>
              <button onClick={() => setQuickModalOpen(false)} className="p-2 rounded-xl bg-white/5 text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {todayProgram.exercises.map((item, idx) => {
                const exDetail = exercises.find(e => e.id === item.exerciseId);
                return (
                  <div key={idx} className="p-4 rounded-2xl bg-[#0B0D0F] border border-white/10 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold">{exDetail?.name || item.exerciseId}</span>
                      <span className="text-[#B6F542]">{item.sets} เซต × {item.reps}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {Array.from({ length: item.sets }).map((_, sIdx) => {
                        const key = `${idx}-${sIdx}`;
                        const isDone = !!checkedSets[key];
                        return (
                          <button
                            key={sIdx}
                            onClick={() => setCheckedSets(prev => ({ ...prev, [key]: !prev[key] }))}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                              isDone ? 'bg-[#B6F542] text-[#0B0D0F] border-[#B6F542]' : 'bg-[#171A1D] text-gray-300 border-white/10'
                            }`}
                          >
                            {isDone ? `✓ เซต ${sIdx + 1}` : `เซต ${sIdx + 1}`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => {
                completeWorkout(todayProgram);
                setQuickModalOpen(false);
              }}
              className="w-full py-3.5 rounded-2xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-sm"
            >
              ✓ บันทึกผลการฝึกทันที (+{todayProgram.xpReward} XP)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 4. WORKOUT PROGRAMS & INTERACTIVE SESSION PLAYER
// ============================================================================
function WorkoutsPage({ user, programs, exercises, completeWorkout, updateCurrentUser, navigateTo, showToast }) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [activeProgram, setActiveProgram] = useState(null);
  const [checkedSets, setCheckedSets] = useState({});
  const [restSeconds, setRestSeconds] = useState(0);

  const categories = ['All', ...Array.from(new Set(programs.map(p => p.category)))];
  const difficulties = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  useEffect(() => {
    if (restSeconds <= 0) return;
    const t = setInterval(() => {
      setRestSeconds(prev => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [restSeconds]);

  const filtered = useMemo(() => {
    return programs.filter(p => {
      const q = search.toLowerCase();
      const matchText =
        p.title.toLowerCase().includes(q) ||
        p.titleTh.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      const matchCat = categoryFilter === 'All' || p.category === categoryFilter;
      const matchDiff = difficultyFilter === 'All' || p.difficulty === difficultyFilter;
      return matchText && matchCat && matchDiff;
    });
  }, [programs, search, categoryFilter, difficultyFilter]);

  const toggleSavePlan = (progId) => {
    if (!user) {
      showToast('กรุณาเข้าสู่ระบบเพื่อบันทึกโปรแกรมฝึก', 'error');
      navigateTo('login');
      return;
    }
    const isSaved = user.savedPlans?.includes(progId);
    updateCurrentUser(prev => ({
      ...prev,
      savedPlans: isSaved
        ? (prev.savedPlans || []).filter(id => id !== progId)
        : [...(prev.savedPlans || []), progId]
    }));
    showToast(isSaved ? 'นำออกจากโปรแกรมที่บันทึกแล้ว' : 'บันทึกโปรแกรมไว้ใน Dashboard แล้ว');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-[#B6F542]">WORKOUT PROGRAMS</span>
        <h1 className="text-3xl font-black mt-1">โปรแกรมออกกำลังกายตามเป้าหมาย</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="ค้นหาโปรแกรมฝึก..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#171A1D] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-[#171A1D] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none"
          >
            {categories.map(c => <option key={c} value={c}>หมวดหมู่: {c}</option>)}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={difficultyFilter}
            onChange={e => setDifficultyFilter(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-[#171A1D] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none"
          >
            {difficulties.map(d => <option key={d} value={d}>ระดับ: {d}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map(prog => {
          const isSaved = user?.savedPlans?.includes(prog.id);
          return (
            <div key={prog.id} className="rounded-3xl bg-[#171A1D] border border-white/10 overflow-hidden flex flex-col justify-between">
              <div>
                <div className="relative h-52">
                  <img src={prog.image} alt={prog.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#171A1D] via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-lg bg-[#0B0D0F]/85 text-xs font-bold text-[#B6F542] border border-[#B6F542]/30">
                    {prog.difficulty}
                  </span>
                  <button
                    onClick={() => toggleSavePlan(prog.id)}
                    className={`absolute top-3 right-3 px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1 ${
                      isSaved
                        ? 'bg-[#B6F542] text-[#0B0D0F] border-[#B6F542]'
                        : 'bg-[#0B0D0F]/85 text-white border-white/15 hover:border-[#B6F542]/50'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                    {isSaved ? 'บันทึกแล้ว' : 'บันทึกแผน'}
                  </button>
                </div>

                <div className="p-6 space-y-3">
                  <div>
                    <h3 className="text-xl font-black text-white">{prog.title}</h3>
                    <p className="text-xs text-[#B6F542] font-bold mt-0.5">{prog.titleTh}</p>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">{prog.description}</p>
                  <div className="flex flex-wrap gap-2 text-xs pt-1">
                    <span className="px-2.5 py-1 rounded-lg bg-[#0B0D0F]">⏱ {prog.durationMinutes} นาที</span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#0B0D0F]">📅 {prog.daysPerWeek} วัน/สัปดาห์</span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#0B0D0F]">🔥 ~{prog.estimatedCalories} kcal</span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#0B0D0F] text-[#B6F542] font-bold">+{prog.xpReward} XP</span>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0 flex gap-2.5">
                <button
                  onClick={() => { setCheckedSets({}); setRestSeconds(0); setActiveProgram(prog); }}
                  className="flex-1 py-3.5 rounded-2xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-xs hover:bg-[#c5fa64] transition flex items-center justify-center gap-1.5"
                >
                  <Play className="w-4 h-4 fill-current" /> เปิดโหมดฝึก ({prog.exercises.length} ท่า)
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {activeProgram && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-2xl w-full rounded-3xl bg-[#171A1D] border border-white/15 p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-[#B6F542]">{activeProgram.category} • +{activeProgram.xpReward} XP</span>
                <h3 className="text-2xl font-black">{activeProgram.title}</h3>
                <p className="text-xs text-gray-400">{activeProgram.titleTh}</p>
              </div>
              <button onClick={() => setActiveProgram(null)} className="p-2 rounded-xl bg-white/5 text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {restSeconds > 0 && (
              <div className="p-3.5 rounded-2xl bg-[#B6F542]/15 border border-[#B6F542]/40 flex items-center justify-between">
                <span className="text-xs font-bold text-[#B6F542] flex items-center gap-2">
                  <Clock className="w-4 h-4" /> กำลังพักระหว่างเซต: <strong className="text-base font-mono">{restSeconds}s</strong>
                </span>
                <button onClick={() => setRestSeconds(0)} className="text-xs font-bold text-white underline">ข้ามเวลาพัก</button>
              </div>
            )}

            <div className="space-y-4">
              {activeProgram.exercises.map((item, idx) => {
                const exDetail = exercises.find(e => e.id === item.exerciseId);
                return (
                  <div key={idx} className="p-4 rounded-2xl bg-[#0B0D0F] border border-white/10 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      {exDetail && (
                        <div className="w-full sm:w-36 h-24 rounded-xl overflow-hidden shrink-0 border border-white/10">
                          {renderExerciseVisual(exDetail)}
                        </div>
                      )}
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-black text-sm text-white">{idx + 1}. {exDetail?.name || item.exerciseId}</h4>
                          <span className="text-xs font-bold text-[#B6F542]">{item.sets} เซต × {item.reps}</span>
                        </div>
                        <p className="text-xs text-gray-400">{exDetail?.nameTh}</p>
                        <p className="text-[11px] text-gray-500">พักระหว่างเซต: {item.restSec} วินาที</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {Array.from({ length: item.sets }).map((_, sIdx) => {
                        const key = `${idx}-${sIdx}`;
                        const isDone = !!checkedSets[key];
                        return (
                          <button
                            key={sIdx}
                            onClick={() => {
                              setCheckedSets(prev => ({ ...prev, [key]: !prev[key] }));
                              if (!isDone) setRestSeconds(item.restSec);
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                              isDone ? 'bg-[#B6F542] text-[#0B0D0F] border-[#B6F542]' : 'bg-[#171A1D] text-gray-300 border-white/10'
                            }`}
                          >
                            {isDone ? `✓ เซต ${sIdx + 1}` : `เซต ${sIdx + 1}`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => {
                if (!user) {
                  showToast('กรุณาเข้าสู่ระบบเพื่อบันทึกประวัติการฝึกและรับ XP', 'error');
                  setActiveProgram(null);
                  navigateTo('login');
                  return;
                }
                completeWorkout(activeProgram);
                setActiveProgram(null);
              }}
              className="w-full py-3.5 rounded-2xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-sm hover:bg-[#c5fa64] transition"
            >
              ✓ ฝึกเสร็จสมบูรณ์และบันทึกผล (+{activeProgram.xpReward} XP)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 5. EXERCISE LIBRARY PAGE (ACCURATE FORM DIAGRAMS & FILTERS)
// ============================================================================
function ExercisesPage({ exercises }) {
  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState('All');
  const [equipFilter, setEquipFilter] = useState('All');
  const [selectedEx, setSelectedEx] = useState(null);

  const muscles = ['All', 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Full Body'];
  const equipments = ['All', 'Bodyweight', 'Dumbbells', 'Barbell', 'Kettlebell'];

  const filtered = useMemo(() => {
    return exercises.filter(ex => {
      const matchText =
        ex.name.toLowerCase().includes(search.toLowerCase()) ||
        ex.nameTh.toLowerCase().includes(search.toLowerCase());
      const matchMuscle = muscleFilter === 'All' || ex.muscle === muscleFilter;
      const matchEquip = equipFilter === 'All' || ex.equipment === equipFilter;
      return matchText && matchMuscle && matchEquip;
    });
  }, [exercises, search, muscleFilter, equipFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-[#B6F542]">EXERCISE LIBRARY</span>
        <h1 className="text-3xl font-black mt-1">คลังท่าออกกำลังกายและวิธีจัดระเบียบร่างกาย</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="ค้นหาชื่อท่าออกกำลังกาย (ไทย / อังกฤษ)..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#171A1D] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={muscleFilter}
            onChange={e => setMuscleFilter(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-[#171A1D] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none"
          >
            {muscles.map(m => <option key={m} value={m}>กลุ่มกล้ามเนื้อ: {m}</option>)}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={equipFilter}
            onChange={e => setEquipFilter(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-[#171A1D] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none"
          >
            {equipments.map(eq => <option key={eq} value={eq}>อุปกรณ์: {eq}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(ex => (
          <div
            key={ex.id}
            onClick={() => setSelectedEx(ex)}
            className="rounded-3xl bg-[#171A1D] border border-white/10 overflow-hidden hover:border-[#B6F542]/50 transition cursor-pointer flex flex-col"
          >
            <div className="relative h-44">
              {renderExerciseVisual(ex)}
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#0B0D0F]/85 text-xs font-bold text-white border border-white/10">
                {ex.muscle}
              </span>
              <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-[#0B0D0F]/85 text-xs font-bold text-[#B6F542] border border-[#B6F542]/30">
                {ex.difficulty}
              </span>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <h3 className="font-black text-base text-white">{ex.name}</h3>
                <p className="text-xs text-gray-400 mt-0.5">{ex.nameTh}</p>
              </div>
              <div className="flex items-center justify-between text-xs pt-3 border-t border-white/10">
                <span className="text-gray-400">อุปกรณ์: <strong className="text-white">{ex.equipment}</strong></span>
                <span className="text-[#B6F542] font-bold">{ex.sets} • {ex.reps}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedEx && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-xl w-full rounded-3xl bg-[#171A1D] border border-white/15 overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="relative h-56">
              {renderExerciseVisual(selectedEx)}
              <button
                onClick={() => setSelectedEx(null)}
                className="absolute top-4 right-4 p-2 rounded-xl bg-[#0B0D0F]/85 text-white hover:bg-red-500 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#B6F542] font-bold">
                  <span>{selectedEx.muscle}</span> • <span>{selectedEx.equipment}</span> • <span>{selectedEx.difficulty}</span>
                </div>
                <h2 className="text-2xl font-black mt-1">{selectedEx.name}</h2>
                <p className="text-sm text-gray-400">{selectedEx.nameTh}</p>
              </div>

              {EXERCISE_DIAGRAMS[selectedEx.id]?.cues && (
                <div className="flex flex-wrap gap-2">
                  {EXERCISE_DIAGRAMS[selectedEx.id].cues.map((cue, i) => (
                    <span key={i} className="px-3 py-1 rounded-full bg-[#B6F542]/15 border border-[#B6F542]/30 text-xs font-bold text-[#B6F542]">
                      ✓ {cue}
                    </span>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <h4 className="text-sm font-bold text-white">ขั้นตอนการปฏิบัติที่ถูกต้อง</h4>
                <ol className="space-y-2 text-xs text-gray-300 list-decimal list-inside">
                  {selectedEx.steps.map((step, i) => (
                    <li key={i} className="leading-relaxed">{step}</li>
                  ))}
                </ol>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B0D0F] border border-[#B6F542]/25 text-xs text-gray-300">
                <strong className="text-[#B6F542]">💡 เคล็ดลับความปลอดภัย:</strong> {selectedEx.tips}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 6. WORKOUT TIMER SUITE (FIXED PHASE TRANSITION & AUDIOCONTEXT CLEANUP)
// ============================================================================
function WorkoutTimerPage() {
  const [mode, setMode] = useState('hiit');
  const [isRunning, setIsRunning] = useState(false);
  const [soundOn, setSoundOn] = useState(true);

  const [workSec, setWorkSec] = useState(40);
  const [restSec, setRestSec] = useState(20);
  const [rounds, setRounds] = useState(6);
  const [currentRound, setCurrentRound] = useState(1);
  const [isWorkPhase, setIsWorkPhase] = useState(true);

  const [secondsLeft, setSecondsLeft] = useState(40);
  const [elapsedSec, setElapsedSec] = useState(0);

  const audioCtxRef = useRef(null);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const playBeep = () => {
    if (!soundOn) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch {}
  };

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      if (mode === 'stopwatch') {
        setElapsedSec(prev => prev + 1);
      } else {
        setSecondsLeft(prev => Math.max(0, prev - 1));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning, mode]);

  useEffect(() => {
    if (!isRunning || mode === 'stopwatch' || secondsLeft > 0) return;

    playBeep();
    if (mode === 'hiit') {
      if (isWorkPhase) {
        setIsWorkPhase(false);
        setSecondsLeft(restSec);
      } else if (currentRound < rounds) {
        setCurrentRound(r => r + 1);
        setIsWorkPhase(true);
        setSecondsLeft(workSec);
      } else {
        setIsRunning(false);
      }
    } else {
      setIsRunning(false);
    }
  }, [secondsLeft, isRunning, mode, isWorkPhase, currentRound, rounds, workSec, restSec, soundOn]);

  const switchMode = (newMode) => {
    setIsRunning(false);
    setMode(newMode);
    if (newMode === 'hiit') {
      setCurrentRound(1);
      setIsWorkPhase(true);
      setSecondsLeft(workSec);
    } else if (newMode === 'rest') {
      setSecondsLeft(60);
    } else if (newMode === 'countdown') {
      setSecondsLeft(180);
    } else {
      setElapsedSec(0);
    }
  };

  const formatClock = (totalSec) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')} : ${String(secs).padStart(2, '0')}`;
  };

  const resetTimer = () => {
    setIsRunning(false);
    if (mode === 'hiit') {
      setCurrentRound(1);
      setIsWorkPhase(true);
      setSecondsLeft(workSec);
    } else if (mode === 'rest') {
      setSecondsLeft(60);
    } else if (mode === 'countdown') {
      setSecondsLeft(180);
    } else {
      setElapsedSec(0);
    }
  };

  const modeDetails = {
    hiit: { title: 'ฝึกสลับพัก (HIIT)', desc: 'ตั้งเวลาฝึกหนักสลับเวลาพักเป็นรอบอัตโนมัติ' },
    rest: { title: 'จับเวลาพักเซต', desc: 'นับถอยหลังช่วงพักระหว่างเซตเวทเทรนนิ่ง' },
    countdown: { title: 'นับถอยหลัง', desc: 'ตั้งเวลานับถอยหลังสำหรับท่าแพลงก์หรือคาร์ดิโอ' },
    stopwatch: { title: 'จับเวลาเดินหน้า', desc: 'จับเวลาต่อเนื่องตั้งแต่เริ่มต้นจนจบการฝึก' }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#B6F542]">SMART WORKOUT TIMER</span>
          <h1 className="text-3xl font-black mt-1">นาฬิกาจับเวลาออกกำลังกาย</h1>
        </div>
        <button
          onClick={() => setSoundOn(!soundOn)}
          className="p-3 rounded-2xl bg-[#171A1D] border border-white/10 text-[#B6F542]"
          title={soundOn ? 'ปิดเสียงแจ้งเตือน' : 'เปิดเสียงแจ้งเตือน'}
        >
          {soundOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-gray-500" />}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {Object.entries(modeDetails).map(([key, info]) => (
          <button
            key={key}
            onClick={() => switchMode(key)}
            className={`p-3.5 rounded-2xl text-left border transition ${
              mode === key
                ? 'bg-[#B6F542] text-[#0B0D0F] border-[#B6F542]'
                : 'bg-[#171A1D] text-white border-white/10 hover:border-white/25'
            }`}
          >
            <p className="text-xs font-black">{info.title}</p>
            <p className={`text-[10px] mt-1 line-clamp-1 ${mode === key ? 'text-[#0B0D0F]/80' : 'text-gray-400'}`}>
              {info.desc}
            </p>
          </button>
        ))}
      </div>

      <div className="p-8 rounded-3xl bg-[#171A1D] border border-white/10 text-center space-y-6">
        {mode === 'hiit' && (
          <div className="flex items-center justify-center gap-2">
            <span className={`px-3.5 py-1 rounded-full text-xs font-black ${isWorkPhase ? 'bg-[#B6F542] text-[#0B0D0F]' : 'bg-sky-400/20 text-sky-300'}`}>
              {isWorkPhase ? '🔥 ช่วงฝึก (WORK)' : '💧 ช่วงพัก (REST)'}
            </span>
            <span className="px-3.5 py-1 rounded-full bg-white/10 text-xs font-bold">
              รอบที่ {currentRound} / {rounds}
            </span>
          </div>
        )}

        <div className="text-6xl sm:text-7xl font-black tracking-wider font-mono text-white">
          {formatClock(mode === 'stopwatch' ? elapsedSec : secondsLeft)}
        </div>

        {mode === 'hiit' && (
          <div className="space-y-4">
            <div className="flex flex-wrap justify-center gap-2">
              {[
                { label: 'มือใหม่ 30/30', w: 30, r: 30, rnd: 5 },
                { label: 'มาตรฐาน 40/20', w: 40, r: 20, rnd: 6 },
                { label: 'Tabata 20/10', w: 20, r: 10, rnd: 8 }
              ].map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setIsRunning(false);
                    setWorkSec(preset.w);
                    setRestSec(preset.r);
                    setRounds(preset.rnd);
                    setCurrentRound(1);
                    setIsWorkPhase(true);
                    setSecondsLeft(preset.w);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#0B0D0F] border border-white/10 hover:border-[#B6F542]/50 text-xs text-gray-200"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
              <div className="p-3 rounded-2xl bg-[#0B0D0F] border border-white/10">
                <p className="text-[11px] text-gray-400">เวลาฝึก (วิ)</p>
                <div className="flex items-center justify-center gap-2 mt-1">
                  <button onClick={() => { const v = Math.max(5, workSec - 5); setWorkSec(v); if (!isRunning && isWorkPhase) setSecondsLeft(v); }} className="w-7 h-7 rounded-lg bg-white/10 font-bold">-</button>
                  <span className="font-black text-base w-8">{workSec}</span>
                  <button onClick={() => { const v = workSec + 5; setWorkSec(v); if (!isRunning && isWorkPhase) setSecondsLeft(v); }} className="w-7 h-7 rounded-lg bg-white/10 font-bold">+</button>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-[#0B0D0F] border border-white/10">
                <p className="text-[11px] text-gray-400">เวลาพัก (วิ)</p>
                <div className="flex items-center justify-center gap-2 mt-1">
                  <button onClick={() => { const v = Math.max(5, restSec - 5); setRestSec(v); if (!isRunning && !isWorkPhase) setSecondsLeft(v); }} className="w-7 h-7 rounded-lg bg-white/10 font-bold">-</button>
                  <span className="font-black text-base w-8">{restSec}</span>
                  <button onClick={() => { const v = restSec + 5; setRestSec(v); if (!isRunning && !isWorkPhase) setSecondsLeft(v); }} className="w-7 h-7 rounded-lg bg-white/10 font-bold">+</button>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-[#0B0D0F] border border-white/10">
                <p className="text-[11px] text-gray-400">จำนวนรอบ</p>
                <div className="flex items-center justify-center gap-2 mt-1">
                  <button onClick={() => setRounds(Math.max(1, rounds - 1))} className="w-7 h-7 rounded-lg bg-white/10 font-bold">-</button>
                  <span className="font-black text-base w-8">{rounds}</span>
                  <button onClick={() => setRounds(rounds + 1)} className="w-7 h-7 rounded-lg bg-white/10 font-bold">+</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {(mode === 'rest' || mode === 'countdown') && (
          <div className="flex flex-wrap justify-center gap-2">
            {[
              { label: '30 วินาที', sec: 30 },
              { label: '1 นาที', sec: 60 },
              { label: '1 นาที 30 วิ', sec: 90 },
              { label: '2 นาที', sec: 120 },
              { label: '3 นาที', sec: 180 }
            ].map(p => (
              <button
                key={p.sec}
                onClick={() => { setIsRunning(false); setSecondsLeft(p.sec); }}
                className="px-3.5 py-2 rounded-xl bg-[#0B0D0F] border border-white/10 hover:border-[#B6F542]/50 text-xs font-bold"
              >
                {p.label}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => {
              if (!isRunning && mode !== 'stopwatch' && secondsLeft === 0) {
                resetTimer();
              }
              setIsRunning(!isRunning);
            }}
            className="px-8 py-4 rounded-2xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-sm hover:bg-[#c5fa64] transition flex items-center gap-2"
          >
            {isRunning ? <><Pause className="w-4 h-4 fill-current" /> หยุดชั่วคราว</> : <><Play className="w-4 h-4 fill-current" /> เริ่มจับเวลา</>}
          </button>
          <button
            onClick={resetTimer}
            className="px-6 py-4 rounded-2xl bg-[#0B0D0F] border border-white/15 text-sm font-bold text-gray-200 hover:text-white flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" /> รีเซ็ต
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 7. NUTRITION & HYDRATION TRACKER + AI FOOD CAMERA SCANNER
// ============================================================================
function NutritionPage({ user, updateCurrentUser, todayStr, showToast }) {
  const [mealType, setMealType] = useState('Breakfast');
  const [foodName, setFoodName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scanPreview, setScanPreview] = useState(null);
  const [scanResult, setScanResult] = useState(null);

  const todayMeals = (user.nutritionLogs || []).filter(m => m.date === todayStr);
  const totalCal = todayMeals.reduce((s, m) => s + (m.calories || 0), 0);
  const totalPro = todayMeals.reduce((s, m) => s + (m.protein || 0), 0);
  const totalCarb = todayMeals.reduce((s, m) => s + (m.carbs || 0), 0);
  const totalFat = todayMeals.reduce((s, m) => s + (m.fat || 0), 0);
  const todayWater = user.waterLogs?.[todayStr] || 0;

  const handleAddMeal = (e) => {
    e.preventDefault();
    if (!foodName.trim() || Number(calories) <= 0) {
      showToast('กรุณากรอกชื่ออาหารและแคลอรีให้ถูกต้อง', 'error');
      return;
    }
    const newEntry = {
      id: `meal-${Date.now()}`,
      date: todayStr,
      mealType,
      name: foodName.trim(),
      calories: Math.max(0, Number(calories) || 0),
      protein: Math.max(0, Number(protein) || 0),
      carbs: Math.max(0, Number(carbs) || 0),
      fat: Math.max(0, Number(fat) || 0)
    };
    updateCurrentUser(prev => ({
      ...prev,
      nutritionLogs: [newEntry, ...(prev.nutritionLogs || [])]
    }));
    setFoodName('');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFat('');
    showToast(`บันทึก "${newEntry.name}" เรียบร้อยแล้ว`);
  };

  const handleDeleteMeal = (mealId) => {
    updateCurrentUser(prev => ({
      ...prev,
      nutritionLogs: (prev.nutritionLogs || []).filter(m => m.id !== mealId)
    }));
    showToast('ลบรายการอาหารเรียบร้อยแล้ว', 'info');
  };

  const handleWaterChange = (delta) => {
    updateCurrentUser(prev => {
      const current = prev.waterLogs?.[todayStr] || 0;
      const next = Math.max(0, current + delta);
      const unlocked = new Set(prev.unlockedAchievements || []);
      if (next >= (prev.waterTarget || 2500)) unlocked.add('ach-hydration');
      return {
        ...prev,
        waterLogs: { ...(prev.waterLogs || {}), [todayStr]: next },
        unlockedAchievements: Array.from(unlocked)
      };
    });
  };

  const handleAnalyzePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('กรุณาเลือกไฟล์รูปภาพเท่านั้น', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setScanPreview(ev.target.result);
    };
    reader.readAsDataURL(file);

    const preset = FOOD_PRESETS[Math.floor(Math.random() * FOOD_PRESETS.length)];
    setScanResult({
      name: preset.name,
      calories: String(preset.calories),
      protein: String(preset.protein),
      carbs: String(preset.carbs),
      fat: String(preset.fat)
    });
    e.target.value = '';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#B6F542]">NUTRITION & HYDRATION</span>
          <h1 className="text-3xl font-black mt-1">บันทึกโภชนาการ แคลอรี และน้ำดื่ม</h1>
          <p className="text-xs text-gray-400 mt-1">* ตัวเลขแคลอรีและสารอาหารเป็นค่าประมาณการเพื่อวางแผนสุขภาพ ไม่ใช่คำแนะนำทางการแพทย์</p>
        </div>
        <button
          onClick={() => { setScanPreview(null); setScanResult(null); setScannerOpen(true); }}
          className="px-5 py-3 rounded-2xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-xs hover:bg-[#c5fa64] transition flex items-center gap-2 self-start"
        >
          <Camera className="w-4 h-4" /> สแกนอาหารด้วย AI Camera
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-3xl bg-[#171A1D] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black">สรุปพลังงานวันนี้</h3>
            <span className="text-sm font-black text-[#B6F542]">{totalCal} / {user.calorieTarget || 2000} kcal</span>
          </div>
          <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full bg-[#B6F542] rounded-full" style={{ width: `${Math.min(100, Math.round((totalCal / (user.calorieTarget || 2000)) * 100))}%` }} />
          </div>
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="p-3.5 rounded-2xl bg-[#0B0D0F] border border-white/10">
              <p className="text-[11px] text-gray-400">โปรตีน (Protein)</p>
              <p className="text-lg font-black text-white mt-1">{totalPro}g <span className="text-xs font-normal text-gray-500">/ {user.proteinTarget || 120}g</span></p>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#0B0D0F] border border-white/10">
              <p className="text-[11px] text-gray-400">คาร์โบไฮเดรต (Carbs)</p>
              <p className="text-lg font-black text-white mt-1">{totalCarb}g <span className="text-xs font-normal text-gray-500">/ {user.carbsTarget || 220}g</span></p>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#0B0D0F] border border-white/10">
              <p className="text-[11px] text-gray-400">ไขมันดี (Fat)</p>
              <p className="text-lg font-black text-white mt-1">{totalFat}g <span className="text-xs font-normal text-gray-500">/ {user.fatTarget || 60}g</span></p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 p-6 rounded-3xl bg-[#171A1D] border border-white/10 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black flex items-center gap-2"><Droplets className="w-5 h-5 text-sky-400" /> น้ำดื่มวันนี้</h3>
            <span className="text-sm font-black text-sky-400">{todayWater} / {user.waterTarget || 2500} ml</span>
          </div>
          <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full bg-sky-400 rounded-full transition-all" style={{ width: `${Math.min(100, Math.round((todayWater / (user.waterTarget || 2500)) * 100))}%` }} />
          </div>
          <div className="flex gap-2">
            <button onClick={() => handleWaterChange(250)} className="flex-1 py-2.5 rounded-xl bg-sky-400/20 text-sky-300 font-extrabold text-xs">+ 250 ml</button>
            <button onClick={() => handleWaterChange(500)} className="flex-1 py-2.5 rounded-xl bg-sky-400 text-[#0B0D0F] font-extrabold text-xs">+ 500 ml</button>
            <button onClick={() => handleWaterChange(-250)} className="px-3.5 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-gray-400">-250</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleAddMeal} className="lg:col-span-5 p-6 rounded-3xl bg-[#171A1D] border border-white/10 space-y-4">
          <h3 className="text-lg font-black">บันทึกมื้ออาหาร</h3>
          <select value={mealType} onChange={e => setMealType(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white">
            <option value="Breakfast">Breakfast (มื้อเช้า)</option>
            <option value="Lunch">Lunch (มื้อกลางวัน)</option>
            <option value="Dinner">Dinner (มื้อเย็น)</option>
            <option value="Snacks">Snacks (อาหารว่าง)</option>
          </select>
          <input type="text" placeholder="ชื่อเมนูอาหาร" value={foodName} onChange={e => setFoodName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white" />
          <div className="grid grid-cols-2 gap-2.5">
            <input type="number" min="0" placeholder="แคลอรี (kcal)" value={calories} onChange={e => setCalories(e.target.value)} className="px-3.5 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white" />
            <input type="number" min="0" placeholder="โปรตีน (g)" value={protein} onChange={e => setProtein(e.target.value)} className="px-3.5 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white" />
            <input type="number" min="0" placeholder="คาร์บ (g)" value={carbs} onChange={e => setCarbs(e.target.value)} className="px-3.5 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white" />
            <input type="number" min="0" placeholder="ไขมัน (g)" value={fat} onChange={e => setFat(e.target.value)} className="px-3.5 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white" />
          </div>
          <button type="submit" className="w-full py-3 rounded-2xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-xs">
            + บันทึกรายการอาหาร
          </button>
          <div className="pt-2 border-t border-white/10 space-y-1.5">
            <p className="text-[11px] text-gray-400">เลือกเมนูแนะนำด่วน:</p>
            <div className="flex flex-wrap gap-1.5">
              {FOOD_PRESETS.slice(0, 3).map((fp, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => { setFoodName(fp.name); setCalories(String(fp.calories)); setProtein(String(fp.protein)); setCarbs(String(fp.carbs)); setFat(String(fp.fat)); }}
                  className="px-2.5 py-1 rounded-lg bg-[#0B0D0F] border border-white/10 text-[10px] text-gray-300 hover:border-[#B6F542]/50"
                >
                  + {fp.name.split('+')[0]}
                </button>
              ))}
            </div>
          </div>
        </form>

        <div className="lg:col-span-7 p-6 rounded-3xl bg-[#171A1D] border border-white/10 space-y-4">
          <h3 className="text-lg font-black">รายการอาหารที่บันทึกวันนี้ ({todayMeals.length})</h3>
          {todayMeals.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#0B0D0F] text-center text-xs text-gray-400">
              ยังไม่มีรายการอาหารวันนี้ เพิ่มมื้ออาหารหรือใช้กล้อง AI สแกนจานอาหารของคุณได้เลย
            </div>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto">
              {todayMeals.map(m => (
                <div key={m.id} className="p-3.5 rounded-2xl bg-[#0B0D0F] border border-white/10 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold text-[#B6F542] uppercase">{m.mealType}</span>
                    <p className="text-xs font-bold text-white">{m.name}</p>
                    <p className="text-[11px] text-gray-400">P: {m.protein}g • C: {m.carbs}g • F: {m.fat}g</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-black text-white">{m.calories} kcal</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteMeal(m.id)}
                      className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-white/5"
                      title="ลบรายการอาหาร"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {scannerOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl bg-[#171A1D] border border-white/15 p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black flex items-center gap-2"><ScanLine className="w-5 h-5 text-[#B6F542]" /> AI Food Calorie Scanner</h3>
              <button onClick={() => setScannerOpen(false)} className="p-1.5 rounded-xl bg-white/5 text-gray-400"><X className="w-4 h-4" /></button>
            </div>
            <label className="block p-5 rounded-2xl bg-[#0B0D0F] border border-dashed border-[#B6F542]/50 text-center cursor-pointer space-y-2">
              {scanPreview ? (
                <img src={scanPreview} alt="Scanned food" className="w-full h-40 object-cover rounded-xl mb-2" />
              ) : (
                <Camera className="w-8 h-8 text-[#B6F542] mx-auto" />
              )}
              <p className="text-xs font-bold text-white">ถ่ายรูปอาหารจากกล้องมือถือ หรือเลือกไฟล์ภาพ</p>
              <input type="file" accept="image/*" capture="environment" onChange={handleAnalyzePhoto} className="hidden" />
            </label>
            {scanResult && (
              <div className="p-4 rounded-2xl bg-[#0B0D0F] border border-white/10 space-y-3">
                <p className="text-xs font-bold text-[#B6F542]">ผลประเมินอาหารเบื้องต้น (Demo Preset — แก้ไขก่อนบันทึกได้):</p>
                <div>
                  <label className="block text-[10px] text-gray-400 mb-1">ชื่อเมนู</label>
                  <input type="text" value={scanResult.name} onChange={e => setScanResult({ ...scanResult, name: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#171A1D] border border-white/10 text-xs text-white" />
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">แคลอรี (kcal)</label>
                    <input type="number" min="0" value={scanResult.calories} onChange={e => setScanResult({ ...scanResult, calories: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#171A1D] border border-white/10 text-white" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">โปรตีน (g)</label>
                    <input type="number" min="0" value={scanResult.protein} onChange={e => setScanResult({ ...scanResult, protein: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#171A1D] border border-white/10 text-white" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">คาร์บ (g)</label>
                    <input type="number" min="0" value={scanResult.carbs} onChange={e => setScanResult({ ...scanResult, carbs: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#171A1D] border border-white/10 text-white" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">ไขมัน (g)</label>
                    <input type="number" min="0" value={scanResult.fat} onChange={e => setScanResult({ ...scanResult, fat: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#171A1D] border border-white/10 text-white" />
                  </div>
                </div>
                <button
                  onClick={() => {
                    const cals = Math.max(0, Number(scanResult.calories) || 0);
                    if (!scanResult.name.trim() || cals <= 0) {
                      showToast('กรุณาระบุชื่อเมนูและแคลอรีมากกว่า 0', 'error');
                      return;
                    }
                    updateCurrentUser(prev => ({
                      ...prev,
                      nutritionLogs: [{
                        id: `meal-${Date.now()}`,
                        date: todayStr,
                        mealType,
                        name: scanResult.name.trim(),
                        calories: cals,
                        protein: Math.max(0, Number(scanResult.protein) || 0),
                        carbs: Math.max(0, Number(scanResult.carbs) || 0),
                        fat: Math.max(0, Number(scanResult.fat) || 0)
                      }, ...(prev.nutritionLogs || [])]
                    }));
                    setScannerOpen(false);
                    showToast('บันทึกผลวิเคราะห์อาหารเรียบร้อยแล้ว!');
                  }}
                  className="w-full py-3 rounded-xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-xs"
                >
                  ✓ ยืนยันและบันทึกมื้ออาหาร
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 8. PROGRESS TRACKING & PERSONAL RECORDS (PRs)
// ============================================================================
function ProgressPage({ user, updateCurrentUser, todayStr, showToast }) {
  const [weightInput, setWeightInput] = useState('');
  const [prExercise, setPrExercise] = useState('Barbell Bench Press');
  const [prWeight, setPrWeight] = useState('');
  const [prReps, setPrReps] = useState('');

  const weightLogs = useMemo(
    () => [...(user.weightLogs || [])].sort((a, b) => a.date.localeCompare(b.date)),
    [user.weightLogs]
  );
  const latestWeight = weightLogs.length ? weightLogs[weightLogs.length - 1].weight : (user.initialWeight || 68);
  const startWeight = weightLogs.length ? weightLogs[0].weight : (user.initialWeight || latestWeight);
  const weightDiff = (latestWeight - startWeight).toFixed(1);
  const heightCm = Number(user.height) || 170;
  const bmiValue = (latestWeight / Math.pow(heightCm / 100, 2)).toFixed(1);
  const bmiLabel = Number(bmiValue) < 18.5
    ? 'น้ำหนักน้อยกว่าเกณฑ์'
    : Number(bmiValue) < 23
    ? 'สมส่วน (สุขภาพดี)'
    : Number(bmiValue) < 25
    ? 'น้ำหนักเกินเล็กน้อย'
    : 'ควรควบคุมไขมันและออกกำลังกาย';

  const handleLogWeight = (e) => {
    e.preventDefault();
    const w = Number(weightInput);
    if (!weightInput || w <= 20 || w >= 350) {
      showToast('กรุณากรอกน้ำหนักตัวให้ถูกต้อง (20 - 350 kg)', 'error');
      return;
    }
    updateCurrentUser(prev => {
      const existing = prev.weightLogs || [];
      const filteredSameDay = existing.filter(item => item.date !== todayStr);
      const updated = [...filteredSameDay, { date: todayStr, weight: w }].sort((a, b) => a.date.localeCompare(b.date));
      const unlocked = new Set(prev.unlockedAchievements || []);
      if (updated.length >= 5) unlocked.add('ach-consistency');
      const nextWater = Math.round(w * 35);
      const nextCal = prev.goal === 'Fat Loss' ? Math.round(w * 25) : prev.goal === 'Muscle Building' ? Math.round(w * 33) : Math.round(w * 30);
      const nextProtein = Math.round(w * (prev.goal === 'Muscle Building' ? 1.8 : 1.5));
      return {
        ...prev,
        weightLogs: updated,
        waterTarget: nextWater,
        calorieTarget: nextCal,
        proteinTarget: nextProtein,
        dailyGoals: (prev.dailyGoals || []).map(g =>
          g.id === 'dg-2' ? { ...g, text: `ดื่มน้ำให้ครบ ${nextWater.toLocaleString()} ml` } : g
        ),
        unlockedAchievements: Array.from(unlocked)
      };
    });
    setWeightInput('');
    showToast(`บันทึกน้ำหนัก ${w} kg เรียบร้อยแล้ว`);
  };

  const handleLogPR = (e) => {
    e.preventDefault();
    if (!prWeight || !prReps || Number(prWeight) <= 0 || Number(prReps) <= 0) {
      showToast('กรุณากรอกน้ำหนักและจำนวนครั้งให้มากกว่า 0', 'error');
      return;
    }
    const newPr = {
      id: `pr-${Date.now()}`,
      exercise: prExercise,
      weight: Number(prWeight),
      reps: Number(prReps),
      date: todayStr
    };
    updateCurrentUser(prev => {
      const unlocked = new Set(prev.unlockedAchievements || []);
      unlocked.add('ach-lifter');
      return {
        ...prev,
        personalRecords: [newPr, ...(prev.personalRecords || [])],
        unlockedAchievements: Array.from(unlocked)
      };
    });
    setPrWeight('');
    setPrReps('');
    showToast('บันทึกสถิติ Personal Record (PR) ใหม่สำเร็จ! 🏆');
  };

  const handleDeletePR = (prId) => {
    updateCurrentUser(prev => ({
      ...prev,
      personalRecords: (prev.personalRecords || []).filter(p => p.id !== prId)
    }));
    showToast('ลบสถิติ PR เรียบร้อยแล้ว', 'info');
  };

  const weightsOnly = weightLogs.map(w => w.weight);
  const minW = (weightsOnly.length ? Math.min(...weightsOnly) : 60) - 2;
  const maxW = (weightsOnly.length ? Math.max(...weightsOnly) : 80) + 2;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-[#B6F542]">PROGRESS ANALYTICS</span>
        <h1 className="text-3xl font-black mt-1">ติดตามพัฒนาการ ความแข็งแรง และสถิติส่วนตัว</h1>
        <p className="text-sm text-gray-400 mt-1">
          มุ่งเน้นการพัฒนาศักยภาพและความสม่ำเสมอของคุณเองในแต่ละสัปดาห์
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-3xl bg-[#171A1D] border border-white/10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold">กราฟแนวโน้มน้ำหนักตัว (Body Weight Trend)</h3>
              <p className="text-xs text-gray-400">
                เริ่มต้น: <strong className="text-gray-200">{startWeight} kg</strong> • ล่าสุด: <strong className="text-white">{latestWeight} kg</strong> ({Number(weightDiff) > 0 ? `+${weightDiff}` : weightDiff} kg)
              </p>
              <p className="text-[11px] text-[#B6F542] mt-1">
                ส่วนสูง {heightCm} cm • ดัชนีมวลกาย (BMI): <strong>{bmiValue}</strong> ({bmiLabel})
              </p>
            </div>
            <form onSubmit={handleLogWeight} className="flex gap-2">
              <input
                type="number"
                step="0.1"
                placeholder="น้ำหนัก (kg)"
                value={weightInput}
                onChange={e => setWeightInput(e.target.value)}
                className="w-32 px-3.5 py-2 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-xs"
              >
                บันทึกน้ำหนัก
              </button>
            </form>
          </div>

          <div className="h-52 p-4 rounded-2xl bg-[#0B0D0F] border border-white/5 flex items-end gap-4 overflow-x-auto">
            {weightLogs.map((entry, idx) => {
              const pct = Math.max(18, Math.round(((entry.weight - minW) / (maxW - minW || 1)) * 100));
              return (
                <div key={entry.date || idx} className="flex-1 min-w-[56px] flex flex-col items-center justify-end h-full">
                  <span className="text-xs font-bold text-[#B6F542] mb-1.5">{entry.weight}</span>
                  <div
                    className="w-full max-w-[36px] rounded-t-xl bg-gradient-to-t from-[#B6F542]/40 to-[#B6F542]"
                    style={{ height: `${pct}%` }}
                  />
                  <span className="text-[10px] text-gray-400 mt-2">{entry.date.slice(5)}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 p-6 rounded-3xl bg-[#171A1D] border border-white/10 space-y-5">
          <div>
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#B6F542]" /> Personal Records (PRs)
            </h3>
            <p className="text-xs text-gray-400">บันทึกสถิติน้ำหนักและจำนวนครั้งสูงสุดของคุณ</p>
          </div>

          <form onSubmit={handleLogPR} className="space-y-3 p-4 rounded-2xl bg-[#0B0D0F] border border-white/10">
            <select
              value={prExercise}
              onChange={e => setPrExercise(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#171A1D] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none"
            >
              <option value="Barbell Bench Press">Barbell Bench Press</option>
              <option value="Barbell Back Squat">Barbell Back Squat</option>
              <option value="Deadlift">Deadlift</option>
              <option value="Overhead Dumbbell Press">Overhead Dumbbell Press</option>
              <option value="Push-Ups (Max Reps)">Push-Ups (Max Reps)</option>
            </select>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="number"
                placeholder="น้ำหนัก (kg)"
                value={prWeight}
                onChange={e => setPrWeight(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-[#171A1D] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none"
              />
              <input
                type="number"
                placeholder="จำนวนครั้ง (Reps)"
                value={prReps}
                onChange={e => setPrReps(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-[#171A1D] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-xs"
            >
              + บันทึกสถิติ PR ใหม่
            </button>
          </form>

          <div className="space-y-2.5 max-h-56 overflow-y-auto">
            {(user.personalRecords || []).map(pr => (
              <div key={pr.id} className="p-3.5 rounded-2xl bg-[#0B0D0F] border border-white/10 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-white">{pr.exercise}</p>
                  <p className="text-[11px] text-gray-500">วันที่บันทึก: {pr.date}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-xl bg-[#B6F542]/15 text-[#B6F542] text-xs font-black">
                    {pr.weight} kg × {pr.reps}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeletePR(pr.id)}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-white/5"
                    title="ลบสถิติ PR"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 9. FITKUB AI FITNESS ASSISTANT
// ============================================================================
function AiAssistantPage({ currentUser, programs, exercises, todayStr }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: `สวัสดีครับ${currentUser ? ` คุณ ${currentUser.fullName}` : ''}! ผมคือ **FITKUB AI** โค้ชฟิตเนสและโภชนาการส่วนตัวของคุณ 💪\n\nคุณสามารถถามผมได้ทุกเรื่องเลยครับ เช่น:\n• จัดตารางออกกำลังกายตามเวลาว่างและอุปกรณ์ที่มี\n• คำนวณแคลอรี โปรตีน และจัดเมนูอาหารลดไขมัน / เพิ่มกล้ามเนื้อ\n• ถามวิธีเล่นและเทคนิคท่าออกกำลังกายทุกท่าในคลัง (เช่น Squat, Bench Press, Plank)\n• วิเคราะห์สถิติการฝึก โภชนาการ และความก้าวหน้าของคุณใน FITKUB\n• การคาร์ดิโอ การพักฟื้น การนอนหลับ และอาการล้ากล้ามเนื้อ\n\nพิมพ์คำถามของคุณด้านล่างได้เลยครับ!`
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const quickPrompts = [
    'จัดตารางออกกำลังกายตามโปรไฟล์และเวลาว่างของฉัน',
    'วิเคราะห์สถิติการฝึกและโภชนาการของฉันวันนี้',
    'คำนวณโปรตีนและแคลอรีที่ควรทานต่อวัน',
    'แนะนำวิธีลดพุงและไขมันส่วนเกินแบบยั่งยืน',
    'อธิบายเทคนิคท่าออกกำลังกายในคลัง FITKUB',
    'วิธีพักฟื้นกล้ามเนื้อและแก้ปวดเมื่อยหลังเล่นเวท'
  ];

  const generateSmartLocalFallback = (prompt) => {
    const p = prompt.toLowerCase().trim();
    const exp = currentUser?.experience || 'Beginner';
    const goal = currentUser?.goal || 'General Health';
    const equip = currentUser?.equipment || 'Bodyweight / Dumbbells';
    const days = currentUser?.availableDays || 3;
    const latestWeight = currentUser?.weightLogs?.length
      ? currentUser.weightLogs[currentUser.weightLogs.length - 1].weight
      : (currentUser?.initialWeight || 68);
    const heightCm = Number(currentUser?.height) || 170;
    const bmi = (latestWeight / Math.pow(heightCm / 100, 2)).toFixed(1);

    const matchedExercise = exercises.find(
      ex =>
        p.includes(ex.name.toLowerCase()) ||
        p.includes(ex.nameTh.toLowerCase()) ||
        (p.includes('squat') && ex.id === 'ex-3') ||
        (p.includes('สควอท') && ex.id === 'ex-3') ||
        ((p.includes('bench') || p.includes('อก')) && ex.id === 'ex-1') ||
        ((p.includes('push') || p.includes('วิดพื้น')) && ex.id === 'ex-2') ||
        ((p.includes('lunge') || p.includes('ก้าวขา')) && ex.id === 'ex-4') ||
        ((p.includes('row') || p.includes('หลัง')) && ex.id === 'ex-5') ||
        ((p.includes('shoulder') || p.includes('ไหล่')) && ex.id === 'ex-6') ||
        ((p.includes('plank') || p.includes('แพลงก์') || p.includes('หน้าท้อง')) && ex.id === 'ex-7') ||
        ((p.includes('kettlebell') || p.includes('สวิง')) && ex.id === 'ex-8') ||
        ((p.includes('bicep') || p.includes('curl') || p.includes('แขน')) && ex.id === 'ex-9') ||
        ((p.includes('burpee') || p.includes('เบอร์พี')) && ex.id === 'ex-10')
    );

    if (matchedExercise && (p.includes('ท่า') || p.includes('วิธี') || p.includes('เล่น') || p.includes('โฟกัส') || p.includes('เทคนิค') || p.length < 30)) {
      const stepsText = matchedExercise.steps.map((s, i) => `${i + 1}. ${s}`).join('\n');
      return `🏋️ **เทคนิคท่า ${matchedExercise.name} (${matchedExercise.nameTh})**\n• **กล้ามเนื้อหลัก:** ${matchedExercise.muscle} | **อุปกรณ์:** ${matchedExercise.equipment}\n• **จำนวนที่แนะนำ:** ${matchedExercise.sets} × ${matchedExercise.reps}\n\n**ขั้นตอนการฝึกที่ถูกต้อง:**\n${stepsText}\n\n💡 **เคล็ดลับป้องกันบาดเจ็บ:** ${matchedExercise.tips}`;
    }

    if (p.includes('วิเคราะห์') || p.includes('สถิติ') || p.includes('พัฒนาการ') || p.includes('ของฉัน')) {
      const count = currentUser?.workoutHistory?.length || 0;
      const mins = currentUser?.workoutHistory?.reduce((s, w) => s + w.duration, 0) || 0;
      const calsBurned = currentUser?.workoutHistory?.reduce((s, w) => s + w.calories, 0) || 0;
      const todayWater = currentUser?.waterLogs?.[todayStr] || 0;
      return `📊 **ผลการวิเคราะห์ข้อมูลจริงของคุณใน FITKUB:**\n• **โปรไฟล์ร่างกาย:** น้ำหนักล่าสุด ${latestWeight} kg | ส่วนสูง ${heightCm} cm | BMI ${bmi}\n• **เป้าหมาย & ระดับ:** ระดับ ${exp} | เป้าหมาย ${goal}\n• **การฝึกสะสม:** ${count} ครั้ง (${mins} นาที) | เผาผลาญรวม ~${calsBurned.toLocaleString()} kcal\n• **ความสม่ำเสมอ:** Streak ${currentUser?.streak || 0} วันติด | น้ำดื่มวันนี้ ${todayWater} / ${currentUser?.waterTarget || 2500} ml\n\n**คำแนะนำจาก FITKUB AI:**\n1. คุณกำลังมาถูกทางแล้วครับ แนะนำให้รักษาความถี่ ${days} วัน/สัปดาห์\n2. โฟกัสการดื่มน้ำให้ได้ ~${Math.round(latestWeight * 35).toLocaleString()} ml และทานโปรตีนให้ถึง ~${Math.round(latestWeight * 1.6)}g/วัน เพื่อฟื้นฟูกล้ามเนื้อเต็มประสิทธิภาพครับ`;
    }

    if (
      p.includes('อาหาร') || p.includes('กิน') || p.includes('โปรตีน') ||
      p.includes('แคล') || p.includes('ลดพุง') || p.includes('ลดไขมัน') ||
      p.includes('ลดน้ำหนัก') || p.includes('เพิ่มน้ำหนัก') || p.includes('เมนู') || p.includes('น้ำ')
    ) {
      const proteinMin = Math.round(latestWeight * 1.4);
      const proteinMax = Math.round(latestWeight * 1.8);
      const estTdee = Math.round(latestWeight * 30);
      const fatLossCal = estTdee - 400;
      const bulkCal = estTdee + 300;

      return `🥗 **คำแนะนำด้านโภชนาการ (อ้างอิงน้ำหนักตัว ${latestWeight} kg):**\n• **โปรตีนที่แนะนำ:** ${proteinMin} – ${proteinMax} กรัม/วัน (ช่วยซ่อมแซมกล้ามเนื้อและอิ่มนาน)\n• **พลังงานเป้าหมาย (โดยประมาณ):**\n  - ลดไขมัน/ลดพุง: ~${fatLossCal.toLocaleString()} kcal/วัน (เน้นโปรตีนสูง ลดน้ำตาลและของทอด)\n  - เพิ่มกล้ามเนื้อ: ~${bulkCal.toLocaleString()} kcal/วัน (เพิ่มคาร์บเชิงซ้อนเช่น ข้าวกล้อง มันหวาน)\n• **น้ำดื่ม:** ~${Math.round(latestWeight * 35).toLocaleString()} ml/วัน\n\n**ตัวอย่างเมนูหาง่าย:** อกไก่ย่าง/ต้ม + ข้าวกล้อง + ผักลวก, ไข่ต้ม, ปลาแซลมอน, โยเกิร์ตไขมันต่ำ หรือเวย์โปรตีนหลังฝึกครับ\n*(ค่าประมาณการเบื้องต้น ไม่ใช่คำแนะนำทางการแพทย์)*`;
    }

    if (p.includes('ตาราง') || p.includes('โปรแกรม') || p.includes('เวลา') || p.includes('เริ่ม') || p.includes('มือใหม่')) {
      const matchedProgs = programs.slice(0, 3).map(pr => `• **${pr.titleTh}** (${pr.durationMinutes} นาที • ${pr.difficulty})`).join('\n');
      return `🗓️ **แผนการฝึกแนะนำสำหรับระดับ ${exp} (${days} วัน/สัปดาห์ • อุปกรณ์: ${equip}):**\n• **วันที่ 1:** Full Body Strength (เน้นท่าหลัก 3-4 ท่า ท่าละ 3-4 เซต)\n• **วันที่ 2:** พักฟื้น Active Recovery (เดินเร็ว 20-30 นาที + ยืดเหยียด)\n• **วันที่ 3:** Upper & Core Focus (อก หลัง ไหล่ และแกนกลางลำตัว)\n• **วันที่ 4:** Lower Body & Cardio Conditioning (ขา สะโพก และเบิร์นไขมัน)\n\n**โปรแกรมใน FITKUB ที่เหมาะกับคุณ:**\n${matchedProgs}\n\nสามารถกดเข้าเมนู **Workouts** แล้วกด "เปิดโหมดฝึก" ได้ทันทีครับ!`;
    }

    if (p.includes('คาร์ดิโอ') || p.includes('cardio') || p.includes('วิ่ง') || p.includes('เดิน') || p.includes('hiit')) {
      return `🏃 **แนวทางการทำ Cardio เพื่อเผาผลาญและหัวใจแข็งแรง:**\n1. **Zone 2 Cardio (เดินชัน / วิ่งเหยาะ / ปั่นจักรยาน):** 30-45 นาที 2-3 ครั้ง/สัปดาห์ ช่วยดึงไขมันมาใช้เป็นพลังงานโดยไม่ล้าเกินไป\n2. **HIIT (ฝึกหนักสลับพัก):** 15-20 นาที 1-2 ครั้ง/สัปดาห์ ช่วยกระตุ้นการเผาผลาญต่อเนื่องหลังฝึก (ใช้โหมด HIIT ในเมนู **Timer** ได้เลยครับ)\n3. **ลำดับการฝึก:** หากเล่นเวทวันเดียวกัน แนะนำให้ **เล่นเวทก่อน แล้วค่อยคาร์ดิโอ 15-20 นาที** เพื่อรักษาแรงในการยกเวทครับ`;
    }

    if (p.includes('พักฟื้น') || p.includes('ปวด') || p.includes('เมื่อย') || p.includes('นอน') || p.includes('บาดเจ็บ') || p.includes('doms')) {
      return `🛌 **คู่มือการพักฟื้นและดูแลอาการล้ากล้ามเนื้อ:**\n1. **อาการปวดตึงหลังฝึก (DOMS):** เป็นเรื่องปกติเมื่อกล้ามเนื้อถูกกระตุ้น จะค่อยๆ ดีขึ้นใน 24-72 ชั่วโมง สามารถเดินเบาๆ หรือยืดเหยียดเพื่อเพิ่มการไหลเวียนเลือดได้\n2. **การนอนหลับ:** ควรนอนให้ได้ 7-8 ชั่วโมง เพื่อให้ร่างกายหลั่ง Growth Hormone ซ่อมแซมกล้ามเนื้อ\n3. **สารอาหาร:** ทานโปรตีนให้เพียงพอและดื่มน้ำสม่ำเสมอ\n\n⚠️ *ข้อควรระวัง: หากมีอาการปวดแปลบที่ข้อต่อ บวม หรือเจ็บเฉียบพลัน ควรหยุดฝึกท่าดังกล่าวทันทีและปรึกษาแพทย์ครับ*`;
    }

    return `🤖 **FITKUB AI ตอบคำถาม: "${prompt}"**\n\nเพื่อให้เกิดผลลัพธ์ที่ดีและปลอดภัยที่สุดสำหรับระดับ **${exp}** (เป้าหมาย: **${goal}**) ผมสรุปแนวทางปฏิบัติที่นำไปใช้ได้ทันทีดังนี้ครับ:\n\n1. **การฝึกซ้อม:** วอร์มอัพ 5-10 นาทีก่อนเริ่ม โฟกัสท่าทางที่ถูกต้องมากกว่าการใช้น้ำหนักมากเกินไป และพักระหว่างเซต 45-90 วินาที\n2. **ความสม่ำเสมอ:** ฝึกตามตาราง ${days} วัน/สัปดาห์ และบันทึกผลใน **FITKUB Dashboard** ทุกครั้งเพื่อติดตามพัฒนาการ\n3. **โภชนาการและการพักผ่อน:** ทานโปรตีนให้เพียงพอ (~${Math.round(latestWeight * 1.5)}g/วัน) ดื่มน้ำ 2-2.5 ลิตร และนอนพักผ่อน 7-8 ชั่วโมง\n\nหากต้องการให้ผมเจาะลึกเรื่อง **การจัดตารางรายวัน, คำนวณอาหาร, หรือเทคนิคท่าฝึกเฉพาะจุด** พิมพ์ถามต่อได้เลยครับ!`;
  };

  const handleSend = async (customText) => {
    const query = (customText || input).trim();
    if (!query || loading) return;

    const updatedHistory = [...messages, { role: 'user', text: query }];
    setMessages(updatedHistory);
    setInput('');
    setLoading(true);

    const apiKey = import.meta.env?.VITE_GEMINI_API_KEY || '';
    if (!apiKey) {
      const fallback = generateSmartLocalFallback(query);
      setMessages(prev => [...prev, { role: 'assistant', text: fallback }]);
      setLoading(false);
      return;
    }

    try {
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

      const exerciseCatalogSummary = exercises
        .map(e => `${e.name} (${e.nameTh}, ${e.muscle}, ${e.equipment})`)
        .join(', ');
      const programCatalogSummary = programs
        .map(pr => `${pr.title} (${pr.titleTh}, ${pr.difficulty}, ${pr.durationMinutes}m)`)
        .join(', ');

      const userContext = currentUser
        ? `User Profile: Name=${currentUser.fullName}, Weight=${currentUser.weightLogs?.[currentUser.weightLogs.length - 1]?.weight || currentUser.initialWeight || 68}kg, Height=${currentUser.height || 170}cm, Level=${currentUser.experience}, Goal=${currentUser.goal}, Equipment=${currentUser.equipment}, AvailableDays=${currentUser.availableDays}/week, WorkoutsCompleted=${currentUser.workoutHistory.length}, Streak=${currentUser.streak} days, CalorieTarget=${currentUser.calorieTarget}kcal, WaterTarget=${currentUser.waterTarget}ml.`
        : 'User is a guest exploring FITKUB.';

      const systemPrompt = `You are FITKUB AI, an expert, versatile Thai fitness, nutrition, exercise science, and wellness coach on the FITKUB platform.
Capabilities & Rules:
1. Answer ANY question the user asks thoroughly, clearly, and practically in friendly Thai (with standard English fitness terms where helpful).
2. Cover all domains: workout programming, exercise form & biomechanics, calorie/macro calculation, Thai meal ideas, fat loss, muscle hypertrophy, cardio/HIIT, recovery, sleep, mobility, motivation, and habit building.
3. Reference FITKUB's real programs (${programCatalogSummary}) and exercise library (${exerciseCatalogSummary}) when relevant.
4. Personalize responses using the user's real profile data: ${userContext}
5. Safety guardrail: Never diagnose medical conditions, prescribe medication, or recommend dangerous exercises. Add a brief medical disclaimer when discussing pain or nutrition targets.
6. Format answers cleanly with bullet points and actionable steps.`;

      const conversationContents = updatedHistory.slice(-8).map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.text }]
      }));

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: conversationContents,
          systemInstruction: { parts: [{ text: systemPrompt }] }
        })
      });

      if (!response.ok) throw new Error('API unavailable');
      const data = await response.json();
      const replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!replyText) throw new Error('Empty response');

      setMessages(prev => [...prev, { role: 'assistant', text: replyText }]);
    } catch {
      const fallback = generateSmartLocalFallback(query);
      setMessages(prev => [...prev, { role: 'assistant', text: fallback }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#B6F542]">INTELLIGENT COACHING</span>
          <h1 className="text-3xl font-black mt-1 flex items-center gap-2.5">
            FITKUB AI Assistant <Sparkles className="w-6 h-6 text-[#B6F542]" />
          </h1>
        </div>
        <span className="text-[11px] text-gray-400 bg-[#171A1D] px-3 py-1.5 rounded-xl border border-white/10">
          คำแนะนำเพื่อการออกกำลังกาย ไม่ใช่การวินิจฉัยโรค
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {quickPrompts.map((qp, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(qp)}
            className="px-3.5 py-2 rounded-xl bg-[#171A1D] border border-white/10 hover:border-[#B6F542]/50 text-xs text-gray-200 transition text-left"
          >
            ✨ {qp}
          </button>
        ))}
      </div>

      <div className="rounded-3xl bg-[#171A1D] border border-white/10 overflow-hidden flex flex-col h-[520px]">
        <div className="flex-1 p-5 sm:p-6 overflow-y-auto space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] p-4 rounded-2xl text-sm whitespace-pre-line leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-[#B6F542] text-[#0B0D0F] font-semibold'
                    : 'bg-[#0B0D0F] border border-white/10 text-gray-200'
                }`}
              >
                {m.role === 'assistant' ? renderFormattedText(m.text) : m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="px-4 py-3 rounded-2xl bg-[#0B0D0F] border border-white/10 text-xs text-[#B6F542] flex items-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin" /> FITKUB AI กำลังวิเคราะห์ข้อมูล...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="p-4 bg-[#0B0D0F] border-t border-white/10 flex gap-2.5"
        >
          <input
            type="text"
            placeholder="พิมพ์คำถามเกี่ยวกับการออกกำลังกาย ตารางฝึก หรือโภชนาการ..."
            value={input}
            onChange={e => setInput(e.target.value)}
            className="flex-1 px-4 py-3 rounded-xl bg-[#171A1D] border border-white/10 text-sm text-white focus:border-[#B6F542] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-3 rounded-xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-sm hover:bg-[#c5fa64] transition flex items-center gap-1.5"
          >
            <Send className="w-4 h-4" /> ส่ง
          </button>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// 10. GAMIFICATION SYSTEM (XP, LEVELS, CHALLENGES, ACHIEVEMENTS, LEADERBOARD)
// ============================================================================
function GamificationPage({ user, users, updateCurrentUser, getLevelFromXp, getXpProgress, showToast, todayStr }) {
  const level = getLevelFromXp(user.xp);
  const xpPct = getXpProgress(user.xp);

  const weekStartStr = getLocalDateString(-6);
  const todayMins = user.workoutHistory.filter(w => w.date === todayStr).reduce((s, w) => s + w.duration, 0);
  const todayWater = user.waterLogs?.[todayStr] || 0;
  const weekWorkouts = user.workoutHistory.filter(w => w.date >= weekStartStr).length;
  const getChallengeProgress = (chId) => {
    if (chId === 'ch-1') return todayMins;
    if (chId === 'ch-2') return todayWater;
    if (chId === 'ch-3') return weekWorkouts;
    return 0;
  };

  const handleClaimChallenge = (ch) => {
    if (user.claimedChallenges?.includes(ch.id)) return;
    updateCurrentUser(prev => ({
      ...prev,
      xp: (prev.xp || 0) + ch.xp,
      claimedChallenges: [...(prev.claimedChallenges || []), ch.id]
    }));
    showToast(`รับรางวัลภารกิจ "${ch.title}" +${ch.xp} XP สำเร็จ! 🎉`);
  };

  const leaderboardUsers = useMemo(() => {
    return users
      .filter(u => u.leaderboardOptIn !== false)
      .sort((a, b) => (b.xp || 0) - (a.xp || 0));
  }, [users]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-[#171A1D] border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#B6F542] text-[#0B0D0F] flex flex-col items-center justify-center font-black">
            <span className="text-[10px] uppercase">LEVEL</span>
            <span className="text-2xl leading-none">{level}</span>
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black">FITKUB Arena & Achievements</h1>
            <p className="text-sm text-gray-400">สะสม XP จากการออกกำลังกาย ทำภารกิจ และปลดล็อกเหรียญเกียรติยศ</p>
          </div>
        </div>

        <div className="w-full md:w-72 space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-[#B6F542]">{user.xp} Total XP</span>
            <span className="text-gray-400">Streak: {user.streak} วัน 🔥</span>
          </div>
          <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full bg-[#B6F542] rounded-full" style={{ width: `${xpPct}%` }} />
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-black mb-4">Daily & Weekly Challenges</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {INITIAL_CHALLENGES.map(ch => {
            const currentVal = getChallengeProgress(ch.id);
            const completed = currentVal >= ch.target;
            const claimed = user.claimedChallenges?.includes(ch.id);
            const pct = Math.min(100, Math.round((currentVal / ch.target) * 100));

            return (
              <div key={ch.id} className="p-6 rounded-3xl bg-[#171A1D] border border-white/10 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2.5 py-1 rounded-lg bg-white/5 text-[11px] font-bold text-[#B6F542]">
                      {ch.type} Challenge
                    </span>
                    <span className="text-xs font-extrabold text-[#B6F542]">+{ch.xp} XP</span>
                  </div>
                  <h3 className="font-bold text-base text-white">{ch.title}</h3>
                  <p className="text-xs text-gray-400 mt-1">{ch.desc}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">ความคืบหน้า</span>
                    <span className="font-bold text-white">{currentVal} / {ch.target} {ch.unit}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full bg-[#B6F542] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <button
                    disabled={!completed || claimed}
                    onClick={() => handleClaimChallenge(ch)}
                    className={`w-full mt-2 py-2.5 rounded-xl text-xs font-extrabold transition ${
                      claimed
                        ? 'bg-white/10 text-gray-400 cursor-default'
                        : completed
                        ? 'bg-[#B6F542] text-[#0B0D0F] hover:bg-[#c5fa64]'
                        : 'bg-[#0B0D0F] text-gray-500 border border-white/10 cursor-not-allowed'
                    }`}
                  >
                    {claimed ? '✓ รับรางวัลแล้ว' : completed ? `รับรางวัล +${ch.xp} XP` : 'กำลังดำเนินการ'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-3xl bg-[#171A1D] border border-white/10">
          <h2 className="text-xl font-black mb-4">Achievement Badges</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {ACHIEVEMENTS_LIST.map(ach => {
              const unlocked = user.unlockedAchievements?.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`p-4 rounded-2xl border flex items-center gap-4 ${
                    unlocked
                      ? 'bg-[#0B0D0F] border-[#B6F542]/40'
                      : 'bg-[#0B0D0F]/50 border-white/5 opacity-55'
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#171A1D] flex items-center justify-center text-2xl shrink-0">
                    {ach.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-white">{ach.title}</h4>
                      {unlocked && <CheckCircle2 className="w-4 h-4 text-[#B6F542]" />}
                    </div>
                    <p className="text-xs text-gray-400">{ach.desc}</p>
                    <p className="text-[11px] text-[#B6F542] font-bold mt-1">+{ach.xp} XP</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 p-6 rounded-3xl bg-[#171A1D] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black">Leaderboard (สมัครใจ)</h2>
              <p className="text-xs text-gray-400">จัดอันดับจากวินัยและ XP สะสม</p>
            </div>
            <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={user.leaderboardOptIn !== false}
                onChange={e => updateCurrentUser({ leaderboardOptIn: e.target.checked })}
                className="accent-[#B6F542]"
              />
              แสดงชื่อฉัน
            </label>
          </div>

          <div className="space-y-2.5">
            {leaderboardUsers.map((u, idx) => (
              <div
                key={u.id}
                className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                  u.id === user.id
                    ? 'bg-[#B6F542]/15 border-[#B6F542]/50'
                    : 'bg-[#0B0D0F] border-white/10'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-6 text-center font-black text-sm ${idx === 0 ? 'text-[#B6F542]' : 'text-gray-400'}`}>
                    #{idx + 1}
                  </span>
                  <UserAvatarDisplay user={u} sizeClass="w-9 h-9 text-xs" />
                  <div>
                    <p className="text-xs font-bold text-white">{u.fullName}</p>
                    <p className="text-[11px] text-gray-400">Lv.{getLevelFromXp(u.xp)} • Streak {u.streak}d</p>
                  </div>
                </div>
                <span className="text-xs font-black text-[#B6F542]">{u.xp} XP</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 11. COMMUNITY HUB
// ============================================================================
function CommunityPage({ currentUser, users, posts, setPosts, updateCurrentUser, navigateTo, showToast, openPublicProfile }) {
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostTag, setNewPostTag] = useState('Milestone');
  const [newPostImage, setNewPostImage] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [imageUrlDraft, setImageUrlDraft] = useState('');
  const [commentInputs, setCommentInputs] = useState({});

  const formatRelativeTime = (createdAt, fallbackLabel) => {
    if (!createdAt) return fallbackLabel || 'เมื่อสักครู่';
    const diffMin = Math.floor((Date.now() - createdAt) / 60000);
    if (diffMin < 1) return 'เมื่อสักครู่';
    if (diffMin < 60) return `${diffMin} นาทีที่แล้ว`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr} ชั่วโมงที่แล้ว`;
    return `${Math.floor(diffHr / 24)} วันที่แล้ว`;
  };

  const handleImageFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('กรุณาเลือกไฟล์รูปภาพเท่านั้น', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 800;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.72);
        setNewPostImage(compressedDataUrl);
        setShowUrlInput(false);
        showToast('แนบรูปภาพเรียบร้อยแล้ว');
      };
      img.onerror = () => {
        showToast('ไม่สามารถอ่านไฟล์รูปภาพนี้ได้ กรุณาลองไฟล์อื่น', 'error');
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleApplyImageUrl = () => {
    const trimmed = imageUrlDraft.trim();
    if (!trimmed) return;
    setNewPostImage(trimmed);
    setImageUrlDraft('');
    setShowUrlInput(false);
    showToast('แนบลิงก์รูปภาพเรียบร้อยแล้ว');
  };

  const handleCreatePost = (e) => {
    e.preventDefault();
    if (!currentUser) {
      showToast('กรุณาเข้าสู่ระบบเพื่อโพสต์แบ่งปันประสบการณ์', 'error');
      navigateTo('login');
      return;
    }
    if (!newPostContent.trim() && !newPostImage) return;

    const created = {
      id: `post-${Date.now()}`,
      userId: currentUser.id,
      authorName: currentUser.fullName,
      authorHandle: `@${currentUser.username}`,
      authorLevel: Math.floor((currentUser.xp || 0) / 250) + 1,
      avatar: currentUser.avatar,
      avatarImage: currentUser.avatarImage || null,
      avatarFrame: currentUser.avatarFrame || 'frame-default',
      createdAt: Date.now(),
      timestamp: 'เมื่อสักครู่',
      tag: newPostTag,
      content: newPostContent.trim(),
      image: newPostImage || null,
      likes: [],
      comments: [],
      reportedBy: [],
      reports: 0
    };
    setPosts(prev => [created, ...prev]);
    setNewPostContent('');
    setNewPostImage('');
    setShowUrlInput(false);
    showToast('โพสต์ความสำเร็จของคุณลงใน Community แล้ว!');
  };

  const handleDeletePost = (postId) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
    showToast('ลบโพสต์เรียบร้อยแล้ว', 'info');
  };

  const toggleLike = (postId) => {
    if (!currentUser) {
      showToast('กรุณาเข้าสู่ระบบเพื่อกดถูกใจ', 'error');
      return;
    }
    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      const liked = p.likes.includes(currentUser.id);
      return {
        ...p,
        likes: liked ? p.likes.filter(id => id !== currentUser.id) : [...p.likes, currentUser.id]
      };
    }));
  };

  const handleAddComment = (postId) => {
    if (!currentUser) {
      showToast('กรุณาเข้าสู่ระบบเพื่อแสดงความคิดเห็น', 'error');
      return;
    }
    const text = (commentInputs[postId] || '').trim();
    if (!text) return;
    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      return {
        ...p,
        comments: [...p.comments, { id: `c-${Date.now()}`, userId: currentUser.id, author: currentUser.fullName, text }]
      };
    }));
    setCommentInputs(prev => ({ ...prev, [postId]: '' }));
  };

  const handleToggleFollow = (targetUserId) => {
    if (!currentUser || targetUserId === currentUser.id) return;
    const isFollowing = currentUser.following?.includes(targetUserId);
    updateCurrentUser(prev => ({
      ...prev,
      following: isFollowing
        ? prev.following.filter(id => id !== targetUserId)
        : [...(prev.following || []), targetUserId]
    }));
    showToast(isFollowing ? 'เลิกติดตามสมาชิกแล้ว' : 'ติดตามสมาชิกเรียบร้อยแล้ว');
  };

  const handleReportPost = (postId) => {
    const reporterKey = currentUser?.id || 'guest';
    const target = posts.find(p => p.id === postId);
    if (target?.reportedBy?.includes(reporterKey)) {
      showToast('คุณได้รายงานโพสต์นี้ไปแล้ว', 'info');
      return;
    }
    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      const nextReportedBy = [...(p.reportedBy || []), reporterKey];
      return { ...p, reportedBy: nextReportedBy, reports: (p.reports || 0) + 1 };
    }));
    showToast('ส่งรายงานเนื้อหาให้ผู้ดูแลระบบตรวจสอบเรียบร้อยแล้ว', 'info');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-[#B6F542]">FITKUB COMMUNITY</span>
        <h1 className="text-3xl font-black mt-1">แบ่งปันความสำเร็จและสร้างแรงบันดาลใจร่วมกัน</h1>
      </div>

      <form onSubmit={handleCreatePost} className="p-6 rounded-3xl bg-[#171A1D] border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-gray-300">แชร์ประสบการณ์หรือความก้าวหน้าของคุณ</span>
          <select
            value={newPostTag}
            onChange={e => setNewPostTag(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-[#B6F542] font-bold focus:outline-none"
          >
            <option value="Milestone">🏆 Milestone</option>
            <option value="Workout Tip">💪 Workout Tip</option>
            <option value="Nutrition & Streak">🥗 Nutrition & Streak</option>
          </select>
        </div>
        <textarea
          rows="3"
          placeholder="วันนี้คุณฝึกโปรแกรมอะไร หรือทำลายสถิติใหม่อะไรบ้าง? เล่าให้เพื่อนๆ ฟัง..."
          value={newPostContent}
          onChange={e => setNewPostContent(e.target.value)}
          className="w-full p-4 rounded-2xl bg-[#0B0D0F] border border-white/10 text-sm text-white focus:border-[#B6F542] focus:outline-none"
        />

        {showUrlInput && (
          <div className="flex gap-2">
            <input
              type="url"
              placeholder="วางลิงก์รูปภาพ (https://...)"
              value={imageUrlDraft}
              onChange={e => setImageUrlDraft(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleApplyImageUrl}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-[#B6F542] hover:text-[#0B0D0F] text-xs font-bold transition"
            >
              ตกลง
            </button>
          </div>
        )}

        {newPostImage && (
          <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-[#0B0D0F]">
            <img
              src={newPostImage}
              alt="Preview"
              onError={(e) => {
                e.currentTarget.src = 'https://placehold.co/800x450/171A1D/B6F542?text=FITKUB+Photo';
              }}
              className="w-full max-h-72 object-cover"
            />
            <button
              type="button"
              onClick={() => setNewPostImage('')}
              className="absolute top-3 right-3 p-2 rounded-xl bg-[#0B0D0F]/85 text-white hover:bg-red-500 transition"
              title="ลบรูปภาพ"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <label className="px-3.5 py-2 rounded-xl bg-[#0B0D0F] border border-white/10 hover:border-[#B6F542]/50 text-xs font-bold text-gray-200 cursor-pointer flex items-center gap-1.5 transition">
              <ImageIcon className="w-4 h-4 text-[#B6F542]" />
              อัปโหลดรูปภาพ
              <input
                type="file"
                accept="image/*"
                onChange={handleImageFileUpload}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={() => setShowUrlInput(!showUrlInput)}
              className="px-3.5 py-2 rounded-xl bg-[#0B0D0F] border border-white/10 hover:border-[#B6F542]/50 text-xs font-bold text-gray-300 flex items-center gap-1.5 transition"
            >
              <Link2 className="w-4 h-4 text-sky-400" />
              ใส่ลิงก์รูป
            </button>
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-xs hover:bg-[#c5fa64] transition"
          >
            โพสต์ลง Community
          </button>
        </div>
      </form>

      <div className="space-y-5">
        {posts.map(post => {
          const liveAuthor = users.find(u => u.id === post.userId);
          const authorName = liveAuthor?.fullName || post.authorName;
          const authorHandle = liveAuthor ? `@${liveAuthor.username}` : post.authorHandle;
          const authorLevel = liveAuthor ? Math.floor((liveAuthor.xp || 0) / 250) + 1 : post.authorLevel;
          const isLiked = currentUser && post.likes.includes(currentUser.id);
          const isFollowing = currentUser?.following?.includes(post.userId);
          const canDelete = currentUser && (currentUser.id === post.userId || currentUser.role === 'admin');

          return (
            <div key={post.id} className="p-6 rounded-3xl bg-[#171A1D] border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <div
                  className="flex items-center gap-3 cursor-pointer"
                  onClick={() => liveAuthor && openPublicProfile(liveAuthor.username)}
                >
                  <UserAvatarDisplay
                    user={{
                      fullName: authorName,
                      avatar: liveAuthor?.avatar ?? post.avatar,
                      avatarImage: liveAuthor ? liveAuthor.avatarImage : post.avatarImage,
                      avatarFrame: liveAuthor ? liveAuthor.avatarFrame : post.avatarFrame
                    }}
                    sizeClass="w-11 h-11 text-sm"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-white hover:text-[#B6F542] transition">{authorName}</h4>
                      <span className="px-2 py-0.5 rounded bg-white/5 text-[10px] text-[#B6F542] font-bold">
                        Lv.{authorLevel}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400">{authorHandle} • {formatRelativeTime(post.createdAt, post.timestamp)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {currentUser && post.userId !== currentUser.id && (
                    <button
                      onClick={() => handleToggleFollow(post.userId)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                        isFollowing
                          ? 'bg-white/10 border-white/20 text-white'
                          : 'bg-[#B6F542]/15 border-[#B6F542]/40 text-[#B6F542]'
                      }`}
                    >
                      {isFollowing ? 'กำลังติดตาม' : '+ ติดตาม'}
                    </button>
                  )}
                  {canDelete && (
                    <button
                      onClick={() => handleDeletePost(post.id)}
                      className="p-2 rounded-xl text-gray-500 hover:text-red-400 hover:bg-white/5"
                      title="ลบโพสต์"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => handleReportPost(post.id)}
                    className="p-2 rounded-xl text-gray-500 hover:text-red-400 hover:bg-white/5"
                    title="รายงานเนื้อหาที่ไม่เหมาะสม"
                  >
                    <Flag className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <span className="inline-block px-3 py-1 rounded-full bg-[#0B0D0F] border border-white/10 text-[11px] font-bold text-[#B6F542]">
                {post.tag}
              </span>

              {post.content && (
                <p className="text-sm text-gray-200 leading-relaxed">{post.content}</p>
              )}

              {post.image && (
                <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#0B0D0F]">
                  <img
                    src={post.image}
                    alt={post.tag}
                    onError={(e) => {
                      e.currentTarget.src = 'https://placehold.co/800x450/171A1D/B6F542?text=FITKUB+Community';
                    }}
                    className="w-full max-h-96 object-cover"
                  />
                </div>
              )}

              <div className="pt-3 border-t border-white/10 flex items-center gap-6 text-xs">
                <button
                  onClick={() => toggleLike(post.id)}
                  className={`flex items-center gap-1.5 font-bold transition ${
                    isLiked ? 'text-rose-400' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                  {post.likes.length} ถูกใจ
                </button>
                <span className="flex items-center gap-1.5 text-gray-400 font-bold">
                  <MessageSquare className="w-4 h-4" />
                  {post.comments.length} ความคิดเห็น
                </span>
              </div>

              <div className="space-y-2.5 pt-2">
                {post.comments.map(c => (
                  <div key={c.id} className="p-3 rounded-2xl bg-[#0B0D0F] text-xs flex items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-[#B6F542] mr-2">{c.author}:</span>
                      <span className="text-gray-300">{c.text}</span>
                    </div>
                  </div>
                ))}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="เขียนความคิดเห็นให้กำลังใจ..."
                    value={commentInputs[post.id] || ''}
                    onChange={e => setCommentInputs(prev => ({ ...prev, [post.id]: e.target.value }))}
                    className="flex-1 px-3.5 py-2 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white focus:border-[#B6F542] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddComment(post.id)}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-[#B6F542] hover:text-[#0B0D0F] text-xs font-bold transition"
                  >
                    ส่ง
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 12. USER PROFILE SETTINGS & AVATAR FRAME STUDIO PAGE
// ============================================================================
function ProfileSettingsPage({ user, updateCurrentUser, handleLogout, showToast, navigateTo, openPublicProfile }) {
  const [fullName, setFullName] = useState(user.fullName);
  const [avatar, setAvatar] = useState(user.avatar);
  const [avatarImage, setAvatarImage] = useState(user.avatarImage || null);
  const [avatarFrame, setAvatarFrame] = useState(user.avatarFrame || 'frame-default');
  const [height, setHeight] = useState(user.height || 170);
  const [experience, setExperience] = useState(user.experience);
  const [goal, setGoal] = useState(user.goal);
  const [equipment, setEquipment] = useState(user.equipment);
  const [availableDays, setAvailableDays] = useState(user.availableDays);
  const [calorieTarget, setCalorieTarget] = useState(user.calorieTarget);
  const [waterTarget, setWaterTarget] = useState(user.waterTarget);
  const [publicProfileEnabled, setPublicProfileEnabled] = useState(user.publicProfileEnabled !== false);
  const [copiedLink, setCopiedLink] = useState(false);

  const customDomain = (typeof window !== 'undefined' && localStorage.getItem('fitkub_custom_domain')) || 'fitkub.io';
  const shareableProfileUrl = `https://${customDomain}/u/${encodeURIComponent(user.username)}`;

  const handleCopyProfileLink = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareableProfileUrl);
      } else {
        const ta = document.createElement('textarea');
        ta.value = shareableProfileUrl;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedLink(true);
      showToast(`คัดลอกลิงก์โปรไฟล์ ${shareableProfileUrl} แล้ว!`);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      showToast('ไม่สามารถคัดลอกอัตโนมัติได้ กรุณากดคัดลอกด้วยตนเอง', 'error');
    }
  };

  const handleProfilePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('กรุณาเลือกไฟล์รูปภาพเท่านั้น', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        setAvatarImage(canvas.toDataURL('image/jpeg', 0.82));
        showToast('อัปโหลดรูปโปรไฟล์เรียบร้อยแล้ว กด "บันทึกการเปลี่ยนแปลง" เพื่อยืนยัน');
      };
      img.onerror = () => {
        showToast('ไม่สามารถประมวลผลรูปภาพนี้ได้ กรุณาเลือกไฟล์อื่น', 'error');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSelectFrame = (frame) => {
    if (!frame.isUnlocked(user)) {
      showToast(`กรอบ "${frame.name}" ยังไม่ปลดล็อก: ${frame.unlockHint}`, 'error');
      return;
    }
    setAvatarFrame(frame.id);
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateCurrentUser({
      fullName: fullName.trim() || user.fullName,
      avatar,
      avatarImage,
      avatarFrame,
      height: Math.max(100, Math.min(250, Number(height) || 170)),
      experience,
      goal,
      equipment,
      availableDays: Math.max(1, Math.min(7, Number(availableDays) || 3)),
      calorieTarget: Math.max(800, Number(calorieTarget) || 2000),
      waterTarget: Math.max(500, Number(waterTarget) || 2500),
      publicProfileEnabled
    });
    showToast('บันทึกข้อมูลส่วนตัว รูปโปรไฟล์ และกรอบรูปเรียบร้อยแล้ว! ✨');
  };

  const unlockedCount = AVATAR_FRAMES.filter(f => f.isUnlocked(user)).length;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#B6F542]">ACCOUNT & PROFILE STUDIO</span>
          <h1 className="text-3xl font-black mt-1">ตกแต่งโปรไฟล์และจัดการข้อมูลส่วนตัว</h1>
        </div>
        <button
          onClick={handleLogout}
          className="px-4 py-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs font-bold flex items-center gap-2"
        >
          <LogOut className="w-4 h-4" /> ออกจากระบบ
        </button>
      </div>

      <div className="p-5 sm:p-6 rounded-3xl bg-[#171A1D] border border-[#B6F542]/35 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#B6F542] flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5" /> SHAREABLE WEBSITE PROFILE LINK
            </span>
            <h3 className="text-base font-black text-white mt-0.5">ลิงก์เว็บไซต์โปรไฟล์สาธารณะของคุณ</h3>
            <p className="text-xs text-gray-400">แชร์ลิงก์นี้ให้เพื่อนหรือโค้ชเพื่อดูโปรไฟล์ สถิติการฝึก และกรอบรูปของคุณ</p>
          </div>
          <label className="flex items-center gap-2 text-xs font-bold text-gray-200 cursor-pointer bg-[#0B0D0F] px-3 py-2 rounded-xl border border-white/10 self-start">
            <input
              type="checkbox"
              checked={publicProfileEnabled}
              onChange={e => {
                setPublicProfileEnabled(e.target.checked);
                updateCurrentUser({ publicProfileEnabled: e.target.checked });
              }}
              className="accent-[#B6F542]"
            />
            <span>เปิดลิงก์สาธารณะ</span>
          </label>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="flex-1 px-4 py-3 rounded-2xl bg-[#0B0D0F] border border-white/10 text-xs font-mono text-[#B6F542] flex items-center justify-between gap-2 overflow-x-auto">
            <span className="truncate">{shareableProfileUrl}</span>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyProfileLink}
              className="px-4 py-3 rounded-2xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-xs hover:bg-[#c5fa64] transition flex items-center gap-1.5"
            >
              {copiedLink ? <><Check className="w-4 h-4" /> คัดลอกแล้ว</> : <><Link2 className="w-4 h-4" /> คัดลอกลิงก์</>}
            </button>
            <button
              type="button"
              onClick={() => openPublicProfile ? openPublicProfile(user.username) : navigateTo('public-profile')}
              className="px-4 py-3 rounded-2xl bg-[#0B0D0F] border border-white/15 text-xs font-bold text-white hover:border-[#B6F542]/50 transition"
            >
              เปิดดูหน้าลิงก์ →
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="p-6 sm:p-8 rounded-3xl bg-[#171A1D] border border-white/10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div className="flex items-center gap-4">
            <UserAvatarDisplay
              user={user}
              avatarOverride={avatar}
              photoOverride={avatarImage}
              frameIdOverride={avatarFrame}
              sizeClass="w-20 h-20 text-2xl"
            />
            <div>
              <p className="font-black text-lg text-white">{fullName || user.fullName}</p>
              <p className="text-xs text-gray-400">@{user.username} • {user.email}</p>
              <p className="text-[11px] text-[#B6F542] font-bold mt-1">
                กรอบที่สวมใส่: {AVATAR_FRAMES.find(f => f.id === avatarFrame)?.name || 'Classic Obsidian'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <label className="px-4 py-2.5 rounded-xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-xs cursor-pointer hover:bg-[#c5fa64] transition flex items-center gap-1.5">
              <Camera className="w-4 h-4" /> ใส่รูปตัวเอง
              <input type="file" accept="image/*" onChange={handleProfilePhotoUpload} className="hidden" />
            </label>
            {avatarImage && (
              <button
                type="button"
                onClick={() => setAvatarImage(null)}
                className="px-3.5 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/15 text-xs font-bold text-gray-300 hover:text-red-400 transition"
              >
                ลบรูปภาพ
              </button>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold text-gray-300">เลือกไอคอนโปรไฟล์สำรอง (กรณีไม่ใช้รูปถ่าย)</label>
          <div className="flex flex-wrap gap-2">
            {['⚡', '🔥', '💪', '🏋️', '🦁', '🏃', (fullName || user.fullName).slice(0, 2).toUpperCase()].map((av, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setAvatar(av)}
                className={`w-11 h-11 rounded-2xl font-black text-sm border transition ${
                  avatar === av ? 'bg-[#B6F542] text-[#0B0D0F] border-[#B6F542]' : 'bg-[#0B0D0F] text-white border-white/10 hover:border-white/30'
                }`}
              >
                {av}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-white/10">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-gray-300">กรอบรูปโปรไฟล์ (Avatar Frames)</label>
            <span className="text-[11px] font-bold text-[#B6F542]">ปลดล็อกแล้ว {unlockedCount} / {AVATAR_FRAMES.length}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {AVATAR_FRAMES.map(frame => {
              const unlocked = frame.isUnlocked(user);
              const selected = avatarFrame === frame.id;
              return (
                <button
                  key={frame.id}
                  type="button"
                  onClick={() => handleSelectFrame(frame)}
                  className={`p-3.5 rounded-2xl border text-left flex items-center gap-3 transition ${
                    selected
                      ? 'bg-[#B6F542]/15 border-[#B6F542]'
                      : unlocked
                      ? 'bg-[#0B0D0F] border-white/10 hover:border-white/30'
                      : 'bg-[#0B0D0F]/50 border-white/5 opacity-60'
                  }`}
                >
                  <UserAvatarDisplay
                    user={user}
                    avatarOverride={avatar}
                    photoOverride={avatarImage}
                    frameIdOverride={frame.id}
                    sizeClass="w-11 h-11 text-xs"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-bold text-white truncate">{frame.name}</p>
                      {!unlocked && <Lock className="w-3.5 h-3.5 text-gray-400 shrink-0" />}
                    </div>
                    <p className="text-[10px] text-gray-400 line-clamp-2 mt-0.5">{frame.unlockHint}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">ชื่อ-นามสกุล</label>
            <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">ส่วนสูง (cm)</label>
            <input type="number" min="100" max="250" value={height} onChange={e => setHeight(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">ระดับประสบการณ์</label>
            <select value={experience} onChange={e => setExperience(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white">
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">เป้าหมายหลัก</label>
            <select value={goal} onChange={e => setGoal(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white">
              <option value="Muscle Building">Muscle Building</option>
              <option value="Fat Loss">Fat Loss</option>
              <option value="Strength Training">Strength Training</option>
              <option value="General Health">General Health</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">อุปกรณ์ที่มี</label>
            <select value={equipment} onChange={e => setEquipment(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white">
              <option value="Bodyweight">Bodyweight</option>
              <option value="Dumbbells">Dumbbells</option>
              <option value="Full Gym">Full Gym</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">จำนวนวันฝึกต่อสัปดาห์</label>
            <input type="number" min="1" max="7" value={availableDays} onChange={e => setAvailableDays(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">เป้าหมายแคลอรีต่อวัน (kcal)</label>
            <input type="number" min="800" value={calorieTarget} onChange={e => setCalorieTarget(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">เป้าหมายน้ำดื่มต่อวัน (ml)</label>
            <input type="number" min="500" value={waterTarget} onChange={e => setWaterTarget(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white" />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3.5 rounded-2xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-sm hover:bg-[#c5fa64] transition"
        >
          ✓ บันทึกการเปลี่ยนแปลง
        </button>
      </form>
    </div>
  );
}

// ============================================================================
// 13. PUBLIC SHAREABLE PROFILE PAGE
// ============================================================================
function PublicProfilePage({ users, currentUser, selectedUsername, getLevelFromXp, navigateTo }) {
  const profileUser = useMemo(() => {
    if (selectedUsername) {
      return users.find(u => u.username.toLowerCase() === selectedUsername.toLowerCase()) || currentUser;
    }
    return currentUser || users[0];
  }, [users, selectedUsername, currentUser]);

  if (!profileUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-gray-400 text-sm">ไม่พบข้อมูลโปรไฟล์นี้</p>
        <button onClick={() => navigateTo('landing')} className="px-5 py-2.5 rounded-xl bg-[#B6F542] text-[#0B0D0F] text-xs font-extrabold">
          กลับหน้าหลัก
        </button>
      </div>
    );
  }

  const isOwner = currentUser?.id === profileUser.id;
  if (profileUser.publicProfileEnabled === false && !isOwner) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <Lock className="w-10 h-10 text-gray-500 mx-auto" />
        <h2 className="text-xl font-black">โปรไฟล์นี้ตั้งค่าเป็นส่วนตัว</h2>
        <p className="text-xs text-gray-400">เจ้าของโปรไฟล์ปิดการแสดงผลสาธารณะไว้</p>
        <button onClick={() => navigateTo('community')} className="px-5 py-2.5 rounded-xl bg-[#B6F542] text-[#0B0D0F] text-xs font-extrabold">
          กลับไปยัง Community
        </button>
      </div>
    );
  }

  const level = getLevelFromXp(profileUser.xp || 0);
  const totalWorkouts = profileUser.workoutHistory?.length || 0;
  const totalMinutes = (profileUser.workoutHistory || []).reduce((s, w) => s + (w.duration || 0), 0);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <button onClick={() => navigateTo(currentUser ? 'profile' : 'community')} className="text-xs text-gray-400 hover:text-white">
          ← กลับ
        </button>
        {isOwner && (
          <button onClick={() => navigateTo('profile')} className="px-4 py-2 rounded-xl bg-[#171A1D] border border-white/15 text-xs font-bold text-[#B6F542]">
            แก้ไขโปรไฟล์
          </button>
        )}
      </div>

      <div className="p-6 sm:p-8 rounded-3xl bg-[#171A1D] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <UserAvatarDisplay user={profileUser} sizeClass="w-20 h-20 text-2xl" />
          <div>
            <span className="px-2.5 py-1 rounded-full bg-[#B6F542]/15 text-[#B6F542] text-[11px] font-black">
              LEVEL {level} • {profileUser.xp || 0} XP
            </span>
            <h1 className="text-2xl font-black text-white mt-1.5">{profileUser.fullName}</h1>
            <p className="text-xs text-gray-400">@{profileUser.username} • เป้าหมาย: {profileUser.goal}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="p-3 rounded-2xl bg-[#0B0D0F] border border-white/10">
            <p className="text-lg font-black text-[#B6F542]">{profileUser.streak || 0}d</p>
            <p className="text-[10px] text-gray-400">Streak</p>
          </div>
          <div className="p-3 rounded-2xl bg-[#0B0D0F] border border-white/10">
            <p className="text-lg font-black text-white">{totalWorkouts}</p>
            <p className="text-[10px] text-gray-400">Workouts</p>
          </div>
          <div className="p-3 rounded-2xl bg-[#0B0D0F] border border-white/10">
            <p className="text-lg font-black text-white">{totalMinutes}m</p>
            <p className="text-[10px] text-gray-400">เวลารวม</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-[#171A1D] border border-white/10 space-y-3">
          <h3 className="text-base font-black flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#B6F542]" /> Achievement Badges ({profileUser.unlockedAchievements?.length || 0})
          </h3>
          <div className="flex flex-wrap gap-2">
            {ACHIEVEMENTS_LIST.filter(a => profileUser.unlockedAchievements?.includes(a.id)).map(ach => (
              <span key={ach.id} className="px-3 py-1.5 rounded-xl bg-[#0B0D0F] border border-[#B6F542]/30 text-xs font-bold text-white">
                {ach.icon} {ach.title}
              </span>
            ))}
            {(!profileUser.unlockedAchievements || profileUser.unlockedAchievements.length === 0) && (
              <p className="text-xs text-gray-400">ยังไม่มีเหรียญรางวัลที่ปลดล็อก</p>
            )}
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-[#171A1D] border border-white/10 space-y-3">
          <h3 className="text-base font-black flex items-center gap-2">
            <Dumbbell className="w-4 h-4 text-[#B6F542]" /> Personal Records
          </h3>
          <div className="space-y-2">
            {(profileUser.personalRecords || []).slice(0, 4).map(pr => (
              <div key={pr.id} className="p-3 rounded-xl bg-[#0B0D0F] border border-white/10 flex justify-between text-xs">
                <span className="font-bold">{pr.exercise}</span>
                <span className="text-[#B6F542] font-black">{pr.weight} kg × {pr.reps}</span>
              </div>
            ))}
            {(!profileUser.personalRecords || profileUser.personalRecords.length === 0) && (
              <p className="text-xs text-gray-400">ยังไม่มีสถิติ PR ที่บันทึก</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 14. ADMIN MANAGEMENT CONSOLE
// ============================================================================
function AdminPage({ currentUser, users, setUsers, programs, setPrograms, exercises, posts, setPosts, showToast, navigateTo }) {
  const [tab, setTab] = useState('users');
  const [userSearch, setUserSearch] = useState('');
  const [newProgTitle, setNewProgTitle] = useState('');
  const [newProgTitleTh, setNewProgTitleTh] = useState('');
  const [newProgDuration, setNewProgDuration] = useState('35');
  const [newProgDiff, setNewProgDiff] = useState('Intermediate');
  const [customDomain, setCustomDomain] = useState(() => localStorage.getItem('fitkub_custom_domain') || 'fitkub.io');

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <Shield className="w-12 h-12 text-red-400 mx-auto" />
        <h2 className="text-2xl font-black">จำกัดสิทธิ์เฉพาะผู้ดูแลระบบ (Admin Only)</h2>
        <button onClick={() => navigateTo('dashboard')} className="px-6 py-3 rounded-2xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-xs">
          กลับไปหน้า Dashboard
        </button>
      </div>
    );
  }

  const toggleUserStatus = (uid) => {
    if (uid === currentUser.id) {
      showToast('ไม่สามารถระงับบัญชีตัวเองได้', 'error');
      return;
    }
    setUsers(prev => prev.map(u => (u.id === uid ? { ...u, status: u.status === 'suspended' ? 'active' : 'suspended' } : u)));
    showToast('อัปเดตสถานะสมาชิกเรียบร้อยแล้ว');
  };

  const handleAddProgram = (e) => {
    e.preventDefault();
    if (!newProgTitle.trim()) return;
    const created = {
      id: `prog-${Date.now()}`,
      title: newProgTitle.trim(),
      titleTh: newProgTitleTh.trim() || newProgTitle.trim(),
      category: newProgDiff,
      tags: [newProgDiff, 'Custom'],
      difficulty: newProgDiff,
      durationMinutes: Number(newProgDuration) || 35,
      daysPerWeek: 3,
      estimatedCalories: (Number(newProgDuration) || 35) * 8,
      xpReward: 200,
      image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80',
      description: 'โปรแกรมฝึกที่สร้างโดยผู้ดูแลระบบ FITKUB',
      exercises: [
        { exerciseId: exercises[0]?.id || 'ex-1', sets: 3, reps: '12 ครั้ง', restSec: 45 }
      ]
    };
    setPrograms(prev => [created, ...prev]);
    setNewProgTitle('');
    setNewProgTitleTh('');
    showToast(`เพิ่มโปรแกรม "${created.title}" เรียบร้อยแล้ว`);
  };

  const reportedPosts = posts.filter(p => (p.reports || 0) > 0);
  const filteredUsers = users.filter(
    u => u.fullName.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#B6F542]">ADMIN CONSOLE</span>
          <h1 className="text-3xl font-black mt-1 flex items-center gap-2"><Shield className="w-7 h-7 text-[#B6F542]" /> ระบบจัดการ FITKUB</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'users', label: `สมาชิก (${users.length})` },
            { id: 'programs', label: `โปรแกรม (${programs.length})` },
            { id: 'moderation', label: `รายงาน (${reportedPosts.length})` },
            { id: 'system', label: 'ตั้งค่าระบบ' }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
                tab === t.id ? 'bg-[#B6F542] text-[#0B0D0F]' : 'bg-[#171A1D] text-gray-300 border border-white/10'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'users' && (
        <div className="p-6 rounded-3xl bg-[#171A1D] border border-white/10 space-y-4">
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="ค้นหาชื่อหรือ Email สมาชิก..."
              value={userSearch}
              onChange={e => setUserSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white"
            />
          </div>
          <div className="space-y-2.5">
            {filteredUsers.map(u => (
              <div key={u.id} className="p-4 rounded-2xl bg-[#0B0D0F] border border-white/10 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <UserAvatarDisplay user={u} sizeClass="w-10 h-10 text-xs" />
                  <div>
                    <p className="text-xs font-bold text-white">{u.fullName} <span className="text-gray-400">(@{u.username})</span></p>
                    <p className="text-[11px] text-gray-400">{u.email} • Role: {u.role} • {u.xp || 0} XP</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${u.status === 'suspended' ? 'bg-red-500/20 text-red-300' : 'bg-[#B6F542]/15 text-[#B6F542]'}`}>
                    {u.status === 'suspended' ? 'Suspended' : 'Active'}
                  </span>
                  {u.id !== currentUser.id && (
                    <button
                      onClick={() => toggleUserStatus(u.id)}
                      className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold"
                    >
                      {u.status === 'suspended' ? 'ปลดระงับ' : 'ระงับบัญชี'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'programs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleAddProgram} className="lg:col-span-5 p-6 rounded-3xl bg-[#171A1D] border border-white/10 space-y-4">
            <h3 className="text-lg font-black">เพิ่มโปรแกรมออกกำลังกายใหม่</h3>
            <input type="text" placeholder="ชื่อโปรแกรม (อังกฤษ)" value={newProgTitle} onChange={e => setNewProgTitle(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white" />
            <input type="text" placeholder="ชื่อภาษาไทย" value={newProgTitleTh} onChange={e => setNewProgTitleTh(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white" />
            <div className="grid grid-cols-2 gap-3">
              <input type="number" placeholder="เวลา (นาที)" value={newProgDuration} onChange={e => setNewProgDuration(e.target.value)} className="px-3.5 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white" />
              <select value={newProgDiff} onChange={e => setNewProgDiff(e.target.value)} className="px-3.5 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white">
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <button type="submit" className="w-full py-3 rounded-xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-xs">+ เพิ่มโปรแกรม</button>
          </form>

          <div className="lg:col-span-7 p-6 rounded-3xl bg-[#171A1D] border border-white/10 space-y-3">
            <h3 className="text-lg font-black">รายการโปรแกรมทั้งหมด ({programs.length})</h3>
            {programs.map(p => (
              <div key={p.id} className="p-3.5 rounded-2xl bg-[#0B0D0F] border border-white/10 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-white">{p.title}</p>
                  <p className="text-[11px] text-gray-400">{p.difficulty} • {p.durationMinutes} นาที • +{p.xpReward} XP</p>
                </div>
                <button
                  onClick={() => {
                    if (programs.length <= 1) {
                      showToast('ต้องเหลือโปรแกรมอย่างน้อย 1 รายการ', 'error');
                      return;
                    }
                    setPrograms(prev => prev.filter(item => item.id !== p.id));
                    showToast('ลบโปรแกรมแล้ว', 'info');
                  }}
                  className="p-2 rounded-xl text-gray-500 hover:text-red-400 hover:bg-white/5"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'moderation' && (
        <div className="p-6 rounded-3xl bg-[#171A1D] border border-white/10 space-y-4">
          <h3 className="text-lg font-black">โพสต์ที่ถูกรายงาน ({reportedPosts.length})</h3>
          {reportedPosts.length === 0 ? (
            <p className="text-xs text-gray-400">ไม่มีโพสต์ที่ถูกรายงานในขณะนี้</p>
          ) : (
            reportedPosts.map(p => (
              <div key={p.id} className="p-4 rounded-2xl bg-[#0B0D0F] border border-red-500/30 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-white">{p.authorName} • <span className="text-red-400">ถูก report {p.reports} ครั้ง</span></p>
                  <p className="text-xs text-gray-300 mt-1">{p.content}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setPosts(prev => prev.map(item => (item.id === p.id ? { ...item, reports: 0, reportedBy: [] } : item)));
                      showToast('ล้างสถานะรายงานแล้ว');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold"
                  >
                    อนุมัติผ่าน
                  </button>
                  <button
                    onClick={() => {
                      setPosts(prev => prev.filter(item => item.id !== p.id));
                      showToast('ลบโพสต์ที่ละเมิดแล้ว', 'info');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-red-500/20 text-red-300 text-xs font-bold"
                  >
                    ลบโพสต์
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'system' && (
        <div className="p-6 rounded-3xl bg-[#171A1D] border border-white/10 space-y-4 max-w-xl">
          <h3 className="text-lg font-black flex items-center gap-2"><Database className="w-5 h-5 text-[#B6F542]" /> สถานะฐานข้อมูลและโดเมน</h3>
          <div className="p-4 rounded-2xl bg-[#0B0D0F] border border-white/10 text-xs space-y-1">
            <p className="text-gray-300">โหมดจัดเก็บข้อมูล: <strong className="text-[#B6F542]">{isSupabaseConfigured ? 'Supabase Cloud' : 'Local Browser Storage'}</strong></p>
            <p className="text-gray-400">จำนวนท่าออกกำลังกายในคลัง: {exercises.length} ท่า</p>
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-300">Custom Domain สำหรับ Shareable Profile Link</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={customDomain}
                onChange={e => setCustomDomain(e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0B0D0F] border border-white/10 text-xs text-white"
              />
              <button
                onClick={() => {
                  localStorage.setItem('fitkub_custom_domain', customDomain.trim() || 'fitkub.io');
                  showToast('บันทึกโดเมนเรียบร้อยแล้ว');
                }}
                className="px-4 py-2.5 rounded-xl bg-[#B6F542] text-[#0B0D0F] font-extrabold text-xs"
              >
                บันทึก
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MAIN APPLICATION SHELL & STATE ORCHESTRATOR
// ============================================================================
export default function App() {
  const [users, setUsers] = useState(() => safeLoadStorage('fitkub_users', INITIAL_USERS));
  const [programs, setPrograms] = useState(() => safeLoadStorage('fitkub_programs', INITIAL_PROGRAMS));
  const [exercises] = useState(() => safeLoadStorage('fitkub_exercises', INITIAL_EXERCISES));
  const [posts, setPosts] = useState(() => safeLoadStorage('fitkub_posts', INITIAL_COMMUNITY_POSTS));

  const [currentUserId, setCurrentUserId] = useState(() => {
    return localStorage.getItem('fitkub_session_uid') || sessionStorage.getItem('fitkub_session_uid') || null;
  });

  const currentUser = useMemo(
    () => users.find(u => u.id === currentUserId) || null,
    [users, currentUserId]
  );

  const setCurrentUser = (u) => {
    setCurrentUserId(u ? u.id : null);
  };

  const [page, setPage] = useState(() => (currentUserId ? 'dashboard' : 'landing'));
  const [publicUsername, setPublicUsername] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [todayStr, setTodayStr] = useState(() => getLocalDateString());
  const toastTimerRef = useRef(null);

  useEffect(() => {
    const checkMidnight = setInterval(() => {
      const next = getLocalDateString();
      setTodayStr(prev => (prev !== next ? next : prev));
    }, 60000);
    return () => clearInterval(checkMidnight);
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    try {
      localStorage.setItem('fitkub_users', JSON.stringify(users));
    } catch {
      showToast('พื้นที่จัดเก็บ LocalStorage ใกล้เต็ม กรุณาลบรูปภาพเก่าออกบ้าง', 'error');
    }
  }, [users]);

  useEffect(() => {
    try {
      localStorage.setItem('fitkub_programs', JSON.stringify(programs));
    } catch {}
  }, [programs]);

  useEffect(() => {
    try {
      localStorage.setItem('fitkub_posts', JSON.stringify(posts));
    } catch {
      showToast('ไม่สามารถบันทึกรูปภาพเพิ่มเติมใน LocalStorage ได้เนื่องจากพื้นที่เต็ม', 'error');
    }
  }, [posts]);

  const updateCurrentUser = (updater) => {
    if (!currentUserId) return;
    setUsers(prev =>
      prev.map(u => {
        if (u.id !== currentUserId) return u;
        const patch = typeof updater === 'function' ? updater(u) : { ...u, ...updater };
        return patch;
      })
    );
  };

  const getLevelFromXp = (xp = 0) => Math.floor(xp / 250) + 1;
  const getXpProgress = (xp = 0) => Math.round(((xp % 250) / 250) * 100);

  const completeWorkout = (program) => {
    if (!currentUser || !program) return;
    const today = getLocalDateString();
    const yesterday = getLocalDateString(-1);

    updateCurrentUser(prev => {
      const history = prev.workoutHistory || [];
      const alreadyToday = history.some(w => w.date === today);
      const practicedYesterday = history.some(w => w.date === yesterday);
      const nextStreak = alreadyToday
        ? Math.max(1, prev.streak || 1)
        : practicedYesterday
        ? (prev.streak || 0) + 1
        : 1;

      const newLog = {
        id: `wh-${Date.now()}`,
        programId: program.id,
        programTitle: program.title,
        date: today,
        duration: program.durationMinutes || 30,
        calories: program.estimatedCalories || 250,
        xp: program.xpReward || 150
      };
      const nextHistory = [newLog, ...history];
      const unlocked = new Set(prev.unlockedAchievements || []);
      let bonusXp = 0;

      if (!unlocked.has('ach-first')) {
        unlocked.add('ach-first');
        bonusXp += 100;
      }
      if (nextStreak >= 7 && !unlocked.has('ach-streak7')) {
        unlocked.add('ach-streak7');
        bonusXp += 300;
      }
      if (nextHistory.length >= 10 && !unlocked.has('ach-master')) {
        unlocked.add('ach-master');
        bonusXp += 500;
      }

      return {
        ...prev,
        xp: (prev.xp || 0) + (program.xpReward || 150) + bonusXp,
        streak: nextStreak,
        workoutHistory: nextHistory,
        unlockedAchievements: Array.from(unlocked),
        dailyGoals: (prev.dailyGoals || []).map(g =>
          g.id === 'dg-1' ? { ...g, done: true } : g
        )
      };
    });

    showToast(`ฝึก "${program.title}" สำเร็จ! รับ +${program.xpReward || 150} XP 🔥`);
  };

  const navigateTo = (targetPage) => {
    const protectedPages = ['dashboard', 'nutrition', 'progress', 'gamification', 'profile', 'setup-profile', 'admin'];
    if (protectedPages.includes(targetPage) && !currentUser) {
      showToast('กรุณาเข้าสู่ระบบก่อนใช้งานหน้านี้', 'info');
      setPage('login');
      setMobileMenuOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setPage(targetPage);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPublicProfile = (username) => {
    setPublicUsername(username || '');
    setPage('public-profile');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    localStorage.removeItem('fitkub_session_uid');
    sessionStorage.removeItem('fitkub_session_uid');
    setCurrentUserId(null);
    setPage('landing');
    showToast('ออกจากระบบเรียบร้อยแล้ว', 'info');
  };

  const navItems = currentUser
    ? [
        { id: 'dashboard', label: 'Dashboard' },
        { id: 'workouts', label: 'Workouts' },
        { id: 'exercises', label: 'Exercises' },
        { id: 'timer', label: 'Timer' },
        { id: 'nutrition', label: 'Nutrition' },
        { id: 'progress', label: 'Progress' },
        { id: 'ai', label: 'AI Coach' },
        { id: 'gamification', label: 'Arena' },
        { id: 'community', label: 'Community' }
      ]
    : [
        { id: 'landing', label: 'หน้าหลัก' },
        { id: 'workouts', label: 'Workouts' },
        { id: 'exercises', label: 'Exercises' },
        { id: 'timer', label: 'Timer' },
        { id: 'ai', label: 'AI Coach' },
        { id: 'community', label: 'Community' }
      ];

  return (
    <div className="min-h-screen bg-[#0B0D0F] text-white flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#0B0D0F]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button onClick={() => navigateTo(currentUser ? 'dashboard' : 'landing')} className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-[#B6F542] text-[#0B0D0F] flex items-center justify-center font-black">
              <Zap className="w-5 h-5 fill-current" />
            </div>
            <span className="text-lg font-black tracking-tight">FIT<span className="text-[#B6F542]">KUB</span></span>
          </button>

          <nav className="hidden lg:flex items-center gap-1 overflow-x-auto">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  page === item.id ? 'bg-[#B6F542] text-[#0B0D0F]' : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.label}
              </button>
            ))}
            {currentUser?.role === 'admin' && (
              <button
                onClick={() => navigateTo('admin')}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1 ${
                  page === 'admin' ? 'bg-amber-400 text-[#0B0D0F]' : 'text-amber-300 hover:bg-amber-400/10'
                }`}
              >
                <Shield className="w-3.5 h-3.5" /> Admin
              </button>
            )}
          </nav>

          <div className="flex items-center gap-2.5">
            {currentUser ? (
              <button
                onClick={() => navigateTo('profile')}
                className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-2xl bg-[#171A1D] border border-white/10 hover:border-[#B6F542]/50 transition"
              >
                <UserAvatarDisplay user={currentUser} sizeClass="w-8 h-8 text-xs" showBadge={false} />
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-bold text-white leading-none">{currentUser.fullName}</p>
                  <p className="text-[10px] text-[#B6F542] font-bold mt-0.5">Lv.{getLevelFromXp(currentUser.xp)} • {currentUser.xp} XP</p>
                </div>
              </button>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <button onClick={() => navigateTo('login')} className="px-4 py-2 rounded-xl text-xs font-bold text-gray-200 hover:text-white">
                  เข้าสู่ระบบ
                </button>
                <button onClick={() => navigateTo('register')} className="px-4 py-2 rounded-xl bg-[#B6F542] text-[#0B0D0F] text-xs font-extrabold">
                  สมัครสมาชิก
                </button>
              </div>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-[#171A1D] border border-white/10 text-gray-300"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/10 bg-[#171A1D] p-4 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              {navItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => navigateTo(item.id)}
                  className={`px-3 py-2.5 rounded-xl text-xs font-bold text-left ${
                    page === item.id ? 'bg-[#B6F542] text-[#0B0D0F]' : 'bg-[#0B0D0F] text-gray-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              {currentUser?.role === 'admin' && (
                <button
                  onClick={() => navigateTo('admin')}
                  className="px-3 py-2.5 rounded-xl text-xs font-bold text-left bg-amber-400/20 text-amber-300"
                >
                  Admin Console
                </button>
              )}
            </div>
            {!currentUser && (
              <div className="flex gap-2 pt-2">
                <button onClick={() => navigateTo('login')} className="flex-1 py-2.5 rounded-xl bg-[#0B0D0F] text-xs font-bold">เข้าสู่ระบบ</button>
                <button onClick={() => navigateTo('register')} className="flex-1 py-2.5 rounded-xl bg-[#B6F542] text-[#0B0D0F] text-xs font-extrabold">สมัครสมาชิก</button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm">
          <div className={`px-4 py-3 rounded-2xl border shadow-2xl flex items-center gap-2.5 text-xs font-bold ${
            toast.type === 'error'
              ? 'bg-red-950/95 border-red-500/50 text-red-200'
              : toast.type === 'info'
              ? 'bg-[#171A1D]/95 border-sky-400/40 text-sky-200'
              : 'bg-[#171A1D]/95 border-[#B6F542]/50 text-[#B6F542]'
          }`}>
            {toast.type === 'error' ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {page === 'landing' && (
          <LandingPage users={users} programs={programs} exercises={exercises} posts={posts} navigateTo={navigateTo} />
        )}
        {page === 'register' && (
          <RegisterPage users={users} setUsers={setUsers} setCurrentUser={setCurrentUser} navigateTo={navigateTo} showToast={showToast} />
        )}
        {page === 'login' && (
          <LoginPage users={users} setCurrentUser={setCurrentUser} navigateTo={navigateTo} showToast={showToast} />
        )}
        {page === 'forgot-password' && (
          <ForgotPasswordPage users={users} setUsers={setUsers} navigateTo={navigateTo} showToast={showToast} />
        )}
        {page === 'setup-profile' && currentUser && (
          <SetupProfilePage user={currentUser} updateCurrentUser={updateCurrentUser} navigateTo={navigateTo} showToast={showToast} />
        )}
        {page === 'dashboard' && currentUser && (
          <DashboardPage
            user={currentUser}
            programs={programs}
            exercises={exercises}
            completeWorkout={completeWorkout}
            updateCurrentUser={updateCurrentUser}
            getLevelFromXp={getLevelFromXp}
            getXpProgress={getXpProgress}
            navigateTo={navigateTo}
            todayStr={todayStr}
          />
        )}
        {page === 'workouts' && (
          <WorkoutsPage
            user={currentUser}
            programs={programs}
            exercises={exercises}
            completeWorkout={completeWorkout}
            updateCurrentUser={updateCurrentUser}
            navigateTo={navigateTo}
            showToast={showToast}
          />
        )}
        {page === 'exercises' && <ExercisesPage exercises={exercises} />}
        {page === 'timer' && <WorkoutTimerPage />}
        {page === 'nutrition' && currentUser && (
          <NutritionPage user={currentUser} updateCurrentUser={updateCurrentUser} todayStr={todayStr} showToast={showToast} />
        )}
        {page === 'progress' && currentUser && (
          <ProgressPage user={currentUser} updateCurrentUser={updateCurrentUser} todayStr={todayStr} showToast={showToast} />
        )}
        {page === 'ai' && (
          <AiAssistantPage currentUser={currentUser} programs={programs} exercises={exercises} todayStr={todayStr} />
        )}
        {page === 'gamification' && currentUser && (
          <GamificationPage
            user={currentUser}
            users={users}
            updateCurrentUser={updateCurrentUser}
            getLevelFromXp={getLevelFromXp}
            getXpProgress={getXpProgress}
            showToast={showToast}
            todayStr={todayStr}
          />
        )}
        {page === 'community' && (
          <CommunityPage
            currentUser={currentUser}
            users={users}
            posts={posts}
            setPosts={setPosts}
            updateCurrentUser={updateCurrentUser}
            navigateTo={navigateTo}
            showToast={showToast}
            openPublicProfile={openPublicProfile}
          />
        )}
        {page === 'profile' && currentUser && (
          <ProfileSettingsPage
            user={currentUser}
            updateCurrentUser={updateCurrentUser}
            handleLogout={handleLogout}
            showToast={showToast}
            navigateTo={navigateTo}
            openPublicProfile={openPublicProfile}
          />
        )}
        {page === 'public-profile' && (
          <PublicProfilePage
            users={users}
            currentUser={currentUser}
            selectedUsername={publicUsername}
            getLevelFromXp={getLevelFromXp}
            navigateTo={navigateTo}
            showToast={showToast}
          />
        )}
        {page === 'admin' && (
          <AdminPage
            currentUser={currentUser}
            users={users}
            setUsers={setUsers}
            programs={programs}
            setPrograms={setPrograms}
            exercises={exercises}
            posts={posts}
            setPosts={setPosts}
            showToast={showToast}
            navigateTo={navigateTo}
          />
        )}
      </main>
    </div>
  );
}
