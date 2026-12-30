import {
  Activity, Antenna, BellRing, Bot, Boxes, ChartColumn, Cloud, Database, DatabaseZap, Fingerprint, FlaskConical, Footprints, GitBranch,
  Globe, Handshake, IdCard, KeyRound, LockKeyhole, MessageSquareText, Network, Nfc, Radar, RadioTower, Router, ScanEye,
  ScanSearch, ScrollText, Search, ShieldAlert, ShieldCheck, Terminal, Thermometer, UserCheck, Waypoints, Webhook, Workflow,
  Wrench, type LucideIcon,
} from "lucide-react";

/** Each tool or skill maps to a brand mark in public/tech.svg (a string) or a line icon. */
const ICONS: Record<string, string | LucideIcon> = {
  // Splunk and MySQL only have wordmarks, which are unreadable at this size.
  // Security
  "Burp Suite": "burpsuite", Nmap: Radar, Wireshark: "wireshark", Wazuh: ShieldAlert, Splunk: ChartColumn, Velociraptor: Footprints,
  SQLmap: DatabaseZap, Metasploit: "metasploit", OWASP: "owasp", "API Security": Webhook, "Web Security": Globe,
  VAPT: ShieldCheck, "SOC / SIEM": Activity, "Web & API Security": Globe, OSINT: Search, "Responsible Disclosure": Handshake,
  Recon: ScanEye, "Secret Scanning": KeyRound, PII: Fingerprint, Auth: LockKeyhole, RBAC: UserCheck, "Auth & RBAC": LockKeyhole,
  Scapy: ScanSearch,
  // Software
  React: "react", "Node.js": "nodedotjs", Express: "express", "Express Gateway": "express", FastAPI: "fastapi", Java: "openjdk",
  "Spring Boot": "springboot", PHP: "php", "PHP / MySQL": "php", MySQL: Database, PostgreSQL: "postgresql", MongoDB: "mongodb",
  RabbitMQ: "rabbitmq", JavaScript: "javascript", "HTML/CSS": "html5", Kotlin: "kotlin", Android: "android", Microservices: Boxes,
  CLI: Terminal, "Git Hooks": GitBranch, Dashboards: ChartColumn, "Open Source": GitBranch,
  // AI
  Python: "python", PyTorch: "pytorch", TensorFlow: "tensorflow", YOLO: "yolo", ONNX: "onnx", OpenCV: "opencv",
  LLMs: MessageSquareText, "AI Agents": Bot, "AI Dataset": DatabaseZap,
  // Cloud and DevOps
  AWS: Cloud, Terraform: "terraform", Nginx: "nginx", "API Gateways": Waypoints, Vercel: "vercel", Docker: "docker",
  Kubernetes: "kubernetes", "GitHub Actions": "githubactions", Git: "git", Linux: "linux",
  // Hardware
  ESP32: "espressif", ESP8266: "espressif", "ESP32 / ESP8266": "espressif", "Raspberry Pi": "raspberrypi", "Raspberry Pi 4": "raspberrypi",
  Arduino: "arduino", "Arduino Mega": "arduino", NRF24L01: Antenna, "NRF24L01 / RFID": Nfc, Sensors: Thermometer,
  "IoT Systems": Router, RFID: IdCard, "Wireless Telemetry": RadioTower, "Telegram Alerts": BellRing, Networking: Network,
  // Automation
  "Python Tooling": Wrench, "Telegram Bots": "telegram", "Telegram API": "telegram", "Lab Automation": FlaskConical,
  "Data Workflows": Workflow, Scripting: ScrollText, Automation: Workflow,
};

export const BrandMark = ({ id }: { id: string }) => (
  <svg className="tech-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden><use href={`/tech.svg#${id}`} /></svg>
);

const Glyph = ({ name }: { name: string }) => {
  const Icon = ICONS[name];
  if (!Icon) return null;
  return typeof Icon === "string" ? <BrandMark id={Icon} /> : <Icon className="tech-icon" strokeWidth={1.75} aria-hidden />;
};

/**
 * A list of tools as icons. `named` prints each name under its icon; otherwise the
 * name shows on hover and stays readable to screen readers and search engines.
 * Anything without an icon falls back to its name. With `onPick`, tools for which
 * `isLinked` is true become buttons.
 */
type Props = {
  items: string[];
  named?: boolean;
  isLinked?: (name: string) => boolean;
  open?: string | null;
  panelId?: string;
  onPick?: (name: string) => void;
};

const TechList = ({ items, named = false, isLinked, open, panelId, onPick }: Props) => (
  <ul className={named ? "tech is-named" : "tech"}>
    {items.map((name) => (
      <li key={name} className={ICONS[name] ? undefined : "is-text"}>
        {onPick && isLinked?.(name) ? (
          <button type="button" aria-expanded={open === name} aria-controls={open === name ? panelId : undefined} onClick={() => onPick(name)}>
            <Glyph name={name} />
            <span className="tech-name">{name}</span>
          </button>
        ) : (
          <>
            <Glyph name={name} />
            <span className="tech-name">{name}</span>
          </>
        )}
      </li>
    ))}
  </ul>
);

export default TechList;
