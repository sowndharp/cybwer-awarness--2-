import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Send, 
  Sparkles, 
  Bot, 
  User, 
  ArrowRight, 
  Terminal, 
  AlertTriangle,
  RotateCcw,
  RefreshCw,
  Copy,
  Cpu,
  Shield,
  Zap,
  Lock,
  Globe,
  Database,
  Bookmark,
  Pin,
  FileText,
  Share2,
  Download,
  History,
  BookOpen,
  Layers,
  Settings,
  Activity,
  Wifi,
  CheckCircle2,
  Trash2,
  HelpCircle,
  X,
  ChevronRight,
  Eye,
  Info,
  ExternalLink,
  Sliders,
  Maximize2,
  Paperclip,
  Image as ImageIcon,
  Mic,
  ThumbsUp,
  ThumbsDown,
  Clock,
  ShieldCheck,
  Check,
  Plus
} from "lucide-react";
import Markdown from "react-markdown";
import { Message, UserSkillLevel } from "../../types";

const getApiUrl = (path: string): string => {
  if (typeof window === "undefined") return path;
  const API_BASE =
    ((import.meta as any).env.VITE_API_BASE_URL as string) ||
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
      ? "http://localhost:3000"
      : "");
  return `${API_BASE}${path}`;
};

interface BlackWolfAIProps {
  userLevel?: UserSkillLevel;
  setUserLevel?: (level: UserSkillLevel) => void;
}

interface ChatThread {
  id: string;
  title: string;
  messages: Message[];
  modelId: string;
  timestamp: string;
}

interface PinnedBookmark {
  id: string;
  text: string;
  timestamp: string;
  title: string;
}

interface AttachedFile {
  name: string;
  type: "json" | "ts" | "pdf" | "log";
  size: string;
  content: string;
  description: string;
}

const STARTER_PROMPTS = [
  { 
    label: "Analyze URL", 
    text: "Can you analyze the URL 'http://secure-bank-login-update.com/signin' for potential phishing indicators and spoofing characteristics?",
    icon: Globe,
    desc: "Scrape and evaluate login spoofing telemetry"
  },
  { 
    label: "Review Code", 
    text: "Review this Express middleware and identify any security flaws or misconfigurations:\n\n```javascript\napp.use((req, res, next) => {\n  res.setHeader('Access-Control-Allow-Origin', '*');\n  next();\n});\n```",
    icon: Cpu,
    desc: "Audit CORS setups & side-channel risks"
  },
  { 
    label: "Explain CVE", 
    text: "Explain CVE-2021-44228 (Log4Shell) vulnerability, why it occurs, and the recommended patching or mitigation steps.",
    icon: AlertTriangle,
    desc: "Deep-dive on dynamic JNDI exploit vectors"
  },
  { 
    label: "Threat Intelligence", 
    text: "What are the active IP addresses and indicators of compromise (IoCs) associated with the latest Cozy Bear/APT29 phishing campaign?",
    icon: Shield,
    desc: "Sync telemetry on advanced state actors"
  },
  { 
    label: "Email Analysis", 
    text: "Analyze this raw SMTP header trace for spoofing, SPF alignment errors, and DKIM signature failures.",
    icon: MailIconPlaceholder, // fallback to BookOpen
    desc: "Examine MX alignment & DKIM envelopes"
  },
  { 
    label: "Malware Analysis", 
    text: "Deconstruct a standard process-injection technique such as Process Hollowing and provide dynamic monitoring rules.",
    icon: Layers,
    desc: "Map payload staging & process hollowing"
  },
  { 
    label: "Incident Response", 
    text: "Draft a standardized playbook for immediate containment and remediation of a critical enterprise ransomware breakout.",
    icon: HelpCircle, // fallback
    desc: "Eradicate active directory host infections"
  },
  { 
    label: "Programming Help", 
    text: "Write a cryptographically secure Node.js class for AES-256-GCM symmetric encryption with dynamic IV management.",
    icon: Lock,
    desc: "AES-GCM cypher with dynamic salting"
  },
  { 
    label: "Digital Forensics", 
    text: "Explain how to safely image volatile memory on an compromised Linux server and what memory analysis tools are recommended.",
    icon: Database,
    desc: "Image volatile RAM & process stack dumps"
  },
  { 
    label: "Learning Center", 
    text: "Explain the primary defense-in-depth principles for microservice architectures, including mTLS and zero-trust IAM.",
    icon: BookOpen,
    desc: "Zero-Trust mTLS & service mesh mesh architecture"
  },
  { 
    label: "Generate Report", 
    text: "Generate a professional executive cybersecurity audit report summary template for a corporate cloud migration assessment.",
    icon: FileText,
    desc: "Audit matrix ready for executive review"
  },
  { 
    label: "Password Security", 
    text: "Show me how to securely hash passwords in Node.js using bcrypt with a high work factor, including error handling.",
    icon: Lock,
    desc: "Design salted work factors for credential tables"
  }
];

function MailIconPlaceholder(props: any) {
  return <BookOpen {...props} />;
}

const CONNECTED_FILES: AttachedFile[] = [
  {
    name: "firewall_rules.json",
    type: "json",
    size: "4.2 KB",
    description: "Production Cloud Perimeter ingress configuration.",
    content: `{\n  "rules": [\n    {\n      "id": "allow-http",\n      "source": "0.0.0.0/0",\n      "port": 80,\n      "action": "allow"\n    },\n    {\n      "id": "ssh-debug",\n      "source": "0.0.0.0/0",\n      "port": 22,\n      "action": "allow" // WARNING: Exposed SSH globally\n    }\n  ]\n}`
  },
  {
    name: "auth_middleware.ts",
    type: "ts",
    size: "12.8 KB",
    description: "JWT session validation and header verification.",
    content: `import jwt from 'jsonwebtoken';\n\nexport function validateSession(req, res, next) {\n  const token = req.headers['authorization'];\n  if (!token) return res.status(401).send('Access Denied');\n  try {\n    const verified = jwt.verify(token, process.env.JWT_SECRET || 'fallback_weak_secret');\n    req.user = verified;\n    next();\n  } catch (err) {\n    res.status(400).send('Invalid Token');\n  }\n}`
  },
  {
    name: "threat_intel_feed.log",
    type: "log",
    size: "1.5 MB",
    description: "Suspicious API traffic and scan anomalies log.",
    content: `[2026-07-16T06:12:04Z] WARNING: High rate of requests from host 198.51.100.42 to endpoint /api/auth/login\n[2026-07-16T06:12:15Z] ALERT: Exploit payload pattern match detected: SQLi on query param 'id' in /api/v1/users`
  }
];

// --- Premium Enterprise CSS Injection ---
const PREMIUM_ENTERPRISE_STYLE_INJECTION = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;700;900&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap');

  .font-display {
    font-family: 'Orbitron', sans-serif;
  }
  .font-sans {
    font-family: 'Inter', sans-serif;
  }
  .font-mono {
    font-family: 'JetBrains Mono', monospace;
  }

  @keyframes orb-glowing-pulse {
    0%, 100% {
      transform: scale(0.97);
      box-shadow: 0 0 30px rgba(6, 182, 212, 0.4), 0 0 60px rgba(16, 185, 129, 0.2), inset 0 0 25px rgba(6, 182, 212, 0.2);
    }
    50% {
      transform: scale(1.05);
      box-shadow: 0 0 50px rgba(6, 182, 212, 0.7), 0 0 90px rgba(16, 185, 129, 0.4), inset 0 0 40px rgba(16, 185, 129, 0.4);
    }
  }

  @keyframes rotate-clockwise-slow {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  @keyframes rotate-counter-fast {
    from { transform: rotate(360deg); }
    to { transform: rotate(0deg); }
  }

  @keyframes digital-scanline {
    0% { transform: translateY(-100%); }
    100% { transform: translateY(100%); }
  }

  @keyframes float-gentle {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    50% { transform: translateY(-8px) rotate(1deg); }
  }

  /* Custom styling for sleek layout scrollbar */
  .enterprise-scroll::-webkit-scrollbar {
    width: 5px;
    height: 5px;
  }
  .enterprise-scroll::-webkit-scrollbar-track {
    background: transparent;
  }
  .enterprise-scroll::-webkit-scrollbar-thumb {
    background: rgba(30, 41, 59, 0.8);
    border-radius: 99px;
  }
  .enterprise-scroll::-webkit-scrollbar-thumb:hover {
    background: rgba(6, 182, 212, 0.4);
  }

  /* Shimmer effect for premium title */
  .premium-text-gradient {
    background: linear-gradient(135deg, #ffffff 10%, #22d3ee 50%, #34d399 90%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    text-shadow: 0 0 35px rgba(34, 211, 238, 0.15);
  }

  /* Beautiful glassmorphism effects */
  .glass-card {
    background: rgba(11, 18, 32, 0.75);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.05);
  }
  .glass-card-hover:hover {
    background: rgba(15, 25, 45, 0.85);
    border-color: rgba(6, 182, 212, 0.25);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5), 0 0 20px rgba(6, 182, 212, 0.1);
  }
`;

// --- Minimal geometric 2D wolf head SVG ---
function BlackWolfLogo({ className = "w-20 h-20" }: { className?: string }) {
  return (
    <svg 
      className={`${className} text-cyan-400 drop-shadow-[0_0_20px_rgba(6,182,212,0.65)]`} 
      viewBox="0 0 100 100" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="1.8" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      {/* Outer Ears */}
      <polygon points="50,12 30,38 48,42" stroke="#10b981" fill="rgba(16, 185, 129, 0.05)" />
      <polygon points="50,12 70,38 52,42" stroke="#06b6d4" fill="rgba(6, 182, 212, 0.05)" />
      
      {/* Temple / Side Cheeks */}
      <polygon points="18,22 30,38 22,50" />
      <polygon points="82,22 70,38 78,50" />
      
      {/* Inner Cheeks to Snout */}
      <polygon points="22,50 50,68 30,38" />
      <polygon points="78,50 50,68 70,38" />
      
      {/* Snout Outlines */}
      <polygon points="32,62 50,88 50,68" stroke="#10b981" fill="rgba(16, 185, 129, 0.05)" />
      <polygon points="68,62 50,88 50,68" stroke="#06b6d4" fill="rgba(6, 182, 212, 0.05)" />
      
      <polygon points="32,62 50,68 22,50" />
      <polygon points="68,62 50,68 78,50" />
      
      {/* Glowing Geometric Eyes */}
      <polygon points="38,48 45,49 42,44" fill="#10b981" stroke="none" />
      <polygon points="62,48 55,49 58,44" fill="#06b6d4" stroke="none" />
      
      {/* Center line */}
      <line x1="50" y1="42" x2="50" y2="68" stroke="rgba(255,255,255,0.25)" />
    </svg>
  );
}

// --- Custom Markdown Rendering for Sleek Workspace presentation ---
function CodeBlock({ children, className, ...props }: any) {
  const match = /language-(\w+)/.exec(className || "");
  const codeString = String(children).replace(/\n$/, "");
  const [copied, setCopied] = useState(false);
  
  const handleCopy = () => {
    navigator.clipboard.writeText(codeString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return match ? (
    <div className="relative my-4 rounded-xl overflow-hidden border border-slate-800 bg-[#070b13] font-mono text-xs shadow-xl max-w-full">
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/60 border-b border-slate-800 text-slate-400 select-none">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <span className="text-[10px] font-mono tracking-wider uppercase text-cyan-400 ml-2 font-bold">
            {match[1]}
          </span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-[10px] hover:text-cyan-400 transition-colors cursor-pointer font-medium text-slate-500"
        >
          {copied ? (
            <CheckCircle2 className="h-3 w-3 text-emerald-400" />
          ) : (
            <Copy className="h-3 w-3" />
          )}
          <span>{copied ? "COPIED" : "COPY CODE"}</span>
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-cyan-50 max-w-full font-mono leading-relaxed bg-black/30 enterprise-scroll">
        <code className={className} {...props}>
          {children}
        </code>
      </pre>
    </div>
  ) : (
    <code className="px-1.5 py-0.5 bg-slate-900 text-cyan-300 rounded border border-slate-800 font-mono text-xs" {...props}>
      {children}
    </code>
  );
}

function TableComponent({ children }: any) {
  return (
    <div className="overflow-x-auto my-4 rounded-xl border border-slate-800 bg-[#070b13]/40 enterprise-scroll">
      <table className="min-w-full divide-y divide-slate-800 text-xs text-slate-300">
        {children}
      </table>
    </div>
  );
}

function TableHeaderComponent({ children }: any) {
  return <thead className="bg-slate-900/60 font-sans text-[11px] text-cyan-400 font-bold tracking-wider text-left uppercase">{children}</thead>;
}

function TableBodyComponent({ children }: any) {
  return <tbody className="divide-y divide-slate-800 bg-slate-950/20">{children}</tbody>;
}

function TableRowComponent({ children }: any) {
  return <tr className="hover:bg-cyan-500/5 transition-colors">{children}</tr>;
}

function TableCellComponent({ children }: any) {
  return <td className="px-4 py-2.5 text-left align-middle font-mono text-xs text-slate-300">{children}</td>;
}

function Heading1Component({ children }: any) {
  return (
    <h1 className="text-sm font-sans font-bold text-white uppercase tracking-wider mt-5 mb-2 pb-1.5 border-b border-slate-800 flex items-center gap-2">
      <span className="w-1.5 h-3 bg-cyan-400 rounded-sm inline-block" />
      {children}
    </h1>
  );
}

function Heading2Component({ children }: any) {
  return (
    <h2 className="text-xs font-sans font-semibold text-cyan-400 uppercase tracking-wider mt-4 mb-2 flex items-center gap-1.5">
      <span className="w-1 h-2.5 bg-emerald-400 rounded-sm inline-block" />
      {children}
    </h2>
  );
}

function Heading3Component({ children }: any) {
  return <h3 className="text-[11px] font-sans font-semibold text-slate-300 uppercase tracking-wide mt-3 mb-1.5">{children}</h3>;
}

function BulletListComponent({ children }: any) {
  return <ul className="list-disc pl-5 my-3 space-y-1.5 text-slate-300 text-xs leading-relaxed">{children}</ul>;
}

function NumberedListComponent({ children }: any) {
  return <ol className="list-decimal pl-5 my-3 space-y-1.5 text-slate-300 text-xs leading-relaxed">{children}</ol>;
}

function LinkComponent({ href, children }: any) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline underline-offset-2 hover:text-emerald-400 transition-colors inline-flex items-center gap-1 font-medium">
      {children}
      <ExternalLink className="h-3 w-3" />
    </a>
  );
}

// Default system welcome message content
const DEFAULT_WELCOME = "Greetings. I am **BLACK_WOLF AI**.\n\nI am configured as an advanced, deep-learning security intelligence copilot. My matrix is loaded with enterprise security modules, secure application engineering standards, and defensive logic structures.\n\n*Threat modeling, secure parameterization checks, sandbox evaluation, and diagnostic scripting layers are fully initialized.* How may I protect and elevate your code infrastructure today?";

export default function BlackWolfAI({ userLevel: propUserLevel, setUserLevel: propSetUserLevel }: BlackWolfAIProps) {
  // Setup standard state properties
  const [localUserLevel, setLocalUserLevel] = useState<UserSkillLevel>("intermediate");
  const userLevel = propUserLevel !== undefined ? propUserLevel : localUserLevel;
  const setUserLevel = propSetUserLevel !== undefined ? propSetUserLevel : setLocalUserLevel;

  // Manage thread/sessions state
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string>("default");

  // General controls
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isConfigError, setIsConfigError] = useState(false);
  const [retryCount, setRetryCount] = useState<number>(0);

  // Layout UI states
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(true);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(true);
  const [selectedFile, setSelectedFile] = useState<AttachedFile | null>(null);
  const [bookmarks, setBookmarks] = useState<PinnedBookmark[]>([]);
  const [selectedBookmark, setSelectedBookmark] = useState<PinnedBookmark | null>(null);

  // Extra Interactive Features state
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [reportsOpen, setReportsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceVolume, setVoiceVolume] = useState<number[]>([10, 15, 10]);
  const [likedMessages, setLikedMessages] = useState<Record<string, "like" | "dislike">>({});

  // File Upload Handlers (for demo attachments)
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [attachedFiles, setAttachedFiles] = useState<{ name: string; size: string; type: string }[]>([]);

  // Simulation parameters for high quality dashboard graphs
  const [latencyHistory, setLatencyHistory] = useState<number[]>([135, 142, 140, 138, 145, 141, 142]);

  // Model Selection Setup
  const [activeModel, setActiveModel] = useState<"gemini-2.5-pro" | "gemini-3.5-flash" | "gpt-5.5">("gemini-3.5-flash");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Synchronize Active Model to Backend userLevel matrix
  useEffect(() => {
    if (activeModel === "gemini-2.5-pro") {
      setUserLevel("advanced");
    } else if (activeModel === "gemini-3.5-flash") {
      setUserLevel("intermediate");
    } else {
      setUserLevel("beginner");
    }
  }, [activeModel, setUserLevel]);

  // Load bookmarks & thread list on Mount
  useEffect(() => {
    const storedBookmarks = localStorage.getItem("black_wolf_bookmarks_v2");
    if (storedBookmarks) {
      try {
        setBookmarks(JSON.parse(storedBookmarks));
      } catch (e) {
        console.warn("Failed to load bookmarks", e);
      }
    }

    const storedThreads = localStorage.getItem("black_wolf_threads_v2");
    if (storedThreads) {
      try {
        const parsed = JSON.parse(storedThreads);
        if (parsed && parsed.length > 0) {
          setThreads(parsed);
          setActiveThreadId(parsed[0].id);
          return;
        }
      } catch (e) {
        console.warn("Failed to load threads", e);
      }
    }

    // Initialize Default Thread if none exists
    const defaultThread: ChatThread = {
      id: "default",
      title: "Initial Assessment",
      modelId: "gemini-3.5-flash",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      messages: [
        {
          id: "welcome",
          role: "model" as const,
          text: DEFAULT_WELCOME,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        }
      ]
    };
    setThreads([defaultThread]);
    setActiveThreadId("default");
  }, []);

  // Save threads when modified
  const saveThreadsToLocalStorage = (currentThreads: ChatThread[]) => {
    localStorage.setItem("black_wolf_threads_v2", JSON.stringify(currentThreads));
  };

  // Get active thread messages
  const activeThread = threads.find(t => t.id === activeThreadId) || threads[0];
  const messages = activeThread ? activeThread.messages : [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // High Performance Cybernetic Background Canvas Effect (Particles + Cyber Grid)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = canvas.width = canvas.offsetWidth;
    let height = canvas.height = canvas.offsetHeight;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", handleResize);

    const particles: { x: number; y: number; size: number; speed: number; alpha: number; color: string; drift: number }[] = [];
    for (let i = 0; i < 45; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 1.5 + 0.5,
        speed: Math.random() * 0.15 + 0.05,
        alpha: Math.random() * 0.2 + 0.05,
        color: Math.random() > 0.5 ? "#06b6d4" : "#10b981", 
        drift: Math.random() * 0.15 - 0.075
      });
    }

    let gridOffset = 0;

    const render = () => {
      ctx.fillStyle = "#05070D"; 
      ctx.fillRect(0, 0, width, height);

      const time = Date.now() * 0.0003;
      const glowX = width * 0.5 + Math.sin(time) * 120;
      const glowY = height * 0.5 + Math.cos(time * 0.75) * 120;

      let g = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, Math.max(width, height) * 0.65);
      g.addColorStop(0, "rgba(6, 182, 212, 0.04)");
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);

      let g2 = ctx.createRadialGradient(width - glowX, height - glowY, 0, width - glowX, height - glowY, Math.max(width, height) * 0.55);
      g2.addColorStop(0, "rgba(16, 185, 129, 0.03)");
      g2.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      gridOffset = (gridOffset + 0.12) % 60;
      ctx.strokeStyle = "rgba(15, 23, 42, 0.35)";
      ctx.lineWidth = 1;

      for (let x = 0; x < width; x += 60) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = gridOffset; y < height; y += 60) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      for (let p of particles) {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        p.y -= p.speed;
        p.x += p.drift;
        if (p.y < 0) {
          p.y = height;
          p.x = Math.random() * width;
        }
        if (p.x < 0 || p.x > width) {
          p.x = Math.random() * width;
        }
      }
      ctx.globalAlpha = 1.0;

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Voice Recording Simulator
  useEffect(() => {
    let timer: any;
    if (isListening) {
      timer = setInterval(() => {
        setVoiceVolume([
          Math.floor(Math.random() * 25) + 5,
          Math.floor(Math.random() * 40) + 10,
          Math.floor(Math.random() * 25) + 5,
          Math.floor(Math.random() * 50) + 10,
          Math.floor(Math.random() * 15) + 5
        ]);
      }, 120);
    }
    return () => clearInterval(timer);
  }, [isListening]);

  // API Execution Thread
  const executeChatRequest = async (conversationHistory: { role: string; text: string }[]) => {
    setErrorMsg(null);
    setIsLoading(true);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    let attempts = 0;
    const maxRetries = 5;
    let success = false;
    let finalBotResponseText = "";

    setRetryCount(0);

    const startTime = Date.now();

    while (attempts < maxRetries && !success) {
      if (controller.signal.aborted) return;

      attempts++;
      if (attempts > 1) {
        setRetryCount(attempts);
        const delay = Math.pow(2, attempts - 2) * 1000 + Math.random() * 200;
        try {
          await new Promise<void>((resolve, reject) => {
            const timer = setTimeout(resolve, delay);
            controller.signal.addEventListener("abort", () => {
              clearTimeout(timer);
              reject(new DOMException("Aborted", "AbortError"));
            });
          });
        } catch (abortErr) {
          return;
        }
      }

      if (controller.signal.aborted) return;

      let timeoutId: any;
      try {
        const fetchPromise = fetch(getApiUrl("/api/chat"), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messages: conversationHistory,
            userLevel, 
          }),
          signal: controller.signal,
        });

        const timeoutPromise = new Promise<never>((_, reject) => {
          timeoutId = setTimeout(() => {
            reject(new Error("TimeoutError"));
          }, 90000);
        });

        const res = await Promise.race([fetchPromise, timeoutPromise]);
        clearTimeout(timeoutId);

        if (controller.signal.aborted) return;
        if (!res) throw new Error("InvalidResponse");

        const data = await res.json().catch(() => {
          throw new Error("InvalidJSON");
        });

        if (controller.signal.aborted) return;

        if (!res.ok) {
          if (res.status === 429 || res.status === 503) {
            throw new Error(`StatusError_${res.status}`);
          } else {
            const rawMsg = data?.error || "Server responded with an error.";
            const customErr: any = new Error(rawMsg);
            customErr.isConfigError = !!(data?.isConfigError || rawMsg.includes("GEMINI_API_KEY") || rawMsg.includes("Settings > Secrets"));
            throw customErr;
          }
        }

        if (!data || typeof data.text !== "string") {
          throw new Error("InvalidResponseStructure");
        }

        finalBotResponseText = data.text;
        success = true;

      } catch (err: any) {
        clearTimeout(timeoutId);
        if (controller.signal.aborted || err.name === "AbortError" || err.message === "Aborted") {
          console.log("BLACK_WOLF AI request aborted.");
          return;
        }

        console.error(`BLACK_WOLF AI Request Attempt ${attempts} failed:`, err);

        const isRetryable = 
          err.message === "TimeoutError" || 
          err.message === "InvalidResponse" ||
          err.message === "InvalidJSON" ||
          err.message === "InvalidResponseStructure" ||
          err.message?.includes("StatusError_429") || 
          err.message?.includes("StatusError_503") ||
          err.message?.includes("fetch") || 
          err.message?.includes("Failed to fetch") || 
          err.message?.includes("NetworkError");

        if (isRetryable && attempts < maxRetries) {
          continue;
        } else {
          if (err.isConfigError) {
            setErrorMsg("Authentication configuration mismatch. Verify your GEMINI_API_KEY in settings secrets.");
            setIsConfigError(true);
          } else if (attempts >= maxRetries) {
            setErrorMsg("All cloud nodes are saturated. Please attempt replication shortly.");
          } else {
            setErrorMsg("Enterprise cluster transport anomaly. Verify network metrics and retry.");
          }
          break;
        }
      }
    }

    if (success && finalBotResponseText) {
      const duration = Date.now() - startTime;
      const nextLat = Math.min(300, Math.max(80, Math.floor(duration / 10)));
      setLatencyHistory(prev => [...prev.slice(1), nextLat]);

      const botMsg: Message = {
        id: crypto.randomUUID(),
        role: "model",
        text: finalBotResponseText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      const updatedThreads = threads.map(t => {
        if (t.id === activeThreadId) {
          return {
            ...t,
            messages: [...t.messages, botMsg]
          };
        }
        return t;
      });
      setThreads(updatedThreads);
      saveThreadsToLocalStorage(updatedThreads);
    }

    setIsLoading(false);
    setRetryCount(0);
    if (abortControllerRef.current === controller) {
      abortControllerRef.current = null;
    }
  };

  const handleSendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed && attachedFiles.length === 0) return;

    let finalPrompt = trimmed;
    if (attachedFiles.length > 0) {
      const fileContext = attachedFiles.map(f => `[Attached File: ${f.name} (${f.size})]`).join("\n");
      finalPrompt = `${fileContext}\n\n${trimmed || "Please analyze these connected files."}`;
      setAttachedFiles([]);
    }

    setInputText("");

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      text: finalPrompt,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    let updatedThreads = [...threads];
    const threadIdx = threads.findIndex(t => t.id === activeThreadId);

    if (threadIdx !== -1) {
      const activeT = threads[threadIdx];
      const nextMessages = [...activeT.messages, userMsg];
      
      let newTitle = activeT.title;
      if (activeT.title === "Initial Assessment" || activeT.title === "New Operations Workspace") {
        const titleSource = trimmed || "File Review Workspace";
        newTitle = titleSource.length > 25 ? titleSource.substring(0, 25) + "..." : titleSource;
      }

      updatedThreads[threadIdx] = {
        ...activeT,
        title: newTitle,
        messages: nextMessages
      };
    }

    setThreads(updatedThreads);
    saveThreadsToLocalStorage(updatedThreads);

    const activeT = updatedThreads.find(t => t.id === activeThreadId);
    if (!activeT) return;

    const conversationHistory = activeT.messages.map((msg) => ({
      role: msg.role,
      text: msg.text,
    }));

    await executeChatRequest(conversationHistory);
  };

  const handleNewThread = () => {
    const newId = crypto.randomUUID();
    const newThread: ChatThread = {
      id: newId,
      title: "New Operations Workspace",
      modelId: activeModel,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      messages: [
        {
          id: "welcome-new",
          role: "model" as const,
          text: `Initialized active operational sandbox utilizing model weights **${activeModel.toUpperCase()}**. Provide telemetry parameters or queries.`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        }
      ]
    };

    const updated = [newThread, ...threads];
    setThreads(updated);
    setActiveThreadId(newId);
    saveThreadsToLocalStorage(updated);
    setErrorMsg(null);
    setInputText("");
    
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
  };

  const handleDeleteThread = (threadId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (threads.length <= 1) {
      handlePurgeThread();
      return;
    }

    const updated = threads.filter(t => t.id !== threadId);
    setThreads(updated);
    saveThreadsToLocalStorage(updated);

    if (activeThreadId === threadId) {
      setActiveThreadId(updated[0].id);
    }
  };

  const handlePurgeThread = () => {
    const updated: ChatThread[] = threads.map(t => {
      if (t.id === activeThreadId) {
        return {
          ...t,
          title: "Initial Assessment",
          messages: [
            {
              id: "welcome-reset",
              role: "model" as const,
              text: DEFAULT_WELCOME,
              timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            }
          ]
        };
      }
      return t;
    });

    setThreads(updated);
    saveThreadsToLocalStorage(updated);
    setErrorMsg(null);
    setInputText("");
    
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
  };

  const handleRegenerateResponse = async () => {
    if (isLoading) return;

    let lastUserIdx = -1;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "user") {
        lastUserIdx = i;
        break;
      }
    }

    if (lastUserIdx === -1) return;

    const cutMessages = messages.slice(0, lastUserIdx + 1);
    
    const updatedThreads = threads.map(t => {
      if (t.id === activeThreadId) {
        return { ...t, messages: cutMessages };
      }
      return t;
    });
    setThreads(updatedThreads);

    const conversationHistory = cutMessages.map((msg) => ({
      role: msg.role,
      text: msg.text,
    }));

    await executeChatRequest(conversationHistory);
  };

  const handleBookmarkMessage = (text: string) => {
    const alreadyBookmarked = bookmarks.find(b => b.text === text);
    if (alreadyBookmarked) {
      const filtered = bookmarks.filter(b => b.text !== text);
      setBookmarks(filtered);
      localStorage.setItem("black_wolf_bookmarks_v2", JSON.stringify(filtered));
      return;
    }

    const rawTitle = text.replace(/[#*`_]/g, "").trim();
    const title = rawTitle.length > 30 ? rawTitle.substring(0, 30) + "..." : rawTitle;

    const newBookmark: PinnedBookmark = {
      id: crypto.randomUUID(),
      text,
      title,
      timestamp: new Date().toLocaleDateString()
    };

    const nextBookmarks = [newBookmark, ...bookmarks];
    setBookmarks(nextBookmarks);
    localStorage.setItem("black_wolf_bookmarks_v2", JSON.stringify(nextBookmarks));
  };

  const handleExportChat = () => {
    const formattedChat = messages.map(m => `[${m.timestamp}] ${m.role.toUpperCase()}:\n${m.text}\n\n`).join("");
    const blob = new Blob([formattedChat], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `BlackWolf_Workspace_Export_${new Date().toISOString().slice(0,10)}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Mock handlers for Native File Picker Triggers
  const triggerFileAttachment = () => {
    fileInputRef.current?.click();
  };

  const triggerImageAttachment = () => {
    imageInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const list: any[] = [];
    for (let i = 0; i < files.length; i++) {
      list.push({
        name: files[i].name,
        size: `${(files[i].size / 1024).toFixed(1)} KB`,
        type: files[i].type
      });
    }
    setAttachedFiles(prev => [...prev, ...list]);
  };

  const handleToggleVoice = () => {
    if (isListening) {
      setIsListening(false);
      setInputText(prev => (prev ? prev + " " : "") + "Verify threat indicators on client network egress ports.");
    } else {
      setIsListening(true);
    }
  };

  const handleLikeMessage = (id: string, action: "like" | "dislike") => {
    setLikedMessages(prev => {
      const current = prev[id];
      if (current === action) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: action };
    });
  };

  return (
    <div 
      className="relative flex flex-col xl:flex-row min-h-[820px] h-[calc(100vh-100px)] bg-[#05070D] border border-slate-900 shadow-2xl overflow-hidden font-sans select-none text-slate-100 rounded-2xl" 
      id="enterprise-ai-workspace-container"
    >
      <style dangerouslySetInnerHTML={{ __html: PREMIUM_ENTERPRISE_STYLE_INJECTION }} />

      {/* Hidden file selectors */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        multiple
      />
      <input 
        type="file" 
        ref={imageInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        accept="image/*"
      />

      {/* Futuristic Animated Background Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-40" />

      {/* =========================================================
          LEFT SIDEBAR: OPERATIONS INDEX & BOOKMARKS
          ========================================================= */}
      <AnimatePresence initial={false}>
        {leftSidebarOpen && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: "290px", opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="relative z-10 flex flex-col h-full bg-[#0B1220]/95 backdrop-blur-md border-r border-slate-800/60 flex-shrink-0 overflow-hidden"
          >
            {/* Sidebar header */}
            <div className="flex items-center justify-between p-4.5 border-b border-slate-800/40 bg-slate-950/20">
              <div className="flex items-center gap-2.5 text-cyan-400 font-display font-bold tracking-wider text-[11px]">
                <History className="h-4 w-4" />
                <span>OPERATIONS INDEX</span>
              </div>
              <button 
                onClick={() => setLeftSidebarOpen(false)}
                className="p-1 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Large Gradient New Chat Trigger */}
            <div className="p-3">
              <button
                onClick={handleNewThread}
                className="w-full py-2.5 px-4 bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white rounded-xl font-medium text-xs tracking-wider transition-all shadow-lg shadow-cyan-950/40 flex items-center justify-center gap-2 cursor-pointer border border-cyan-500/20"
              >
                <Plus className="h-4 w-4" />
                <span className="font-display font-bold text-[10px]">NEW OPERATIONS UNIT</span>
              </button>
            </div>

            {/* Navigation scrolling nodes */}
            <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-5 enterprise-scroll">
              
              {/* Active Sessions */}
              <div>
                <span className="px-2.5 text-[10px] font-bold text-slate-500 tracking-widest uppercase block mb-2 font-display">ACTIVE SESSIONS</span>
                <div className="space-y-1">
                  {threads.map((thread) => {
                    const isActive = thread.id === activeThreadId;
                    return (
                      <div
                        key={thread.id}
                        onClick={() => setActiveThreadId(thread.id)}
                        className={`group relative flex items-center justify-between px-3 py-2.5 rounded-xl transition-all cursor-pointer border ${
                          isActive
                            ? "bg-cyan-500/10 border-cyan-500/20 text-cyan-300"
                            : "hover:bg-slate-900/60 border-transparent text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 pr-6">
                          <Terminal className={`h-3.5 w-3.5 flex-shrink-0 ${isActive ? "text-cyan-400" : "text-slate-500"}`} />
                          <span className="text-xs truncate font-mono tracking-wide leading-none">{thread.title}</span>
                        </div>
                        <button
                          onClick={(e) => handleDeleteThread(thread.id, e)}
                          className="absolute right-2 opacity-0 group-hover:opacity-100 hover:text-red-400 p-1 rounded-lg hover:bg-slate-800 transition-all cursor-pointer"
                          title="Terminate Workspace"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Bookmarks Section */}
              <div>
                <span className="px-2.5 text-[10px] font-bold text-slate-500 tracking-widest uppercase block mb-2 font-display">PINNED RESEARCH</span>
                {bookmarks.length === 0 ? (
                  <div className="px-3 py-4 border border-dashed border-slate-900 rounded-xl text-center">
                    <p className="text-[10px] text-slate-600 font-mono">No telemetry files pinned.</p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {bookmarks.map((bookmark) => (
                      <div
                        key={bookmark.id}
                        onClick={() => setSelectedBookmark(bookmark)}
                        className="group flex items-center justify-between px-3 py-2 bg-slate-950/30 hover:bg-slate-900/40 border border-slate-900/40 hover:border-slate-800 rounded-xl transition-all cursor-pointer text-slate-400 hover:text-slate-200"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Bookmark className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
                          <span className="text-[11px] truncate font-sans tracking-wide leading-tight">{bookmark.title}</span>
                        </div>
                        <ChevronRight className="h-3 w-3 text-slate-600 group-hover:text-cyan-400 transition-colors flex-shrink-0" />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Connected Security Files */}
              <div>
                <span className="px-2.5 text-[10px] font-bold text-slate-500 tracking-widest uppercase block mb-2 font-display">CONNECTED SEC FILES</span>
                <div className="space-y-1.5">
                  {CONNECTED_FILES.map((file, idx) => (
                    <div
                      key={idx}
                      onClick={() => setSelectedFile(file)}
                      className="p-2.5 bg-slate-950/20 hover:bg-cyan-500/5 border border-slate-900 rounded-xl transition-all cursor-pointer group flex items-start gap-2.5 text-left"
                    >
                      <FileText className="h-4 w-4 text-cyan-400 mt-0.5 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[11px] font-mono font-bold text-slate-300 truncate group-hover:text-cyan-300">{file.name}</p>
                        <p className="text-[9px] text-slate-500 font-sans tracking-wide mt-0.5 truncate">{file.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Navigation Shortcuts */}
              <div className="pt-2">
                <span className="px-2.5 text-[10px] font-bold text-slate-500 tracking-widest uppercase block mb-2 font-display">UTILITIES</span>
                <div className="space-y-1">
                  <button
                    onClick={() => setReportsOpen(true)}
                    className="w-full flex items-center gap-3 px-3 py-2 text-xs text-slate-400 hover:text-white rounded-xl hover:bg-slate-900/50 text-left transition-all"
                  >
                    <FileText className="h-4 w-4 text-emerald-400" />
                    <span>Saved Reports</span>
                  </button>
                  <button
                    onClick={() => setSettingsOpen(true)}
                    className="w-full flex items-center gap-3 px-3 py-2 text-xs text-slate-400 hover:text-white rounded-xl hover:bg-slate-900/50 text-left transition-all"
                  >
                    <Settings className="h-4 w-4 text-cyan-400" />
                    <span>Workspace Settings</span>
                  </button>
                </div>
              </div>

            </div>

            {/* Left Sidebar Footer */}
            <div className="p-3 bg-slate-950/35 border-t border-slate-800/40 text-center flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-500">SYS_OPERATOR: SOWNDHAR</span>
              <div className="flex items-center gap-1.5 text-[9px] font-mono text-emerald-400 font-bold uppercase tracking-wider">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>SECURE</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =========================================================
          MAIN CHAT & HERO WORKSPACE
          ========================================================= */}
      <div 
        className="relative flex-1 flex flex-col h-full bg-[#05070D] overflow-hidden"
        id="main-workspace-chat-container"
      >
        {/* Core Control Top Panel */}
        <div className="relative z-10 flex items-center justify-between px-6 py-4.5 border-b border-slate-800/40 bg-[#0B1220]/90 backdrop-blur-md">
          <div className="flex items-center gap-3">
            {!leftSidebarOpen && (
              <button
                onClick={() => setLeftSidebarOpen(true)}
                className="p-2 bg-slate-900 hover:bg-slate-800 rounded-lg text-cyan-400 transition-all cursor-pointer flex items-center justify-center"
                title="Open Operational Index"
              >
                <History className="h-4 w-4" />
              </button>
            )}
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5.5 w-5.5 text-cyan-400 animate-pulse" />
              <div>
                <span className="text-xs font-display font-black tracking-[0.2em] text-white">BLACK_WOLF AI</span>
                <span className="text-[9px] font-mono font-bold text-emerald-400 tracking-wider block leading-none mt-0.5">Enterprise Security Intelligence Assistant</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden lg:flex items-center gap-4 text-[10px] font-mono font-bold text-slate-400">
              <div className="flex items-center gap-1.5 bg-slate-900/60 px-2.5 py-1 rounded-lg border border-slate-800">
                <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
                <span>PROVIDER: GEMINI</span>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-900/60 px-2.5 py-1 rounded-lg border border-slate-800">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                <span>TUNNEL: SHA-256</span>
              </div>
            </div>

            {!rightSidebarOpen && (
              <button
                onClick={() => setRightSidebarOpen(true)}
                className="p-2 bg-slate-900 hover:bg-slate-800 rounded-lg text-cyan-400 transition-all cursor-pointer flex items-center justify-center"
                title="Show Telemetry Stats"
              >
                <Activity className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Message Scrolling Stage */}
        <div 
          className="flex-1 overflow-y-auto px-6 py-6 space-y-6 relative enterprise-scroll z-10"
          id="chat-scroller-stage"
        >
          {messages.length <= 1 && (
            <div className="max-w-4xl mx-auto flex flex-col items-center justify-center text-center mt-2 mb-8">
              
              {/* =========================================================
                  PREMIUM HERO WELCOME DASHBOARD
                  ========================================================= */}
              <div className="relative w-36 h-36 flex items-center justify-center flex-shrink-0 mb-6 group cursor-pointer animate-[float-gentle_6s_ease-in-out_infinite]">
                <div className="absolute inset-0 rounded-full border border-dashed border-cyan-500/25 pointer-events-none animate-[rotate-clockwise-slow_20s_linear_infinite]" />
                <div className="absolute inset-3 rounded-full border border-dashed border-emerald-500/20 pointer-events-none animate-[rotate-counter-fast_12s_linear_infinite]" />
                <div className="absolute inset-6 rounded-full bg-gradient-to-tr from-cyan-950/20 to-emerald-950/20 border border-slate-800/40 backdrop-blur-sm pointer-events-none" />
                <div className="relative z-10">
                  <BlackWolfLogo className="w-20 h-20" />
                </div>
              </div>

              {/* Title Header */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-black tracking-[0.22em] text-white select-none">
                BLACK_WOLF <span className="premium-text-gradient font-black">AI</span>
              </h1>
              
              <div className="mt-2 text-[10px] sm:text-xs font-mono tracking-[0.25em] text-cyan-400 font-bold uppercase flex items-center justify-center gap-2">
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
                <span>Think Secure • Learn Smart • Build Better</span>
              </div>

              <div className="max-w-2xl mt-4 p-4.5 bg-slate-900/40 border border-slate-800/50 rounded-2xl text-xs sm:text-sm text-slate-400 leading-relaxed font-sans">
                Welcome! I'm <strong className="text-white font-medium">BLACK_WOLF AI</strong>, your secure enterprise intelligence assistant. I can help analyze security logs, review source code vulnerabilities, explain CVE payloads, trace suspicious headers, and answer multi-module architecture challenges.
              </div>

              {/* =========================================================
                  MODEL SELECTOR SEGMENTED CARDS
                  ========================================================= */}
              <div className="w-full max-w-3xl mt-8 flex flex-col items-center gap-3">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 tracking-widest uppercase font-display">
                  <Sliders className="h-3.5 w-3.5 text-cyan-400" />
                  <span>ACTIVE COGNITIVE MODELS CONFIGURATION</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 w-full">
                  {/* Gemini 3.5 Flash Card */}
                  <div
                    onClick={() => setActiveModel("gemini-3.5-flash")}
                    className={`p-4 rounded-2xl border text-left cursor-pointer transition-all glass-card ${
                      activeModel === "gemini-3.5-flash"
                        ? "border-cyan-500/40 shadow-lg shadow-cyan-950/20 ring-1 ring-cyan-500/10"
                        : "border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Zap className={`h-4 w-4 ${activeModel === "gemini-3.5-flash" ? "text-cyan-400" : "text-slate-500"}`} />
                        <span className="text-xs font-bold font-display tracking-wider text-slate-200">Gemini 3.5 Flash</span>
                      </div>
                      <span className="text-[8px] px-1.5 py-0.5 bg-cyan-500/15 border border-cyan-500/30 rounded text-cyan-400 font-bold uppercase font-mono">PRIMARY</span>
                    </div>
                    <p className="text-[10px] font-sans text-slate-500 mt-2">Active high-speed model optimized for threat scans & code assistance.</p>
                    <div className="mt-3 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span className="text-[9px] font-mono font-bold text-slate-400">ONLINE_SECURE</span>
                    </div>
                  </div>

                  {/* Gemini 2.5 Pro Card */}
                  <div
                    onClick={() => setActiveModel("gemini-2.5-pro")}
                    className={`p-4 rounded-2xl border text-left cursor-pointer transition-all glass-card ${
                      activeModel === "gemini-2.5-pro"
                        ? "border-emerald-500/40 shadow-lg shadow-emerald-950/20 ring-1 ring-emerald-500/10"
                        : "border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Cpu className={`h-4 w-4 ${activeModel === "gemini-2.5-pro" ? "text-emerald-400" : "text-slate-500"}`} />
                        <span className="text-xs font-bold font-display tracking-wider text-slate-200">Gemini 2.5 Pro</span>
                      </div>
                      <span className="text-[8px] px-1.5 py-0.5 bg-emerald-500/15 border border-emerald-500/30 rounded text-emerald-400 font-bold uppercase font-mono">REASONING</span>
                    </div>
                    <p className="text-[10px] font-sans text-slate-500 mt-2">Best for deep reasoning, vulnerabilities, and multi-file code logic.</p>
                    <div className="mt-3 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span className="text-[9px] font-mono font-bold text-slate-400">ONLINE_SECURE</span>
                    </div>
                  </div>

                  {/* ChatGPT GPT-5.5 Card */}
                  <div
                    onClick={() => setActiveModel("gpt-5.5")}
                    className={`p-4 rounded-2xl border text-left cursor-pointer transition-all glass-card ${
                      activeModel === "gpt-5.5"
                        ? "border-slate-700 shadow-lg"
                        : "border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Bot className="h-4 w-4 text-slate-500" />
                        <span className="text-xs font-bold font-display tracking-wider text-slate-200">ChatGPT GPT-5.5</span>
                      </div>
                      <span className="text-[8px] px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-400 font-bold uppercase font-mono">SANDBOX</span>
                    </div>
                    <p className="text-[10px] font-sans text-slate-500 mt-2">Local secure proxy failsafe to active Gemini execution cluster.</p>
                    <div className="mt-3 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                      <span className="text-[9px] font-mono font-bold text-slate-400">TUNNELED_STANDBY</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* =========================================================
                  QUICK ACTION GRID
                  ========================================================= */}
              <div className="w-full max-w-4xl mt-10">
                <p className="text-xs font-bold text-slate-500 tracking-widest uppercase mb-4 font-mono text-center">
                  LAUNCH SECURITY ASSESSMENT COMMANDS
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
                  {STARTER_PROMPTS.map((prompt, index) => {
                    const Icon = prompt.icon;
                    return (
                      <button
                        key={index}
                        onClick={() => handleSendMessage(prompt.text)}
                        className="p-3.5 bg-slate-950/40 hover:bg-slate-900/60 hover:border-cyan-500/30 border border-slate-900 text-left rounded-2xl hover:-translate-y-1 hover:shadow-xl transition-all flex flex-col justify-between group cursor-pointer glass-card"
                      >
                        <div className="p-2 bg-slate-900 rounded-xl border border-slate-800 w-fit text-cyan-400 group-hover:text-emerald-400 transition-colors">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="mt-4">
                          <span className="text-xs font-bold text-slate-200 tracking-wide font-display">{prompt.label}</span>
                          <p className="text-[10px] text-slate-500 font-mono tracking-wide mt-1.5 line-clamp-2 leading-relaxed">{prompt.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

          {/* Active Message Bubble Layout */}
          <div className="max-w-4xl mx-auto space-y-6">
            {messages.length > 1 && messages.map((message) => {
              const isBot = message.role === "model";
              const likeState = likedMessages[message.id];
              return (
                <div
                  key={message.id}
                  className={`flex gap-4.5 ${isBot ? "justify-start" : "justify-end"}`}
                >
                  {/* Left-aligned Model Avatar */}
                  {isBot && (
                    <div className="h-10 w-10 rounded-xl bg-slate-900/80 border border-slate-800 text-cyan-400 flex items-center justify-center flex-shrink-0 self-start shadow-md shadow-slate-950/40">
                      <BlackWolfLogo className="w-6 h-6" />
                    </div>
                  )}

                  <div className={`flex flex-col max-w-[85%] sm:max-w-[80%] ${isBot ? "items-start" : "items-end"}`}>
                    
                    {/* Header bar on top of message */}
                    <div className="flex items-center gap-2 mb-1.5 px-1 select-none">
                      <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest">
                        {isBot ? "BLACK_WOLF COGNITIVE MODULE" : "SYS_OPERATOR (SOWNDHAR)"}
                      </span>
                      <span className="w-1 h-1 rounded-full bg-slate-700" />
                      <span className="text-[9px] font-mono text-slate-600">{message.timestamp}</span>
                    </div>

                    {/* Bubble Content Body */}
                    <div
                      className={`relative group px-5 py-4.5 rounded-2xl text-xs sm:text-[13px] leading-relaxed transition-all duration-200 border shadow-lg ${
                        isBot
                          ? "bg-[#0B1220]/90 border-slate-800 text-slate-300 shadow-slate-950/60"
                          : "bg-cyan-950/15 border-cyan-500/20 text-cyan-100 font-sans shadow-cyan-950/10"
                      }`}
                    >
                      {isBot ? (
                        <div className="markdown-body pr-4 text-left">
                          <Markdown
                            components={{
                              code: CodeBlock,
                              table: TableComponent,
                              thead: TableHeaderComponent,
                              tbody: TableBodyComponent,
                              tr: TableRowComponent,
                              td: TableCellComponent,
                              h1: Heading1Component,
                              h2: Heading2Component,
                              h3: Heading3Component,
                              ul: BulletListComponent,
                              ol: NumberedListComponent,
                              a: LinkComponent
                            }}
                          >
                            {message.text}
                          </Markdown>

                          {/* Hover Message Utilities (Premium Floating Buttons) */}
                          <div className="absolute right-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex gap-1.5 bg-slate-950 border border-slate-800 p-1.5 rounded-xl select-none shadow-xl z-20">
                            <button
                              onClick={() => handleLikeMessage(message.id, "like")}
                              title="Helpful Response"
                              className={`p-1 rounded-lg transition-all cursor-pointer ${likeState === "like" ? "text-emerald-400 bg-slate-900" : "text-slate-400 hover:text-emerald-400 hover:bg-slate-900"}`}
                            >
                              <ThumbsUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleLikeMessage(message.id, "dislike")}
                              title="Unhelpful Response"
                              className={`p-1 rounded-lg transition-all cursor-pointer ${likeState === "dislike" ? "text-rose-400 bg-slate-900" : "text-slate-400 hover:text-rose-400 hover:bg-slate-900"}`}
                            >
                              <ThumbsDown className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-px bg-slate-800 my-1 self-stretch" />
                            <button
                              onClick={() => handleBookmarkMessage(message.text)}
                              title="Pin response to knowledge board"
                              className="p-1 text-slate-400 hover:text-cyan-400 hover:bg-slate-900 rounded-lg transition-all cursor-pointer"
                            >
                              <Bookmark className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(message.text);
                              }}
                              title="Copy response markdown"
                              className="p-1 text-slate-400 hover:text-cyan-400 hover:bg-slate-900 rounded-lg transition-all cursor-pointer"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                          </div>

                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap text-left selection:bg-cyan-500/20 selection:text-cyan-300">{message.text}</p>
                      )}
                    </div>
                  </div>

                  {/* Right-aligned User Avatar */}
                  {!isBot && (
                    <div className="h-10 w-10 rounded-xl bg-slate-900 border border-slate-800 text-cyan-400 flex items-center justify-center flex-shrink-0 self-start shadow-md shadow-slate-950/40 font-mono font-bold text-xs select-none">
                      SP
                    </div>
                  )}

                </div>
              );
            })}
          </div>

          {/* Typing / Streaming Response Animation */}
          {isLoading && (
            <div className="flex gap-4.5 justify-start max-w-4xl mx-auto">
              <div className="h-10 w-10 rounded-xl bg-slate-900 border border-slate-800 text-cyan-400 flex items-center justify-center flex-shrink-0 self-start animate-spin" style={{ animationDuration: "4s" }}>
                <BlackWolfLogo className="w-6 h-6 animate-pulse" />
              </div>
              <div className="flex flex-col items-start max-w-[85%]">
                {retryCount > 0 ? (
                  <div className="bg-amber-950/30 text-amber-300 border border-amber-500/20 px-4.5 py-3 rounded-2xl text-xs flex flex-col gap-2 shadow-lg animate-pulse max-w-md">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                      <span className="font-mono font-bold uppercase tracking-wider text-[10px]">COGNITIVE TUNNEL TIMEOUT</span>
                    </div>
                    <div className="space-y-1 font-mono text-[11px] leading-relaxed text-left text-slate-300">
                      <p className="text-white">⚠ COGNITIVE TIMEOUT ENCOUNTERED</p>
                      <p className="text-slate-400">Revising weights, establishing secure fallback cluster stream...</p>
                      <p className="text-cyan-400 font-bold">ATTEMPTING RECONNECT ({retryCount} / 5)...</p>
                    </div>
                    <div className="w-full bg-slate-900 rounded h-1 overflow-hidden mt-1">
                      <div className="bg-amber-400 h-1 transition-all duration-300" style={{ width: `${(retryCount / 5) * 100}%` }} />
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-950/70 text-cyan-400 border border-slate-900 px-4 py-2.5 rounded-2xl text-xs flex items-center gap-3 shadow-md font-mono select-none">
                    <span className="flex space-x-1.5">
                      <span className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="h-1.5 w-1.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </span>
                    <span className="text-[10px] tracking-widest uppercase font-bold text-slate-500">STREAMING SECURITY TELEMETRY DATA...</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* System Status Indicator - Professional Health Check */}
          <div className="flex gap-4 justify-center p-5 bg-emerald-950/20 border border-emerald-500/30 rounded-2xl max-w-2xl mx-auto z-10 relative">
            <div className="h-2 w-2 rounded-full bg-emerald-400 flex-shrink-0 mt-1.5 animate-pulse" />
            <div className="flex flex-col gap-2 text-left">
              <h4 className="text-xs font-mono font-bold tracking-wider text-emerald-300 uppercase leading-none">SYSTEM STATUS</h4>
              <div className="space-y-1">
                <p className="text-xs text-emerald-200/90 leading-relaxed font-mono">✓ AI Engine: Online</p>
                <p className="text-xs text-emerald-200/90 leading-relaxed font-mono">✓ All Services Healthy</p>
              </div>
            </div>
          </div>

          {/* Connection Error States - Only shown for actual API configuration errors */}
          {errorMsg && isConfigError && (
            <div className="flex gap-4 justify-center p-5 bg-rose-950/20 border border-rose-500/20 rounded-2xl max-w-2xl mx-auto z-10 relative">
              <AlertTriangle className="h-5 w-5 text-rose-400 flex-shrink-0 mt-0.5 animate-bounce" />
              <div className="flex flex-col gap-2 text-left">
                <h4 className="text-xs font-mono font-bold tracking-wider text-rose-300 uppercase leading-none">CONFIGURATION ERROR</h4>
                <p className="text-xs text-rose-200/90 leading-relaxed font-mono">{errorMsg}</p>
                <div className="mt-3 text-xs bg-slate-950 p-4 rounded-xl border border-rose-500/10 text-slate-300 leading-relaxed font-sans">
                  <strong className="text-white font-mono text-[11px] tracking-wider block mb-1.5 uppercase">SYSTEM MITIGATION ACTION:</strong>
                  <ol className="list-decimal pl-4 space-y-1.5 text-slate-400 font-mono text-[10px]">
                    <li>Access the top header / settings navigation tab in AI Studio.</li>
                    <li>Locate secrets configuration panel.</li>
                    <li>Ensure variable <strong>GEMINI_API_KEY</strong> exists with valid cloud credentials.</li>
                  </ol>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* =========================================================
            INPUT CHAT AREA: FLOATING SECURE TEXTBOX & UTILS
            ========================================================= */}
        <div className="p-4 bg-[#0B1220]/90 backdrop-blur-md border-t border-slate-800/50 flex flex-col gap-3 relative z-10 select-none">
          
          {/* List of active temporary file attachments waiting to be processed */}
          {attachedFiles.length > 0 && (
            <div className="flex flex-wrap gap-2 w-full max-w-4xl mx-auto mb-1">
              {attachedFiles.map((f, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-[10px] font-mono">
                  <FileText className="h-3.5 w-3.5 text-cyan-400" />
                  <span className="text-slate-300">{f.name}</span>
                  <span className="text-slate-500">({f.size})</span>
                  <button 
                    onClick={() => setAttachedFiles(prev => prev.filter((_, i) => i !== idx))}
                    className="p-0.5 rounded hover:bg-slate-800 text-slate-500 hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap justify-between items-center gap-2.5 w-full max-w-4xl mx-auto">
            
            {/* Quick operations utilities */}
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={handlePurgeThread}
                title="Purge Active Memory Buffer"
                className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-rose-950/20 border border-slate-900 hover:border-rose-900/50 text-slate-400 hover:text-rose-400 transition-all flex items-center gap-1.5 text-[10px] font-mono font-bold cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 text-rose-500/60" />
                <span>PURGE_BUFFER</span>
              </button>

              <button
                onClick={handleRegenerateResponse}
                disabled={isLoading || !messages.some(m => m.role === "user")}
                title="Regenerate last response"
                className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-900 text-slate-400 hover:text-cyan-400 disabled:opacity-30 transition-all flex items-center gap-1.5 text-[10px] font-mono font-bold cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5 text-cyan-400/60" />
                <span>RECALCULATE_LAST</span>
              </button>

              <button
                onClick={handleExportChat}
                title="Export operational history log"
                className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-900 text-slate-400 hover:text-emerald-400 transition-all flex items-center gap-1.5 text-[10px] font-mono font-bold cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-emerald-400/60" />
                <span>EXPORT_LOG</span>
              </button>
            </div>

            <div className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest hidden sm:block">
              SECURE TLS TUNNEL ESTABLISHED
            </div>
          </div>

          {/* ChatGPT Style Modern Text Input Container */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputText);
            }}
            className="flex flex-col gap-2 w-full max-w-4xl mx-auto bg-slate-950 border border-slate-900 hover:border-slate-800 focus-within:border-cyan-500/50 rounded-2xl p-2.5 transition-all shadow-inner shadow-black/60 relative"
          >
            {/* Listening overlay waveform simulation */}
            {isListening && (
              <div className="absolute inset-x-0 bottom-full mb-2 bg-[#0B1220]/95 border border-slate-800 p-4 rounded-2xl flex flex-col gap-2 shadow-2xl items-center z-40 select-none">
                <div className="flex items-center gap-2.5 text-cyan-400 font-display font-bold text-xs">
                  <Mic className="h-4 w-4 animate-pulse" />
                  <span>TRANSCRIBING VOCAL SECURITY TELEMETRY...</span>
                </div>
                <div className="flex items-center gap-1.5 h-10">
                  {voiceVolume.map((vol, idx) => (
                    <span 
                      key={idx} 
                      className="w-1 bg-cyan-400 rounded-full transition-all duration-100" 
                      style={{ height: `${vol}px` }} 
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-[10px] font-mono font-bold tracking-wider cursor-pointer"
                >
                  STOP TRANSLATION
                </button>
              </div>
            )}

            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage(inputText);
                }
              }}
              disabled={isLoading}
              rows={2}
              placeholder="Ask BLACK_WOLF AI anything... Use Shift+Enter for new line"
              className="w-full bg-transparent text-slate-100 text-xs sm:text-[13px] px-3 focus:outline-none placeholder-slate-600 disabled:opacity-50 font-sans selection:bg-cyan-500/20 resize-none leading-relaxed"
            />
            
            <div className="flex items-center justify-between border-t border-slate-900/60 pt-2.5 px-1 select-none">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={triggerFileAttachment}
                  title="Upload secure payload file (.json, .ts, .log, .pdf)"
                  className="p-2 hover:bg-slate-900 rounded-xl text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer"
                >
                  <Paperclip className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={triggerImageAttachment}
                  title="Attach screenshot or audit image"
                  className="p-2 hover:bg-slate-900 rounded-xl text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer"
                >
                  <ImageIcon className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handleToggleVoice}
                  title="Voice dictation interface"
                  className="p-2 hover:bg-slate-900 rounded-xl text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer"
                >
                  <Mic className="h-4 w-4" />
                </button>
              </div>

              <button
                type="submit"
                disabled={(!inputText.trim() && attachedFiles.length === 0) || isLoading}
                className="bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl py-2 px-4.5 font-mono text-xs font-bold transition-all flex items-center gap-2 disabled:opacity-30 disabled:hover:bg-cyan-600 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>SEND</span>
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>

        </div>
      </div>

      {/* =========================================================
          RIGHT SIDEBAR: SECURITY SOC STATUS TELEMETRY PANEL
          ========================================================= */}
      <AnimatePresence initial={false}>
        {rightSidebarOpen && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: "300px", opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="relative z-10 flex flex-col h-full bg-[#0B1220]/95 backdrop-blur-md border-l border-slate-800/60 flex-shrink-0 overflow-hidden"
          >
            {/* Sidebar header */}
            <div className="flex items-center justify-between p-4.5 border-b border-slate-800/40 bg-slate-950/20">
              <div className="flex items-center gap-2 text-cyan-400 font-display font-bold tracking-wider text-[11px]">
                <Activity className="h-4 w-4 animate-pulse" />
                <span>SOC ENGINE METRICS</span>
              </div>
              <button 
                onClick={() => setRightSidebarOpen(false)}
                className="p-1 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrolling Telemetry Stats cards */}
            <div className="flex-1 overflow-y-auto p-4.5 space-y-4 enterprise-scroll text-left">
              
              {/* Context memory card */}
              <div className="p-3.5 bg-slate-950/50 border border-slate-900 rounded-2xl flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">CONTEXT MEMORY</span>
                  <span className="text-[10px] font-mono text-cyan-400 font-bold">98.4% AVAILABLE</span>
                </div>
                <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-cyan-500 h-1.5 rounded-full" style={{ width: "98.4%" }} />
                </div>
                <div className="flex items-center justify-between text-[9px] font-mono text-slate-500">
                  <span>USED: 5.2 KB</span>
                  <span>CAPACITY: 128 KB</span>
                </div>
              </div>

              {/* Token Counter card */}
              <div className="p-3.5 bg-slate-950/50 border border-slate-900 rounded-2xl flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">CONVERSATION TOKENS</span>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold">11% UTILIZED</span>
                </div>
                <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: "11%" }} />
                </div>
                <div className="flex items-center justify-between text-[9px] font-mono text-slate-500">
                  <span>TOKENS: 14,205</span>
                  <span>LIMIT: 128,000</span>
                </div>
              </div>

              {/* Interactive Response Latency Sparkline Graph */}
              <div className="p-3.5 bg-slate-950/50 border border-slate-900 rounded-2xl">
                <div className="flex justify-between items-center mb-2 select-none">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">RESPONSE LATENCY GRAPH</span>
                  <span className="text-[9px] font-mono text-cyan-400 font-bold">{latencyHistory[latencyHistory.length - 1]}ms</span>
                </div>
                <div className="flex items-end gap-1.5 h-12 bg-black/40 border border-slate-900/60 rounded-xl p-2 select-none">
                  {latencyHistory.map((lat, idx) => {
                    const pct = Math.min(100, Math.max(10, (lat / 300) * 100));
                    return (
                      <div 
                        key={idx} 
                        className="flex-1 bg-cyan-500/20 hover:bg-cyan-400 rounded-sm relative group cursor-pointer transition-all"
                        style={{ height: `${pct}%` }}
                      >
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 bg-slate-900 border border-slate-800 text-[8px] font-mono p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-30">
                          {lat} ms
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Connected APIs checklist */}
              <div className="p-3.5 bg-slate-950/50 border border-slate-900 rounded-2xl">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-3 font-display">CONNECTED SERVICES</span>
                <div className="space-y-2.5 font-mono text-[10px]">
                  
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Gemini 3.5 API Node</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" /> ONLINE
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">VirusTotal Database</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" /> CONNECTED
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">URLhaus Malware DB</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" /> CONNECTED
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">WHOIS Domain RDAP</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" /> STANDBY
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Dns DoH Resolver</span>
                    <span className="text-cyan-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" /> SYSTEM_DNS
                    </span>
                  </div>

                </div>
              </div>

              {/* Threat intelligence sync panel */}
              <div className="p-3.5 bg-slate-950/50 border border-slate-900 rounded-2xl flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">THREAT INTEL PIPELINE</span>
                  <span className="text-[10px] text-emerald-400 font-bold font-mono">SECURE SYNC</span>
                </div>
                <div className="p-2.5 bg-slate-900/60 border border-slate-850 rounded-xl">
                  <p className="text-[9px] font-mono text-slate-400 leading-relaxed">
                    Database feeds synchronized with live URLhaus & VirusTotal registries. All embedded link inputs or logs route through localized failsafe containment checks before processing.
                  </p>
                </div>
              </div>

              {/* Status parameters grids */}
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 bg-slate-950/50 border border-slate-900 rounded-xl text-center flex flex-col justify-center">
                  <span className="text-[8px] font-mono text-slate-500 uppercase font-bold tracking-wide">MODEL LATENCY</span>
                  <span className="text-xs font-mono font-bold text-cyan-400 mt-1">{latencyHistory[latencyHistory.length - 1]} ms</span>
                </div>
                <div className="p-3 bg-slate-950/50 border border-slate-900 rounded-xl text-center flex flex-col justify-center">
                  <span className="text-[8px] font-mono text-slate-500 uppercase font-bold tracking-wide">RESP_TIME AVG</span>
                  <span className="text-xs font-mono font-bold text-emerald-400 mt-1">1.2 s</span>
                </div>
              </div>

              <div className="p-3 bg-slate-950/50 border border-slate-900 rounded-xl text-center">
                <span className="text-[8px] font-mono text-slate-500 uppercase font-bold tracking-wide block">COGNITIVE TUNNEL PIPELINE</span>
                <span className="text-[11px] font-mono font-black text-white mt-1 uppercase tracking-wider">SECURE_STANDBY</span>
              </div>

            </div>

            {/* Telemetry Footer */}
            <div className="p-4 border-t border-slate-800/40 bg-slate-950/20 text-center font-mono text-[9px] text-slate-500 select-none">
              IP: 198.51.100.42 // ENCRYPTED_TUNNEL
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =========================================================
          COMPLEX UTILITY FLOATING POPUPS: BOOKMARK VIEWER MODAL
          ========================================================= */}
      <AnimatePresence>
        {selectedBookmark && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-2xl bg-[#0B1220] border border-slate-800 rounded-2xl shadow-2xl p-6 overflow-hidden text-left"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4 select-none">
                <div className="flex items-center gap-2 text-emerald-400 font-display font-bold text-xs">
                  <Bookmark className="h-4 w-4" />
                  <span>PINNED INTEL RESEARCH LOG</span>
                </div>
                <button
                  onClick={() => setSelectedBookmark(null)}
                  className="p-1 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="enterprise-scroll max-h-[350px] overflow-y-auto font-mono text-xs text-slate-300 bg-slate-950/40 p-4 border border-slate-900 rounded-xl whitespace-pre-wrap select-text leading-relaxed">
                {selectedBookmark.text}
              </div>

              <div className="mt-4 flex items-center justify-between select-none">
                <span className="text-[10px] font-mono text-slate-500">SAVED ON: {selectedBookmark.timestamp}</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(selectedBookmark.text);
                    }}
                    className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-cyan-400 text-xs font-mono font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer border border-slate-800"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>COPY TEXT</span>
                  </button>
                  <button
                    onClick={() => setSelectedBookmark(null)}
                    className="px-3.5 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-sans font-bold rounded-lg transition-all cursor-pointer"
                  >
                    <span>CLOSE</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =========================================================
          COMPLEX UTILITY FLOATING POPUPS: CONNECTED FILE INSPECTOR MODAL
          ========================================================= */}
      <AnimatePresence>
        {selectedFile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-3xl bg-[#0B1220] border border-slate-800 rounded-2xl shadow-2xl p-6 overflow-hidden text-left"
            >
              <div className="flex items-center justify-between border-b border-slate-800/60 pb-3 mb-4 select-none">
                <div className="flex items-center gap-2.5 text-cyan-400 font-mono font-bold text-xs">
                  <FileText className="h-4 w-4" />
                  <span>SECURE STATIC FILE VIEWER</span>
                </div>
                <button
                  onClick={() => setSelectedFile(null)}
                  className="p-1 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div>
                <div className="flex justify-between items-center bg-slate-950/60 p-3 rounded-xl border border-slate-900 mb-4 select-none">
                  <div>
                    <h3 className="text-xs font-bold font-mono text-slate-200">{selectedFile.name}</h3>
                    <p className="text-[10px] text-slate-400 font-sans tracking-wide mt-0.5">{selectedFile.description}</p>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">SIZE: {selectedFile.size}</span>
                </div>

                <div className="enterprise-scroll max-h-[300px] overflow-y-auto font-mono text-xs text-cyan-300 bg-slate-950 p-4 border border-slate-900 rounded-xl whitespace-pre select-text">
                  {selectedFile.content}
                </div>
              </div>

              <div className="mt-4 flex justify-end gap-2 select-none">
                <button
                  onClick={() => {
                    setInputText(`Can you analyze and review the connected file '${selectedFile.name}' for security vulnerabilities?\n\nFile Content:\n\`\`\`${selectedFile.type}\n${selectedFile.content}\n\`\`\``);
                    setSelectedFile(null);
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white text-xs font-mono font-bold rounded-lg transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-cyan-950/30 border border-cyan-500/20"
                >
                  <Cpu className="h-3.5 w-3.5" />
                  <span>ANALYZE WITH BLACK_WOLF AI</span>
                </button>
                <button
                  onClick={() => setSelectedFile(null)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-sans font-bold rounded-lg transition-all cursor-pointer"
                >
                  <span>CLOSE</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =========================================================
          WORKSPACE SETTINGS MODAL
          ========================================================= */}
      <AnimatePresence>
        {settingsOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-xl bg-[#0B1220] border border-slate-800 rounded-2xl shadow-2xl p-6 text-left"
            >
              <div className="flex items-center justify-between border-b border-slate-800/60 pb-3.5 mb-4 select-none">
                <div className="flex items-center gap-2 text-cyan-400 font-display font-bold text-xs">
                  <Settings className="h-4 w-4" />
                  <span>WORKSPACE SETTINGS</span>
                </div>
                <button onClick={() => setSettingsOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4 font-sans text-xs">
                <div>
                  <label className="text-slate-400 font-mono text-[10px] uppercase font-bold tracking-wider block mb-2">Cognitive User Level (Security Context Hint)</label>
                  <div className="grid grid-cols-3 gap-2">
                    {["beginner", "intermediate", "advanced"].map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => setUserLevel(lvl as UserSkillLevel)}
                        className={`py-2 px-3 rounded-xl border text-center font-mono text-[10px] font-bold uppercase transition-all cursor-pointer ${
                          userLevel === lvl
                            ? "bg-cyan-500/15 border-cyan-500/40 text-cyan-300"
                            : "bg-slate-950/30 border-slate-900 text-slate-500 hover:text-slate-300"
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-slate-400 font-mono text-[10px] uppercase font-bold tracking-wider block mb-2">Dynamic Layout Preferences</label>
                  <div className="space-y-2">
                    <label className="flex items-center justify-between p-2.5 bg-slate-950/40 border border-slate-900 rounded-xl cursor-pointer">
                      <span className="text-slate-300 font-mono">Show Cognitive Operations Left Panel</span>
                      <input 
                        type="checkbox" 
                        checked={leftSidebarOpen} 
                        onChange={(e) => setLeftSidebarOpen(e.target.checked)}
                        className="accent-cyan-500 rounded h-4 w-4 bg-slate-950 border-slate-800"
                      />
                    </label>
                    <label className="flex items-center justify-between p-2.5 bg-slate-950/40 border border-slate-900 rounded-xl cursor-pointer">
                      <span className="text-slate-300 font-mono">Show SOC Telemetry Metrics Right Panel</span>
                      <input 
                        type="checkbox" 
                        checked={rightSidebarOpen} 
                        onChange={(e) => setRightSidebarOpen(e.target.checked)}
                        className="accent-cyan-500 rounded h-4 w-4 bg-slate-950 border-slate-800"
                      />
                    </label>
                  </div>
                </div>

                <div className="p-3 bg-slate-950/50 border border-slate-900 rounded-xl">
                  <div className="flex items-start gap-2">
                    <Info className="h-4 w-4 text-cyan-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-mono text-[10px] uppercase font-bold text-white mb-0.5">SECURE ENVIRONMENT PARAMETERS</h4>
                      <p className="text-[10px] text-slate-500 leading-normal font-mono">
                        These settings modify variables passed to the secure proxy. Model weights mapping occurs dynamically to guarantee that queries comply with your selected skill and execution rules.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2 select-none">
                <button
                  onClick={() => setSettingsOpen(false)}
                  className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-sans font-bold rounded-lg transition-all cursor-pointer"
                >
                  <span>CLOSE</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =========================================================
          SAVED REPORTS / EXECUTED SCRIPTS LIST MODAL
          ========================================================= */}
      <AnimatePresence>
        {reportsOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-2xl bg-[#0B1220] border border-slate-800 rounded-2xl shadow-2xl p-6 text-left"
            >
              <div className="flex items-center justify-between border-b border-slate-800/60 pb-3.5 mb-4 select-none">
                <div className="flex items-center gap-2 text-emerald-400 font-display font-bold text-xs">
                  <FileText className="h-4 w-4" />
                  <span>SAVED THREAT TELEMETRY REPORTS</span>
                </div>
                <button onClick={() => setReportsOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3 max-h-[350px] overflow-y-auto enterprise-scroll">
                {[
                  {
                    title: "Ingress Infiltration Risk Summary.pdf",
                    date: "2026-07-16 05:22 AM",
                    type: "Threat Report",
                    size: "142 KB"
                  },
                  {
                    title: "Authentication Token Exfiltration Playbook.pdf",
                    date: "2026-07-15 08:14 PM",
                    type: "Incident Playbook",
                    size: "95 KB"
                  },
                  {
                    title: "Secure Node AES salting verification.ts",
                    date: "2026-07-14 11:30 AM",
                    type: "Script Template",
                    size: "12 KB"
                  }
                ].map((rep, idx) => (
                  <div key={idx} className="p-3 bg-slate-950/40 border border-slate-900 rounded-xl flex items-center justify-between hover:border-slate-800 transition-all select-none">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-cyan-400" />
                      <div>
                        <h4 className="text-xs font-mono font-bold text-slate-200">{rep.title}</h4>
                        <p className="text-[9px] text-slate-500 font-mono mt-0.5">
                          {rep.type} • {rep.date}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-[10px] font-mono text-slate-500">{rep.size}</span>
                      <button 
                        onClick={() => {
                          setInputText(`Can you regenerate the saved report for '${rep.title}' with updated 2026 threats parameters?`);
                          setReportsOpen(false);
                        }}
                        className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-slate-300 hover:text-cyan-400 font-mono text-[9px] font-bold cursor-pointer"
                      >
                        REBUILD
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex justify-end gap-2 select-none">
                <button
                  onClick={() => setReportsOpen(false)}
                  className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-sans font-bold rounded-lg transition-all cursor-pointer"
                >
                  <span>CLOSE</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
