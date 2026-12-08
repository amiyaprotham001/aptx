import {
  ArrowUpRight,
  AudioLines,
  Blocks,
  Check,
  CircleHelp,
  Code2,
  Command,
  Database,
  Image as ImageIcon,
  KeyRound,
  Layers3,
  LockKeyhole,
  MessageSquareText,
  Network,
  ShieldCheck,
  Sparkles,
  Unplug,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getSupabaseConfigurationStatus } from "@/lib/supabase/config";
import { RecentActivity } from "@/components/recent-activity";

const capabilities = [
  { icon: MessageSquareText, label: "Chat", status: "OpenAI connection required" },
  { icon: ImageIcon, label: "Images", status: "Planned" },
  { icon: AudioLines, label: "Audio", status: "Planned" },
  { icon: Code2, label: "Developer API", status: "Planned" },
];

export default function Home() {
  return (
    <Suspense fallback={<HomeFallback />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  await connection();
  const databaseConfigured = getSupabaseConfigurationStatus() === "ready";

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <aside className="sidebar" aria-label="Main navigation">
        <Link className="brand" href="/" aria-label="OneAPI Hub home">
          <span className="brand-mark">
            <Layers3 size={19} strokeWidth={2.2} />
          </span>
          <span className="brand-name">
            oneapi<span>hub</span>
          </span>
        </Link>

        <div className="workspace-switcher">
          <span className="workspace-avatar">O</span>
          <span className="workspace-copy">
            <strong>OneAPI Hub</strong>
            <small>Local preview</small>
          </span>
          <span className="workspace-chevron" aria-hidden="true">
            ···
          </span>
        </div>

        <p className="nav-heading">WORKSPACE</p>
        <nav className="primary-nav">
          <Link className="nav-item active" href="/" aria-label="Overview" aria-current="page">
            <Command size={17} />
            <span>Overview</span>
          </Link>
          <Link className="nav-item" href="/workspace">
            <MessageSquareText size={17} />
            <span>AI workspace</span>
          </Link>
          <Link className="nav-item" href="/providers">
            <Network size={17} />
            <span>Providers</span>
          </Link>
          <Link className="nav-item" href="/account">
            <UserRound size={17} />
            <span>Account</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-status">
            <span className="status-dot" />
            <span>Foundation preview</span>
          </div>
          <a className="sidebar-help" href="#setup" aria-label="Setup guide">
            <CircleHelp size={16} />
            <span>Setup guide</span>
          </a>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-separator">/</span>
            <strong>Overview</strong>
          </div>
          <div className="topbar-actions">
            <span className="environment-label">
              <span className="status-dot" />
              {databaseConfigured ? "Supabase keys set" : "Setup required"}
            </span>
            <Link className="button button-quiet button-small" href="/auth/sign-in">
              Sign in
            </Link>
            <Link className="button button-primary button-small" href="/auth/sign-up">
              Create account
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </header>

        <main className="dashboard" id="main-content">
          <section className="welcome-section">
            <div className="welcome-copy">
              <p className="eyebrow">
                <Sparkles size={14} />
                YOUR AI WORKSPACE
              </p>
              <h1>All AI. One workspace. One API.</h1>
              <p className="welcome-description">
                A calmer way to connect the models you use, explore what is
                available, and build with one interface.
              </p>
              <div className="welcome-actions">
                <Link className="button button-primary" href="/auth/sign-up">
                  Get started
                  <ArrowUpRight size={16} />
                </Link>
                <a className="button button-secondary" href="#setup">
                  See setup status
                </a>
              </div>
            </div>
            <div className="welcome-art" aria-hidden="true">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="orbit orbit-three" />
              <div className="orbit-core">
                <Layers3 size={30} />
              </div>
              <span className="orbit-node node-one"><MessageSquareText size={15} /></span>
              <span className="orbit-node node-two"><ImageIcon size={15} /></span>
              <span className="orbit-node node-three"><Code2 size={15} /></span>
              <span className="orbit-node node-four"><AudioLines size={15} /></span>
            </div>
          </section>

          <section className="setup-section" id="setup">
            <div className="section-heading">
              <div>
                <p className="eyebrow">YOUR NEXT STEPS</p>
                <h2>Start with a secure foundation</h2>
              </div>
              <span className="progress-label">Step 1 of 3</span>
            </div>

            <div className="setup-grid">
              <article className={`setup-card ${databaseConfigured ? "is-ready" : "is-current"}`}>
                <div className="setup-card-top">
                  <span className="step-icon">
                    {databaseConfigured ? <Check size={18} /> : <Database size={18} />}
                  </span>
                  <span className="step-label">
                    {databaseConfigured ? "KEYS SET" : "START HERE"}
                  </span>
                </div>
                <h3>Set up your workspace</h3>
                <p>
                  {databaseConfigured
                    ? "Supabase keys are set. The connection is not validated until an account flow is used."
                    : "Connect Supabase to enable account creation and secure user data."}
                </p>
                {databaseConfigured ? (
                  <Link className="text-link" href="/auth/sign-up">
                    Create your account <ArrowUpRight size={15} />
                  </Link>
                ) : (
                  <a
                    className="text-link"
                    href="https://supabase.com/docs/guides/auth/quickstarts/nextjs"
                    target="_blank"
                    rel="noreferrer"
                  >
                    View setup guide <ArrowUpRight size={15} />
                  </a>
                )}
              </article>

              <article className="setup-card is-planned">
                <div className="setup-card-top">
                  <span className="step-icon"><KeyRound size={18} /></span>
                  <span className="step-label">UP NEXT</span>
                </div>
                <h3>Connect an AI provider</h3>
                <p>
                  Connect and validate your own OpenAI key. Other providers are
                  not supported yet.
                </p>
                <Link className="text-link" href="/providers">
                  Manage providers <ArrowUpRight size={15} />
                </Link>
              </article>

              <article className="setup-card is-planned">
                <div className="setup-card-top">
                  <span className="step-icon"><Unplug size={18} /></span>
                  <span className="step-label">LATER</span>
                </div>
                <h3>Build with one API</h3>
                <p>
                  The public API and OneAPI keys will arrive after provider
                  routing, authorization, and usage controls are in place.
                </p>
                <span className="planned-label">Unified API · planned</span>
              </article>
            </div>
          </section>

          <Suspense fallback={<RecentActivityFallback />}>
            <RecentActivity />
          </Suspense>

          <section className="capabilities-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">THE ECOSYSTEM</p>
                <h2>One place for your AI tools</h2>
              </div>
              <span className="future-note">Building the foundation first</span>
            </div>
            <div className="capability-grid">
              {capabilities.map(({ icon: Icon, label, status }) => (
                <div className="capability-card" key={label}>
                  <span className="capability-icon"><Icon size={18} /></span>
                  <span className="capability-name">{label}</span>
                  <span className="capability-status">
                    {status === "OpenAI connection required" ? (
                      <Link href="/workspace">{status}</Link>
                    ) : status}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="security-banner">
            <span className="security-icon"><ShieldCheck size={20} /></span>
            <div>
              <h2>Built to keep your keys yours</h2>
              <p>
                Provider credentials stay server-side. No provider keys or
                privileged database credentials are included in this preview.
              </p>
            </div>
            <LockKeyhole className="security-lock" size={18} aria-hidden="true" />
          </section>

          <footer className="page-footer">
            <span>OneAPI Hub <span className="footer-dot">·</span> Foundation preview</span>
            <a href="https://supabase.com/docs/guides/auth/server-side/creating-a-client" target="_blank" rel="noreferrer">
              Supabase setup docs <ArrowUpRight size={12} />
            </a>
            <span className="footer-mark"><Blocks size={14} /> Thoughtful by design</span>
          </footer>
        </main>
      </div>
    </div>
  );
}

function RecentActivityFallback() {
  return (
    <section className="activity-section" aria-busy="true">
      <div className="section-heading">
        <div>
          <p className="eyebrow">RECENT ACTIVITY</p>
          <h2>Provider requests</h2>
        </div>
      </div>
      <div className="activity-panel">
        <p className="activity-message">Loading account activity…</p>
      </div>
    </section>
  );
}

function HomeFallback() {
  return (
    <main className="auth-page" aria-busy="true">
      <section className="auth-panel">
        <p className="eyebrow">ONEAPI HUB</p>
        <p className="auth-intro">Loading your workspace…</p>
      </section>
    </main>
  );
}
