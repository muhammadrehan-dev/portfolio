export type SkillGroup = "dev" | "infra" | "security";

export interface SkillNode {
  id: string;
  name: string;
  category: string;
  group: SkillGroup;
  summary: string;
  related: string[];
}

export const skillNodes: SkillNode[] = [
  // Languages & Frameworks (dev)
  { id: "php", name: "PHP", category: "Language", group: "dev", summary: "Backend engineering for Laravel ERPs, SaaS portals, and custom WordPress plugins.", related: ["laravel", "mysql", "wordpress", "rbac"] },
  { id: "javascript", name: "JavaScript", category: "Language", group: "dev", summary: "Full-stack web interactivity, async APIs, and modern React/Next.js frontends.", related: ["react", "nextjs", "rest-apis"] },
  { id: "python", name: "Python", category: "Language", group: "dev", summary: "Security automation, scripting, log parsing, and reconnaissance tooling.", related: ["linux", "ids", "osint", "kali-linux"] },
  { id: "c", name: "C", category: "Language", group: "dev", summary: "Low-level systems programming, memory fundamentals, and embedded curiosity.", related: ["cpp", "linux", "cryptography"] },
  { id: "cpp", name: "C++", category: "Language", group: "dev", summary: "Data structures, algorithms, and performance-critical university builds.", related: ["c", "ids"] },
  { id: "csharp", name: "C#", category: "Language", group: "dev", summary: "Desktop POS suites and LANvoy encrypted local networking utilities.", related: ["dotnet", "wpf", "sql"] },
  { id: "java", name: "Java", category: "Language", group: "dev", summary: "Object-oriented software architecture and Android fundamentals.", related: ["kotlin", "sql"] },
  { id: "kotlin", name: "Kotlin", category: "Language", group: "dev", summary: "Modern Android development including encrypted messaging clients.", related: ["java", "flutter", "cryptography"] },
  { id: "dart", name: "Dart", category: "Language", group: "dev", summary: "Cross-platform mobile UI logic and state management for Flutter apps.", related: ["flutter", "supabase", "firebase"] },
  { id: "sql", name: "SQL", category: "Language", group: "dev", summary: "Relational schema design, indexing, and query optimization for ERPs.", related: ["mysql", "postgresql", "sqlite", "csharp"] },
  { id: "laravel", name: "Laravel", category: "Framework", group: "dev", summary: "Core backend powering HighSpice ERP and Ghaziani Express SaaS.", related: ["php", "mysql", "react", "rbac", "rest-apis"] },
  { id: "nextjs", name: "Next.js", category: "Framework", group: "dev", summary: "Full-stack React framework powering portfolios, DuetHub, and courier portals.", related: ["react", "javascript", "rest-apis"] },
  { id: "react", name: "React", category: "Framework", group: "dev", summary: "Component-driven interfaces for ERP dashboards and web platforms.", related: ["nextjs", "javascript", "laravel"] },
  { id: "flutter", name: "Flutter", category: "Framework", group: "dev", summary: "Cross-platform Android/iOS client apps for agencies and e-commerce.", related: ["dart", "supabase", "woocommerce", "kotlin"] },
  { id: "dotnet", name: ".NET", category: "Framework", group: "dev", summary: "Desktop POS software and LANvoy LAN-speed file sharing & chat.", related: ["csharp", "wpf", "cryptography"] },
  { id: "wpf", name: "WPF", category: "Framework", group: "dev", summary: "Windows Presentation Foundation UIs for point-of-sale operations.", related: ["csharp", "dotnet"] },
  { id: "wordpress", name: "WordPress", category: "Platform", group: "dev", summary: "Custom themes, ACF Pro, Elementor Pro, maintenance, and malware recovery.", related: ["php", "woocommerce", "wpscan"] },
  { id: "woocommerce", name: "WooCommerce", category: "Platform", group: "dev", summary: "Production e-commerce storefronts and mobile app backends.", related: ["wordpress", "flutter", "php"] },

  // Databases & DevOps / Architecture (infra)
  { id: "mysql", name: "MySQL", category: "Database", group: "infra", summary: "Primary relational database for Laravel ERPs and WordPress builds.", related: ["sql", "laravel", "php"] },
  { id: "postgresql", name: "PostgreSQL", category: "Database", group: "infra", summary: "Structured relational storage for scalable web backends and Supabase.", related: ["sql", "supabase", "docker"] },
  { id: "sqlite", name: "SQLite", category: "Database", group: "infra", summary: "Lightweight embedded storage for desktop utilities and edge caches.", related: ["sql", "dotnet"] },
  { id: "mongodb", name: "MongoDB", category: "Database", group: "infra", summary: "Document storage for flexible schemas and rapid prototyping.", related: ["javascript", "rest-apis"] },
  { id: "supabase", name: "Supabase", category: "Database", group: "infra", summary: "Managed Postgres, auth, and realtime APIs for Flutter and web apps.", related: ["postgresql", "flutter", "dart"] },
  { id: "firebase", name: "Firebase", category: "Database", group: "infra", summary: "Realtime database and hosting for campus hubs like Duetology.", related: ["react", "dart"] },
  { id: "docker", name: "Docker", category: "DevOps", group: "infra", summary: "Containerized application packaging, Docker Compose stacks, and parity.", related: ["linux", "cicd", "vps", "postgresql"] },
  { id: "linux", name: "Linux", category: "DevOps", group: "infra", summary: "Daily OS and production VPS environment for hardening and monitoring.", related: ["vps", "docker", "fail2ban", "ids", "kali-linux"] },
  { id: "git", name: "Git", category: "DevOps", group: "infra", summary: "Branching workflows, version control, and automated backup syncs.", related: ["cicd", "linux"] },
  { id: "cicd", name: "CI/CD", category: "DevOps", group: "infra", summary: "Pre-deployment test pipelines and automated shipping for SOCPulse & ERPs.", related: ["git", "docker", "vps", "ids"] },
  { id: "vps", name: "VPS", category: "Infrastructure", group: "infra", summary: "Self-managed Linux VPS hosting, reverse proxies, backups, and uptime.", related: ["linux", "fail2ban", "server-hardening", "docker"] },
  { id: "fail2ban", name: "Fail2ban", category: "Infrastructure", group: "infra", summary: "Automated IP banning integrated directly with SOCPulse IDS.", related: ["ids", "linux", "vps", "server-hardening"] },
  { id: "rest-apis", name: "REST APIs", category: "Architecture", group: "infra", summary: "Clean JSON contracts linking Laravel, Next.js, and Flutter clients.", related: ["laravel", "nextjs", "rbac", "javascript"] },
  { id: "rbac", name: "RBAC", category: "Architecture", group: "infra", summary: "Role-Based Access Control preventing privilege escalation and IDOR.", related: ["laravel", "idor", "rest-apis", "php"] },

  // Cybersecurity & Security Tools (security)
  { id: "vapt", name: "VAPT", category: "Cybersecurity", group: "security", summary: "End-to-end Vulnerability Assessment and Penetration Testing engagements.", related: ["pentesting", "burp-suite", "idor", "nmap"] },
  { id: "idor", name: "IDOR", category: "Cybersecurity", group: "security", summary: "Access control testing; responsibly disclosed IDOR in DUET OBE portal.", related: ["vapt", "rbac", "burp-suite", "pentesting"] },
  { id: "pentesting", name: "PenTesting", category: "Cybersecurity", group: "security", summary: "Ethical exploitation of web apps to identify and remediate root flaws.", related: ["vapt", "burp-suite", "kali-linux", "idor"] },
  { id: "osint", name: "OSINT", category: "Cybersecurity", group: "security", summary: "Open-source intelligence gathering and attack-surface reconnaissance.", related: ["subfinder", "wappalyzer", "python"] },
  { id: "ids", name: "IDS", category: "Cybersecurity", group: "security", summary: "Built SOCPulse Intrusion Detection System blocking 260,000+ attacks.", related: ["fail2ban", "linux", "server-hardening", "cicd"] },
  { id: "bug-bounty", name: "Bug Bounty", category: "Cybersecurity", group: "security", summary: "Active private bug bounty hunting and responsible vulnerability disclosure.", related: ["burp-suite", "idor", "subfinder", "vapt"] },
  { id: "server-hardening", name: "Server Hardening", category: "Cybersecurity", group: "security", summary: "SSH lockdown, firewalling, log monitoring, and compromised site recovery.", related: ["linux", "vps", "fail2ban", "ids"] },
  { id: "burp-suite", name: "Burp Suite", category: "Security Tool", group: "security", summary: "HTTP request interception, fuzzing, and manual access-control testing.", related: ["vapt", "idor", "pentesting", "bug-bounty"] },
  { id: "kali-linux", name: "Kali Linux", category: "Security Tool", group: "security", summary: "Dedicated offensive security environment for testing and labs.", related: ["pentesting", "nmap", "wpscan", "linux"] },
  { id: "nmap", name: "Nmap", category: "Security Tool", group: "security", summary: "Network port scanning, service fingerprinting, and host discovery.", related: ["kali-linux", "vapt", "subfinder"] },
  { id: "wpscan", name: "WPScan", category: "Security Tool", group: "security", summary: "WordPress vulnerability enumeration and plugin security auditing.", related: ["wordpress", "kali-linux", "wappalyzer"] },
  { id: "subfinder", name: "Subfinder", category: "Security Tool", group: "security", summary: "Passive subdomain discovery for bug bounty reconnaissance.", related: ["osint", "bug-bounty", "nmap"] },
  { id: "wappalyzer", name: "Wappalyzer", category: "Security Tool", group: "security", summary: "Fast technology stack fingerprinting during web recon.", related: ["osint", "wpscan"] },
  { id: "cryptography", name: "Cryptography", category: "Architecture", group: "security", summary: "End-to-end encryption, key exchange, and encrypted LAN broadcast design.", related: ["dotnet", "kotlin", "c"] },
];
