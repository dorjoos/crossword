"use client";

import { useMemo, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  GlobeLock,
  Lock,
  Radar,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Severity = "critical" | "high" | "medium";

interface LeakedCredential {
  id: number;
  email: string;
  domain: string;
  password: string;
  breach: string;
  date: string;
  severity: Severity;
  vector: string;
  source: string;
  notes: string;
}

interface ThreatSignal {
  title: string;
  detail: string;
  impact: string;
  icon: LucideIcon;
  accent: string;
}

const LEAKED_CREDENTIALS: LeakedCredential[] = [
  {
    id: 1,
    email: "admin@aegisdefense.io",
    domain: "aegisdefense.io",
    password: "burning-sands!904",
    breach: "Specter Exchange Credential Lot",
    date: "2025-02-14 • 02:17 UTC",
    severity: "critical",
    vector: "Privileged VPN",
    source: "Midnight Market",
    notes: "Privileged Fortinet VPN credential bundled with browser fingerprint & session cookies.",
  },
  {
    id: 2,
    email: "finance@solsticeenergy.co",
    domain: "solsticeenergy.co",
    password: "Solar!Ledger92",
    breach: "Crimson Bureau Payroll Dump",
    date: "2025-01-28 • 18:42 UTC",
    severity: "high",
    vector: "O365 Global Reader",
    source: "Crimson Forums",
    notes: "Finance shared mailbox harvested via token replay; includes refresh token + MFA seed.",
  },
  {
    id: 3,
    email: "cto@luminacapital.com",
    domain: "luminacapital.com",
    password: "ct0-quant$risk",
    breach: "DeepVault Elite Catalog",
    date: "2025-01-11 • 06:05 UTC",
    severity: "critical",
    vector: "Okta Super Admin",
    source: "DeepVault",
    notes: "Super admin credential offered with Okta API key + admin console snapshot.",
  },
  {
    id: 4,
    email: "security@northwindanalytics.ai",
    domain: "northwindanalytics.ai",
    password: "wintermute!node",
    breach: "Vanity Paste Archive",
    date: "2024-12-19 • 13:11 UTC",
    severity: "medium",
    vector: "Git service token",
    source: "GhostPaste",
    notes: "Long-lived deploy token exposed via CI logs; grants code checkout + pipeline edits.",
  },
  {
    id: 5,
    email: "ops@keplerport.global",
    domain: "keplerport.global",
    password: "DockOps#552",
    breach: "Blackbay IAB Weekly",
    date: "2024-12-02 • 21:30 UTC",
    severity: "high",
    vector: "Citrix Gateway",
    source: "Blackbay",
    notes: "Session package includes RDP beacon + mapped internal subnets for lateral movement.",
  },
  {
    id: 6,
    email: "platform@orbitsatcom.net",
    domain: "orbitsatcom.net",
    password: "satlink^fusion",
    breach: "Wraith Credential Cache",
    date: "2024-11-08 • 09:22 UTC",
    severity: "medium",
    vector: "Service Account",
    source: "WraithDrop",
    notes: "Service credential leaked in malware panel export; provides S3 read/write + IAM edit.",
  },
];

const THREAT_SIGNALS: ThreatSignal[] = [
  {
    title: "Brokered access listings",
    detail:
      "Escrow forums and IAB drops continuously profiled for privileged VPN, Citrix, and Okta access tied to your attack surface.",
    impact: "Auto-prioritized to severity with takedown-ready packets.",
    icon: ShieldCheck,
    accent:
      "from-emerald-500/20 via-emerald-500/5 to-transparent border-emerald-500/30",
  },
  {
    title: "Stealer & botnet exhaust",
    detail:
      "Credential stealer logs, clipper bots, and infostealer kits parsed for your VIPs, domains, and crown-jewel repositories.",
    impact: "Deterministic enrichment with device intel + geo telemetry.",
    icon: Activity,
    accent:
      "from-cyan-400/20 via-cyan-500/5 to-transparent border-cyan-500/30",
  },
  {
    title: "Deep & dark forum chatter",
    detail:
      "Multi-lingual monitoring across closed boards, Telegram cells, and auction houses with analyst escalation in minutes.",
    impact: "Confidence scored narratives wired into your SIEM.",
    icon: Radar,
    accent:
      "from-purple-500/20 via-purple-500/5 to-transparent border-purple-500/30",
  },
];

const severityConfig: Record<
  Severity,
  { label: string; badge: string; dot: string }
> = {
  critical: {
    label: "Critical",
    badge: "border-red-500/40 bg-red-500/10 text-red-200",
    dot: "bg-red-400",
  },
  high: {
    label: "High",
    badge: "border-orange-400/40 bg-orange-500/10 text-orange-100",
    dot: "bg-orange-300",
  },
  medium: {
    label: "Medium",
    badge: "border-amber-300/30 bg-amber-300/10 text-amber-100",
    dot: "bg-amber-200",
  },
};

const normalizeDomain = (value: string) =>
  value
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .trim();

const filterCredentials = (rawQuery: string) => {
  const normalizedInput = rawQuery.trim().toLowerCase();
  const normalizedDomain = normalizeDomain(rawQuery);

  return LEAKED_CREDENTIALS.filter((entry) => {
    const emailMatch = entry.email.toLowerCase().includes(normalizedInput);
    const domainMatch = entry.domain.toLowerCase().includes(normalizedDomain);
    const emailDomain = normalizeDomain(entry.email.split("@")[1] ?? "");
    return emailMatch || domainMatch || emailDomain === normalizedDomain;
  });
};

export default function Home() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<
    "idle" | "searching" | "error" | "empty" | "results"
  >("idle");
  const [results, setResults] = useState<LeakedCredential[]>([]);
  const [lastQuery, setLastQuery] = useState("");
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stats = useMemo(() => {
    const criticalFindings = LEAKED_CREDENTIALS.filter(
      (entry) => entry.severity === "critical",
    ).length;
    const uniqueDomains = new Set(
      LEAKED_CREDENTIALS.map((entry) => entry.domain),
    ).size;

    return {
      exposures: LEAKED_CREDENTIALS.length,
      critical: criticalFindings,
      domains: uniqueDomains,
      sources: 68,
    };
  }, []);

  const handleLookup = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!query.trim()) {
      setStatus("error");
      setResults([]);
      setLastQuery("");
      return;
    }

    setStatus("searching");

    if (searchTimer.current) {
      clearTimeout(searchTimer.current);
    }

    const request = query.trim();

    searchTimer.current = setTimeout(() => {
      const matches = filterCredentials(request);
      setResults(matches);
      setLastQuery(request);
      setStatus(matches.length ? "results" : "empty");
    }, 650);
  };

  const statusMessage = {
    idle:
      "Paste a domain or email to surface verified exposures across curated dark web collections.",
    searching: `Scanning brokered dumps, forums, and escrow listings for “${query}”...`,
    error: "Enter a valid domain or email to initiate a lookup.",
    empty: `No verified breach artifacts matched “${lastQuery}”. The signal desk remains on watch.`,
    results: `Found ${results.length} verified breach artifacts for “${lastQuery}”.`,
  }[status];

  const displayedCredentials =
    status === "idle" ? LEAKED_CREDENTIALS.slice(0, 4) : results;

  return (
    <main className="min-h-screen bg-[#030712] text-white">
      <div className="relative isolate overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.25),_transparent_45%)]" />
        <div className="mx-auto flex max-w-6xl flex-col gap-16 px-6 pb-24 pt-10 sm:px-8 lg:px-0">
          <nav className="flex flex-wrap items-center justify-between gap-6 text-sm text-white/70">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-300">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.4em] text-white/40">
                  Obsidian
                </p>
                <p className="text-lg font-semibold text-white">
                  Signal Monitor
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <span className="hidden text-white/60 md:inline">Platform</span>
              <span className="hidden text-white/60 md:inline">
                Intelligence Desk
              </span>
              <span className="hidden text-white/60 md:inline">Pricing</span>
              <Button className="bg-white/10 text-white hover:bg-white/20">
                Request a briefing
              </Button>
            </div>
          </nav>

          <section className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-10">
              <Badge className="bg-emerald-500/20 text-emerald-200">
                Dark Web Monitoring & Threat Intelligence Platform
              </Badge>
              <div className="space-y-6">
                <h1 className="text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
                  Eliminate dark web surprise. Validate leaked credentials in
                  seconds.
                </h1>
                <p className="text-lg text-white/70">
                  Obsidian Signal fuses automated collection, analyst vetting,
                  and instant remediation guidance so your team can move before
                  adversaries do.
                </p>
              </div>
              <div className="flex flex-wrap gap-4">
                <Button className="bg-emerald-500 text-black hover:bg-emerald-400">
                  Launch exposure scan
                </Button>
                <Button
                  variant="outline"
                  className="border-white/30 text-white hover:bg-white/10"
                >
                  View platform map
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
              <div className="grid gap-4 text-white/80 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-white/50">Verified exposures</p>
                  <p className="text-2xl font-semibold">182,911</p>
                  <p className="text-xs text-emerald-300">
                    +2,947 added last 7 days
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-white/50">Live sources</p>
                  <p className="text-2xl font-semibold">{stats.sources}</p>
                  <p className="text-xs text-emerald-300">
                    Forums, IABs, escrow, stealer logs
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-white/50">Critical credentials</p>
                  <p className="text-2xl font-semibold">{stats.critical}</p>
                  <p className="text-xs text-emerald-300">Okta, VPN, AD</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-6 text-xs uppercase tracking-[0.3em] text-white/40">
                <span>Trusted by</span>
                <span className="text-white/60">Orbital Finance</span>
                <span className="text-white/60">Northwind Analytics</span>
                <span className="text-white/60">Solstice Energy</span>
              </div>
            </div>

            <Card className="border-white/10 bg-white/5 text-white shadow-2xl backdrop-blur-xl">
              <CardHeader className="space-y-4">
                <Badge
                  variant="outline"
                  className="border-emerald-400/30 bg-emerald-400/10 text-emerald-100"
                >
                  Live intelligence lookup
                </Badge>
                <CardTitle className="text-2xl">
                  Validate a domain or email in 60 seconds.
                </CardTitle>
                <p className="text-sm text-white/70">
                  Enrich with analyst-vetted breach packets, complete with
                  remediation guidance.
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <form className="space-y-3" onSubmit={handleLookup}>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <Input
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="acme.io or ciso@acme.io"
                      aria-label="Domain or email address"
                      aria-invalid={status === "error"}
                      className={cn(
                        "h-12 border-white/20 bg-white/5 text-white placeholder:text-white/40",
                        status === "error" &&
                          "border-red-500/60 focus-visible:ring-red-500/50",
                      )}
                    />
                    <Button
                      type="submit"
                      className="h-12 w-full gap-2 bg-emerald-500 text-black hover:bg-emerald-400 sm:w-auto"
                    >
                      <Search className="h-4 w-4" />
                      Search
                    </Button>
                  </div>
                  <p className="text-xs text-white/50">
                    We never store lookups. Results are generated from curated intelligence archives.
                  </p>
                </form>
                <div className="rounded-2xl border border-white/15 bg-black/30 p-5 text-sm">
                  <p className="flex items-center gap-2 font-medium text-white">
                    <Sparkles className="h-4 w-4 text-emerald-300" />
                    Lookup status
                  </p>
                  <p className="mt-2 text-white/70">{statusMessage}</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
                    <p className="text-xs uppercase text-white/40">Matches</p>
                    <p className="text-2xl font-semibold">
                      {status === "results" ? results.length : stats.exposures}
                    </p>
                    <p className="text-xs text-white/60">Correlated signals</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
                    <p className="text-xs uppercase text-white/40">
                      Domains watched
                    </p>
                    <p className="text-2xl font-semibold">{stats.domains}</p>
                    <p className="text-xs text-white/60">Mapped assets</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
                    <p className="text-xs uppercase text-white/40">
                      Analyst SLA
                    </p>
                    <p className="text-2xl font-semibold">12 min</p>
                    <p className="text-xs text-white/60">Escalation speed</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="space-y-8 rounded-3xl border border-white/10 bg-white/5 p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-emerald-300">
                  Intelligence runway
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-white">
                  From infiltration to takedown with zero noise.
                </h2>
              </div>
              <Button
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10"
              >
                Explore capabilities
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {THREAT_SIGNALS.map((signal) => (
                <div
                  key={signal.title}
                  className={cn(
                    "rounded-3xl border bg-black/40 p-6",
                    "border-white/5",
                    "relative overflow-hidden",
                  )}
                >
                  <div
                    className={cn(
                      "pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br opacity-70",
                      signal.accent,
                    )}
                  />
                  <signal.icon className="h-10 w-10 text-emerald-200" />
                  <p className="mt-4 text-lg font-semibold text-white">
                    {signal.title}
                  </p>
                  <p className="mt-2 text-sm text-white/70">{signal.detail}</p>
                  <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/80">
                    <p className="text-white/50">Impact</p>
                    <p className="mt-1 font-medium">{signal.impact}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-6 rounded-3xl border border-white/10 bg-black/40 p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-emerald-300">
                  Live exposure desk
                </p>
                <h2 className="mt-3 text-3xl font-semibold text-white">
                  {status === "idle"
                    ? "Verified credential artifacts surfaced today."
                    : `Results for “${lastQuery || query}”.`}
                </h2>
              </div>
              <Badge
                variant="outline"
                className="border-white/30 bg-white/5 text-white"
              >
                Monitored sources • {stats.sources}
              </Badge>
            </div>
            <div className="grid gap-4">
              {displayedCredentials.length ? (
                displayedCredentials.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-3xl border border-white/10 bg-white/5 p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-sm text-white/60">
                          {entry.breach}
                        </p>
                        <p className="text-xl font-semibold text-white">
                          {entry.email}
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className={cn(
                          "flex items-center gap-2 border text-sm",
                          severityConfig[entry.severity].badge,
                        )}
                      >
                        <span
                          className={cn(
                            "h-2 w-2 rounded-full",
                            severityConfig[entry.severity].dot,
                          )}
                        />
                        {severityConfig[entry.severity].label}
                      </Badge>
                    </div>
                    <div className="mt-4 grid gap-4 text-sm text-white/70 md:grid-cols-4">
                      <div>
                        <p className="text-xs uppercase text-white/40">Domain</p>
                        <p className="font-medium text-white">{entry.domain}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase text-white/40">
                          Password / Secret
                        </p>
                        <p className="font-mono text-white">{entry.password}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase text-white/40">Vector</p>
                        <p className="font-medium text-white">{entry.vector}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase text-white/40">Source</p>
                        <p className="font-medium text-white">{entry.source}</p>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-white/60">
                      <span className="flex items-center gap-2">
                        <Lock className="h-4 w-4 text-white/40" />
                        {entry.notes}
                      </span>
                      <span className="flex items-center gap-2">
                        <GlobeLock className="h-4 w-4 text-white/40" />
                        {entry.date}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-3xl border border-white/10 bg-white/5 p-10 text-center">
                  <AlertTriangle className="mx-auto h-10 w-10 text-amber-300" />
                  <p className="mt-4 text-lg font-semibold text-white">
                    No verified results found.
                  </p>
                  <p className="mt-2 text-sm text-white/70">
                    We will continue to monitor every underground source tied to
                    your footprint and alert your team instantly.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
