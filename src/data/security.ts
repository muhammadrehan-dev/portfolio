export interface SecurityMilestone {
  id: string;
  ringLabel: string;
  title: string;
  badge: string;
  summary: string;
  details: string[];
  tools: string[];
}

export const securityMilestones: SecurityMilestone[] = [
  {
    id: "socpulse-ids",
    ringLabel: "SOCPulse IDS",
    title: "SOCPulse Intrusion Detection",
    badge: "260,000+ Events Blocked",
    summary:
      "Custom-built Intrusion Detection System evolved from a university DSA project into a lightweight production defense layer for Linux VPS infrastructure.",
    details: [
      "Stopped 260,000+ security events and attacks during beta testing and live deployment",
      "Real-time log monitoring, attack detection, and automated Fail2ban banning",
      "CI/CD pre-deployment testing with 30-day automated backups to private GitHub",
    ],
    tools: ["IDS", "Fail2ban", "Linux VPS", "CI/CD", "Log Analysis"],
  },
  {
    id: "duet-idor",
    ringLabel: "DUET OBE IDOR",
    title: "Responsible IDOR Disclosure",
    badge: "University Portal",
    summary:
      "Discovered and responsibly disclosed an Insecure Direct Object Reference (IDOR) vulnerability in DUET's Quality OBE portal.",
    details: [
      "Identified broken object-level access controls affecting sensitive portal records",
      "Reported reproduction steps responsibly to the vendor and university authorities",
      "Advocates ethical security research and coordinated vulnerability remediation",
    ],
    tools: ["IDOR", "Broken Access Control", "Burp Suite", "Responsible Disclosure"],
  },
  {
    id: "bug-bounty-recovery",
    ringLabel: "Bug Bounty & Recovery",
    title: "Bug Bounty & Incident Recovery",
    badge: "2 Sites Recovered",
    summary:
      "Active in private bug bounty programs and hands-on incident response, recovering compromised web servers from active infections.",
    details: [
      "Recovered 2 compromised websites by tracing entry vectors and purging malicious payloads",
      "Conducted web application security testing across private bug bounty scopes",
      "Hardened CMS, permissions, and server configs to prevent re-compromise",
    ],
    tools: ["Burp Suite", "Kali Linux", "WPScan", "Subfinder", "OSINT"],
  },
  {
    id: "hardening-crypto",
    ringLabel: "Hardening & Crypto",
    title: "System Hardening & Cryptography",
    badge: "E2EE & Zero-Trust",
    summary:
      "Securing systems from the network layer up to application cryptography—from Linux VPS lockdown to encrypted messaging architectures.",
    details: [
      "Designed end-to-end encrypted messaging & key exchange for DuetClock and LANvoy",
      "Applied strict RBAC, authentication hardening, and firewall policies on production servers",
      "Explores DevSecOps, Kubernetes security, and AI-assisted defensive monitoring",
    ],
    tools: ["Cryptography", "E2EE", "Server Hardening", "RBAC", "Nmap"],
  },
];
