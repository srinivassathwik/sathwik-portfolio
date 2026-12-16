/* ============================================================
   DATA — All Portfolio Content
   Edit this file to update any content on the website.
   ============================================================ */

export const personal = {
  name: "Srinivas Sathwik Maddali",
  firstName: "Sathwik",
  taglines: [
    "Software Developer",
    "AI Automation Specialist",
    "Prompt Engineer",
    "Vibe Coder",
    "Systems Architect",
  ],
  bio: `I build intelligent systems quietly. An independent developer from Hyderabad
  who sits at the intersection of AI automation, creative engineering, and disciplined craft.
  I don't chase trends — I solve problems that actually matter, using tools that actually work.`,
  location: "Hyderabad, Telangana, India",
  email: "srinivassathwikmaddali@gmail.com",
  phone: "+91 6301880277",
  linkedin: "https://linkedin.com/in/srinivas-sathwik-maddali-3b9a32268",
  github: "https://github.com/srinivassathwik", // update with real link
  resumeFullTime: "/Sathwik_Resume_FullTime.pdf",
  resumeFreelance: "/Sathwik_Resume_Freelance.pdf",
};

export const about = {
  headline: "An Intelligent Lone Builder",
  paragraphs: [
    `I'm a Software Developer and AI Automation Specialist with 1+ year of
    professional experience. My work lives at the intersection of Python automation,
    LLM engineering, and web intelligence — I build systems that think, scrape,
    analyze, and adapt.`,
    `What sets me apart isn't just technical skill — it's how I approach work.
    I prefer depth over breadth. I'd rather master one hard problem completely
    than skim ten easy ones. My process is deliberate, my outputs are clean,
    and my word is my contract.`,
    `I work with AI like a craftsman works with tools — not relying on it blindly,
    but wielding it intentionally. I call this "vibe coding": where intuition,
    engineering instinct, and AI assistance converge to produce something
    genuinely original.`,
  ],
  traits: [
    { icon: "⚡", label: "Independent Thinker" },
    { icon: "🎯", label: "Challenge Oriented" },
    { icon: "🔬", label: "Systems Minded" },
    { icon: "🤝", label: "Client Respected" },
    { icon: "🌱", label: "Constant Learner" },
    { icon: "🎨", label: "Creative Engineer" },
  ],
};

export const philosophies = [
  {
    quote: "Respect over money.",
    detail: "I choose who I work with carefully. A relationship built on mutual respect outlasts any project fee.",
    icon: "◈",
  },
  {
    quote: "Build quietly.",
    detail: "The loudest builders rarely ship the best systems. Excellence doesn't need an announcement.",
    icon: "◇",
  },
  {
    quote: "Think beyond templates.",
    detail: "Copy-paste solutions create copy-paste value. Every problem deserves its own architecture.",
    icon: "◆",
  },
  {
    quote: "Systems over hype.",
    detail: "Trends fade. Well-designed systems compound. I invest in foundations, not fashions.",
    icon: "◉",
  },
  {
    quote: "Challenge creates growth.",
    detail: "I deliberately seek the hard problems. Comfort zones are where potential goes to die.",
    icon: "◌",
  },
  {
    quote: "Creativity with logic.",
    detail: "The best solutions are both elegant and ruthlessly practical. Art and engineering, unified.",
    icon: "◎",
  },
];

export const story = [
  {
    year: "2020",
    title: "The Spark",
    description: "Discovered programming during college. Not just as a skill — as a way to think. That first script that actually ran felt like unlocking a superpower.",
  },
  {
    year: "2022",
    title: "Going Deeper",
    description: "Started exploring Python beyond basics. Web scraping, automation, data flows. Realized I was drawn to systems that collected, cleaned, and surfaced information intelligently.",
  },
  {
    year: "2023",
    title: "The AI Pivot",
    description: "The LLM revolution hit differently for me. I didn't just use these tools — I studied how to engineer prompts that made them think precisely. RAG, ReAct, chain-of-thought: I went deep.",
  },
  {
    year: "2024",
    title: "Real-World Systems",
    description: "Deployed crop disease detection, fake image analysis, multi-agent chatbot systems. Each project taught me something about what it really means to build production-grade AI applications.",
  },
  {
    year: "2025",
    title: "Professional Chapter",
    description: "Joined Aorzon Technologies as a Software Developer. Simultaneously contracted with the Bihar State Government — two massive projects that challenged every skill I'd built. The vibe coder identity solidified.",
  },
  {
    year: "Now",
    title: "The Lone Builder",
    description: "Operating at the intersection of AI automation, intelligent scraping, and LLM engineering. Available for the right problems, with the right people.",
  },
];

export const skills = [
  { name: "Python",            category: "Language",   level: 95 },
  { name: "Flask",             category: "Framework",  level: 85 },
  { name: "SQL",               category: "Database",   level: 80 },
  { name: "HTML & CSS",        category: "Web",        level: 85 },
  { name: "JavaScript",        category: "Language",   level: 70 },
  { name: "Playwright",        category: "Automation", level: 92 },
  { name: "Selenium",          category: "Automation", level: 80 },
  { name: "Prompt Engineering",category: "AI",         level: 95 },
  { name: "RAG",               category: "AI",         level: 90 },
  { name: "ReAct",             category: "AI",         level: 88 },
  { name: "Multi-Agent Systems",category: "AI",        level: 87 },
  { name: "LLM Workflows",     category: "AI",         level: 90 },
  { name: "Tidio / Landbot",   category: "Platform",   level: 88 },
  { name: "Data Engineering",  category: "Data",       level: 85 },
  { name: "Git",               category: "Tool",       level: 80 },
  { name: "Vibe Coding",       category: "Mindset",    level: 98 },
  // ── Generative AI ──────────────────────────────────────────
  { name: "Generative AI",     category: "GenAI",      level: 90 },
  { name: "AI Pair Programming (Copilot, Claude)", category: "GenAI", level: 92 },
  { name: "Local LLMs (Ollama)", category: "GenAI",    level: 78 },
  // ── Tools used to build this portfolio ─────────────────────
  { name: "React",             category: "Web",        level: 80 },
  { name: "Vite",              category: "Tool",       level: 80 },
  { name: "Tailwind CSS",      category: "Web",        level: 78 },
  { name: "Framer Motion",     category: "Web",        level: 75 },
  { name: "Supabase",          category: "Database",   level: 82 },
  { name: "PostgreSQL",        category: "Database",   level: 72 },
  { name: "Edge Functions (Deno)", category: "Cloud",  level: 70 },
  { name: "Render (Deploy)",   category: "Cloud",      level: 78 },
  { name: "Vitest & Testing Library", category: "Testing", level: 72 },
  { name: "REST APIs",         category: "Web",        level: 85 },
  { name: "SEO & GEO",         category: "Web",        level: 75 },
];

export const experience = [
  {
    role: "Software Developer",
    company: "Aorzon Technologies",
    period: "2025 – Present",
    location: "Hyderabad, India",
    type: "Full-Time",
    achievements: [
      "Designed and deployed AI-powered automation solutions using advanced prompt engineering — RAG, ReAct, and multi-agent frameworks.",
      "Applied AI-assisted (vibe coding) development practices to accelerate feature delivery and rapidly prototype novel solutions.",
      "Built and integrated LLM-based workflows into internal processes, improving operational efficiency across multiple teams.",
      "Contributed to agile sprints — sprint planning, code reviews, and iterative delivery at a fast-moving startup pace.",
    ],
    techStack: ["Python", "LLM", "RAG", "ReAct", "Multi-Agent", "Agile"],
  },
];

export const certifications = [
  { name: "Prompt Engineering Internship", issuer: "Future Interns",  year: "Jul 2025" },
  { name: "SQL (Intermediate)",            issuer: "HackerRank",      year: "Mar 2025" },
  { name: "Python",                        issuer: "HackerRank",      year: "Jan 2025" },
  { name: "Introduction to Soft Computing",issuer: "NPTEL",           year: "2023" },
];

export const projects = [
  {
    id: 1,
    title: "Bihar Welfare Schemes Scraper",
    subtitle: "Government Data Aggregation",
    client: "Bihar State Government",
    year: "2025",
    category: "Data Engineering",
    description: "Contracted by the Bihar State Government to consolidate all citizen-facing welfare schemes from multiple dynamic government portals into a single unified application.",
    challenge: "Government portals use heavy JavaScript rendering, inconsistent structure, and fragile DOM layouts — standard scrapers fail silently.",
    solution: "Built a Playwright-based pipeline with adaptive selectors, retry logic, and structured output pipelines that delivered clean, integration-ready datasets.",
    techStack: ["Python", "Playwright", "Data Engineering", "JSON"],
    impact: "Complete dataset delivered — directly integrated into the Bihar citizen app, reaching millions of users.",
    featured: true,
    color: "#38BDF8",
  },
  {
    id: 2,
    title: "Bihar MLA Social Media Analyzer",
    subtitle: "Sentiment Intelligence Platform",
    client: "Bihar State Government",
    year: "2025",
    category: "AI / NLP",
    description: "Built a real-time social media analytics tool to monitor official posts of Bihar MLAs, tracking engagement and public sentiment at scale.",
    challenge: "Processing high-volume social data with accurate sentiment classification across diverse linguistic patterns.",
    solution: "Engineered a sentiment classification pipeline combining NLP models with custom heuristics, delivering structured sentiment reports to government stakeholders.",
    techStack: ["Python", "NLP", "Sentiment Analysis", "Data Analysis"],
    impact: "Delivered structured reports enabling government assessment of public response to elected representatives.",
    featured: true,
    color: "#D4AF37",
  },
  {
    id: 3,
    title: "Multi-Agent AI Chatbot Systems",
    subtitle: "Intelligent Conversation Architectures",
    client: "Personal Project",
    year: "2024",
    category: "AI Engineering",
    description: "Designed and deployed distinct AI chatbot personalities — mental health companion, academic tutor, travel advisor — each with engineered personas and conversation flows.",
    challenge: "Making AI feel genuinely human and contextually aware across wildly different domains and emotional registers.",
    solution: "Applied few-shot learning, role-playing, self-consistency, and multi-agent chaining. Deployed via Tidio, Landbot, and Chatbot.com with custom flows.",
    techStack: ["Prompt Engineering", "Multi-Agent", "Tidio", "Landbot", "Chatbot.com"],
    impact: "Three production bots deployed with distinct personalities and measurably higher user engagement.",
    featured: false,
    color: "#818CF8",
  },
  {
    id: 4,
    title: "Crop Disease Detection System",
    subtitle: "AI-Powered Agricultural Intelligence",
    client: "Personal Project",
    year: "2024",
    category: "Full-Stack AI",
    description: "A multilingual Flask web application enabling farmers to upload plant images for real-time AI-powered disease diagnosis and seasonal crop recommendations.",
    challenge: "Building a reliable AI application that works in rural connectivity conditions with multilingual support.",
    solution: "Flask backend with AI image analysis, multilingual UI, and seasonal recommendation engine — optimized for mobile and low-bandwidth.",
    techStack: ["Python", "Flask", "SQL", "HTML", "CSS", "AI Integration"],
    impact: "Farmers receive instant, multilingual AI diagnosis and recommendations — democratizing agricultural expertise.",
    featured: false,
    color: "#4ADE80",
  },
  {
    id: 5,
    title: "Fake Image Detection System",
    subtitle: "Digital Integrity at Scale",
    client: "Personal Project",
    year: "2024",
    category: "Computer Vision",
    description: "A Python-based pipeline to detect manipulated or AI-generated images on social media, achieving high detection accuracy through intelligent preprocessing.",
    challenge: "AI-generated content has become increasingly indistinguishable from real photography — detection requires nuanced feature analysis.",
    solution: "Built a multi-stage analysis pipeline with dataset preprocessing and model optimization for high-accuracy detection.",
    techStack: ["Python", "Image Analysis", "Data Processing", "ML"],
    impact: "High-accuracy detection pipeline capable of flagging synthetic or manipulated social media imagery.",
    featured: false,
    color: "#F472B6",
  },
  {
    id: 6,
    title: "RealReview",
    subtitle: "Authentic Review Intelligence",
    client: "Concept Project",
    year: "2024",
    category: "AI / Data",
    description: "An intelligent system designed to surface authentic product reviews from noise — filtering bots, incentivized reviews, and low-quality feedback.",
    challenge: "Online reviews are increasingly polluted by paid reviews, bot activity, and coordinated manipulation.",
    solution: "Combining NLP, behavioral pattern analysis, and sentiment authenticity scoring to surface genuinely useful user opinions.",
    techStack: ["Python", "NLP", "Data Analysis", "Flask"],
    impact: "Prototype that restores trust in user-generated review systems.",
    featured: false,
    color: "#FB923C",
  },
];

export const freelanceServices = [
  {
    title: "AI Automation Systems",
    description: "End-to-end automation using LLMs, RAG, ReAct, and multi-agent frameworks. From intelligent document processing to workflow orchestration.",
    icon: "⚡",
    items: ["LLM Workflow Design", "RAG Systems", "Multi-Agent Pipelines", "Process Automation"],
  },
  {
    title: "Web Scraping & Data Engineering",
    description: "Production-grade scraping of dynamic, JavaScript-rendered, and auth-gated web portals. Clean data, structured output, direct integration.",
    icon: "🕸",
    items: ["Playwright Automation", "Data Pipelines", "Structured Output", "Portal Integration"],
  },
  {
    title: "Prompt Engineering",
    description: "Transform raw LLM capability into precision tools. Few-shot, chain-of-thought, self-consistency, RLHF — engineered for your specific problem.",
    icon: "🧠",
    items: ["Few-Shot Design", "Chain-of-Thought", "System Prompt Architecture", "Model Evaluation"],
  },
  {
    title: "AI Chatbot Development",
    description: "Custom chatbot personalities and conversation systems. Deployed on Tidio, Landbot, Chatbot.com, or custom stacks.",
    icon: "💬",
    items: ["Persona Engineering", "Flow Design", "Platform Deployment", "Analytics"],
  },
  {
    title: "Python Development",
    description: "Clean, documented, production-ready Python. Scripts, APIs, pipelines, analysis tools — built to last and easy to maintain.",
    icon: "🐍",
    items: ["Flask APIs", "Data Scripts", "Analysis Tools", "Integration"],
  },
  {
    title: "AI-Assisted Web Development",
    description: "Modern web development accelerated by AI. Functional, elegant, responsive — delivered fast without sacrificing quality.",
    icon: "🌐",
    items: ["Web Apps", "Landing Pages", "Portals", "Dashboards"],
  },
];
