export type ProjectSector =
  | "Cybersecurity"
  | "Enterprise"
  | "Desktop"
  | "Web & Mobile";

export interface ProjectItem {
  id: string;
  category: string;
  sector: ProjectSector;
  name: string;
  tagline: string;
  desc: string;
  highlights: string[];
  tags: string[];
  link: string | null;
  status: string;
}

export const projects: ProjectItem[] = [
  {
    id: "socpulse",
    category: "Cybersecurity · IDS",
    sector: "Cybersecurity",
    name: "SOCPulse",
    tagline: "Production Intrusion Detection System",
    desc: "Custom-built Intrusion Detection System that started as a university DSA project and evolved into a lightweight production defense layer for Linux VPS environments.",
    highlights: [
      "Stopped 260,000+ security events and attacks during beta testing and deployment",
      "Real-time attack detection and security event monitoring with Fail2ban integration",
      "CI/CD pipeline with pre-deployment testing and 30-day automated backups to private GitHub",
    ],
    tags: ["IDS", "Fail2ban", "Linux", "CI/CD", "Log Analysis"],
    link: null,
    status: "Production VPS",
  },
  {
    id: "duetclock",
    category: "Cryptography · Messaging",
    sector: "Cybersecurity",
    name: "DuetClock",
    tagline: "End-to-End Encrypted Student Messaging",
    desc: "Privacy-first end-to-end encrypted chat web application built for Dawood University (DUET) students, engineered around secure key exchange and message delivery.",
    highlights: [
      "End-to-end encrypted messaging architecture with planned key exchange & secure key storage",
      "Web platform live for DUET students with message delivery and queue handling",
      "Companion Android application currently underway",
    ],
    tags: ["E2EE", "Cryptography", "Key Exchange", "Web & Android"],
    link: "https://duetclock.muhammadrehan-dev.me",
    status: "Live · Android Underway",
  },
  {
    id: "lanvoy",
    category: "Desktop · .NET",
    sector: "Desktop",
    name: "LANvoy",
    tagline: "LAN-Speed File Sharing & Encrypted Chat",
    desc: "Desktop networking utility built on .NET for ultra-fast local network file transfers paired with encrypted direct messaging and network-wide broadcasts.",
    highlights: [
      "Transfers files directly across local networks at full LAN speed",
      "Built-in peer chat and encrypted broadcast messaging on the local subnet",
      "Zero external internet dependency for private local workflows",
    ],
    tags: ["C#", ".NET", "LAN Transfer", "Encrypted Chat"],
    link: null,
    status: "Desktop App",
  },
  {
    id: "ghaziani-express",
    category: "SaaS · Logistics",
    sector: "Enterprise",
    name: "Ghaziani Express",
    tagline: "Courier Broker ERP / SaaS Platform",
    desc: "Full-scale logistics and courier brokerage platform powering multiple Next.js portals on top of a unified Laravel backend and automated operations workflow.",
    highlights: [
      "Laravel backend paired with multiple specialized Next.js portals",
      "Merchant and administration dashboards with authentication & access control",
      "Business workflow automation deployed on hardened production infrastructure",
    ],
    tags: ["Laravel", "Next.js", "SaaS", "RBAC"],
    link: "https://ghazianiexpress.com",
    status: "Live SaaS",
  },
  {
    id: "highspice-erp",
    category: "Enterprise · ERP",
    sector: "Enterprise",
    name: "HighSpice & ERP",
    tagline: "E-Commerce Store & Custom Business ERP",
    desc: "Production storefront and full Enterprise Resource Planning suite developed with Laravel and React to manage operations end to end.",
    highlights: [
      "Sales, purchasing, manufacturing, inventory, and commission management",
      "Authentication and granular Role-Based Access Control (RBAC)",
      "Linux VPS production deployment with CI/CD, monitoring, and server hardening",
    ],
    tags: ["Laravel", "React", "MySQL", "RBAC", "Linux VPS"],
    link: "https://highspicepk.com",
    status: "Live + Internal ERP",
  },
  {
    id: "zamzam-spice-erp",
    category: "Enterprise · ERP",
    sector: "Enterprise",
    name: "Zam Zam Spice ERP",
    tagline: "Spice Manufacturing & Operations ERP",
    desc: "Custom Enterprise Resource Planning system engineered for spice production, stock tracking, purchasing, and operational accounting.",
    highlights: [
      "Streamlined inventory, manufacturing batches, and vendor operations",
      "Role-based permissions and business audit trails",
      "Built for reliable day-to-day enterprise throughput",
    ],
    tags: ["ERP", "Inventory", "Operations", "SQL"],
    link: null,
    status: "Private Enterprise",
  },
  {
    id: "duethub",
    category: "Education · Community",
    sector: "Web & Mobile",
    name: "DuetHub",
    tagline: "DUET Academic Resource Hub",
    desc: "Educational resource-sharing platform helping Dawood University students organize, access, and share study materials and exam preparation files.",
    highlights: [
      "Centralized academic repository for DUET Cyber students",
      "Fast, responsive Next.js & Tailwind UI built for quick exam prep",
    ],
    tags: ["Next.js", "React", "Tailwind CSS"],
    link: "https://duet-hub.vercel.app",
    status: "Live Web App",
  },
  {
    id: "dotnet-pos",
    category: "Desktop · POS",
    sector: "Desktop",
    name: ".NET POS Systems",
    tagline: "WPF Retail Point-of-Sale Applications",
    desc: "Windows desktop Point-of-Sale applications built with C#, .NET, and WPF to handle invoicing, inventory checkout, and retail business workflows.",
    highlights: [
      "Responsive WPF desktop UI tailored for fast counter checkout",
      "Structured C# / .NET architecture for reliable offline-capable operations",
    ],
    tags: ["C#", ".NET", "WPF", "SQL"],
    link: null,
    status: "Desktop Suite",
  },
  {
    id: "wapda-billing",
    category: "Automation · Billing",
    sector: "Desktop",
    name: "WAPDA Bill Manager",
    tagline: "Automated Billing & WhatsApp Reminders",
    desc: "Local utility bill management and automated notification platform featuring bilingual reminders and structured monthly financial audits.",
    highlights: [
      "JSON-based local data management with monthly audit functionality",
      "Automated English and Urdu WhatsApp payment reminders",
      "Complete audit logging for every billing cycle and notification",
    ],
    tags: ["WhatsApp API", "JSON", "Audit Logs", "Automation"],
    link: null,
    status: "Production Utility",
  },
  {
    id: "sunlink",
    category: "Corporate · Energy",
    sector: "Web & Mobile",
    name: "Sunlink Corporation",
    tagline: "Solar Energy Corporate Platform",
    desc: "Corporate digital presence for Sunlink Powers, showcasing commercial and residential solar energy solutions.",
    highlights: [
      "Clean, responsive corporate showcase optimized for lead generation",
      "Deployed on custom domain with fast page loads",
    ],
    tags: ["Web", "Responsive", "Corporate"],
    link: "https://sunlinkpowers.com",
    status: "Live Website",
  },
  {
    id: "duetology",
    category: "Social · University",
    sector: "Web & Mobile",
    name: "Duetology",
    tagline: "Campus Community & Review Hub",
    desc: "Interactive university community web platform for anonymous campus reviews and student discussions.",
    highlights: [
      "Real-time submissions and community moderation powered by Firebase",
      "Built with React for snappy mobile and desktop browsing",
    ],
    tags: ["React", "Firebase"],
    link: "https://duetology.vercel.app",
    status: "Live Web App",
  },
  {
    id: "7experts-pk",
    category: "Agency · Corporate",
    sector: "Web & Mobile",
    name: "7 Experts PK",
    tagline: "Digital Services Agency Platform",
    desc: "Primary agency website and service showcase for 7 Experts PK, connecting clients with web, mobile, and digital engineering solutions.",
    highlights: [
      "Agency service catalog and brand presentation",
      "Paired with custom client delivery workflows",
    ],
    tags: ["Web Design", "Agency", "WordPress"],
    link: "https://7expertspk.com",
    status: "Live Website",
  },
  {
    id: "flutter-apps",
    category: "Mobile · Flutter",
    sector: "Web & Mobile",
    name: "Flutter Mobile Apps",
    tagline: "Cross-Platform Client & Commerce Apps",
    desc: "Cross-platform mobile applications built with Flutter and Dart, including the 7 Experts customer app and e-commerce mobile integrations.",
    highlights: [
      "Built multiple cross-platform Flutter apps backed by Supabase and WooCommerce",
      "REST API integration, authentication, and mobile-first UI flows",
    ],
    tags: ["Flutter", "Dart", "Supabase", "WooCommerce"],
    link: null,
    status: "Mobile Apps",
  },
  {
    id: "peaceful-dental",
    category: "B2B · Medical",
    sector: "Web & Mobile",
    name: "Peaceful Dental",
    tagline: "International B2B Dental Equipment",
    desc: "International B2B showcase and product inquiry site for dental instruments and medical supplies.",
    highlights: [
      "Structured B2B product catalog built with React",
      "Responsive layout tailored for international buyers",
    ],
    tags: ["React", "B2B", "Responsive"],
    link: "https://peaceful-dental.vercel.app",
    status: "Live Website",
  },
  {
    id: "trustus-pk",
    category: "Satire · Cybersecurity",
    sector: "Cybersecurity",
    name: "TrustUs PK",
    tagline: "Satirical Cybersecurity Firm Showcase",
    desc: "Tongue-in-cheek cybersecurity firm parody site poking fun at buzzword-heavy security marketing.",
    highlights: [
      "Hand-crafted vanilla HTML, CSS, and JavaScript build",
      "Satirical copywriting and security-themed visual polish",
    ],
    tags: ["HTML/CSS", "JavaScript", "Satire"],
    link: "https://trustuspk.vercel.app",
    status: "Live Showcase",
  },
];
