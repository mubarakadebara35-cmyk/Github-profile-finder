import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";

const API = "https://api.github.com";
const TOKEN_KEY = "ghpf-token";
const RECENT_KEY = "ghpf-recent";

const AUTHOR = {
  name: "Adebara Mubaraq",
  username: "mubarakadebara35-cmyk",
  profile: "https://github.com/mubarakadebara35-cmyk",
};

const SUGGESTED = [
  "torvalds",
  "gaearon",
  "sindresorhus",
  "tj",
  "octocat",
  "addyosmani",
];
const USERNAME_PATTERN = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
const FALLBACK_COLOR = "#8b949e";
const OTHER_COLOR = "#3b4a63";

const LANG_COLORS = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572A5",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#555555",
  "C#": "#178600",
  Go: "#00ADD8",
  Rust: "#dea584",
  Ruby: "#701516",
  PHP: "#4F5D95",
  Swift: "#F05138",
  Kotlin: "#A97BFF",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Shell: "#89e051",
  Dart: "#00B4AB",
  Vue: "#41b883",
  Svelte: "#ff3e00",
  Jupyter: "#DA5B0B",
  Lua: "#000080",
  Elixir: "#6e4a7e",
  Haskell: "#5e5086",
};

const EVENT_LABELS = {
  PushEvent: "Commits pushed",
  PullRequestEvent: "Pull requests",
  PullRequestReviewEvent: "Reviews",
  IssuesEvent: "Issues",
  IssueCommentEvent: "Comments",
  CreateEvent: "Branches and repos created",
  WatchEvent: "Stars given",
  ForkEvent: "Forks made",
};

const SORTERS = {
  stars: (a, b) => b.stargazers_count - a.stargazers_count,
  updated: (a, b) => new Date(b.pushed_at) - new Date(a.pushed_at),
  name: (a, b) => a.name.localeCompare(b.name),
};

const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/* ---------- Icons ---------- */

const ICONS = {
  star: <polygon points="12 2.5 15.1 8.8 22 9.8 17 14.7 18.2 21.5 12 18.2 5.8 21.5 7 14.7 2 9.8 8.9 8.8 12 2.5" />,
  fork: (
    <>
      <circle cx="6" cy="5" r="2.2" />
      <circle cx="18" cy="5" r="2.2" />
      <circle cx="12" cy="19" r="2.2" />
      <path d="M6 7.2v1.3a3.5 3.5 0 0 0 3.5 3.5h5a3.5 3.5 0 0 0 3.5-3.5V7.2M12 12v4.6" />
    </>
  ),
  repo: (
    <>
      <path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v15H6.5A2.5 2.5 0 0 0 4 19.5z" />
      <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M21.5 20a6.5 6.5 0 0 0-4-6" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </>
  ),
  building: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4" />
    </>
  ),
  link: (
    <>
      <path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="4.5" width="18" height="16" rx="2" />
      <path d="M3 9.5h18M8 3v3M16 3v3" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  activity: <path d="M3 12h4l3-7 4 14 3-7h4" />,
  external: <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />,
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" />
    </>
  ),
  share: (
    <>
      <circle cx="18" cy="5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="19" r="2.5" />
      <path d="M8.2 10.8l7.6-4.6M8.2 13.2l7.6 4.6" />
    </>
  ),
};

function Icon({ name, size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICONS[name]}
    </svg>
  );
}

/* ---------- Helpers ---------- */

const formatNumber = (value) => compact.format(value ?? 0);

const toNumber = (value) =>
  value === null || value === undefined || value === "" ? null : Number(value);

function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function timeAgo(iso) {
  if (!iso) return "";
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 60) return `${days}d ago`;
  return formatDate(iso);
}

function resetTime(unixSeconds) {
  if (!unixSeconds) return "";
  return new Date(unixSeconds * 1000).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function hueOf(text) {
  let hash = 0;
  for (const ch of text) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return hash % 360;
}

function normalizeUsername(raw) {
  return raw
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
    .replace(/^@/, "")
    .split(/[/?#]/)[0]
    .trim();
}

function load(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Storage blocked or full. The app still works. */
  }
}

/* ---------- GitHub API ---------- */

class GitHubError extends Error {
  constructor(code, message, extra = {}) {
    super(message);
    this.name = "GitHubError";
    this.code = code;
    Object.assign(this, extra);
  }
}

async function github(path, { token, signal } = {}) {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API}${path}`, { headers, signal });

  const rate = {
    remaining: toNumber(response.headers.get("x-ratelimit-remaining")),
    limit: toNumber(response.headers.get("x-ratelimit-limit")),
    reset: toNumber(response.headers.get("x-ratelimit-reset")),
  };

  if (response.status === 404) throw new GitHubError("not-found", "Not found");
  if (response.status === 401) throw new GitHubError("bad-token", "Token rejected");

  if (response.status === 429 || (response.status === 403 && rate.remaining === 0)) {
    throw new GitHubError("rate-limit", "Rate limit reached", { rate });
  }

  if (!response.ok) {
    throw new GitHubError("http", `GitHub responded with ${response.status}`);
  }

  return { data: await response.json(), rate };
}

async function fetchProfile(username, { token, signal }) {
  const base = `/users/${encodeURIComponent(username)}`;
  const user = await github(base, { token, signal });

  const [repos, events, followers] = await Promise.allSettled([
    github(`${base}/repos?per_page=100&sort=pushed`, { token, signal }),
    github(`${base}/events/public?per_page=100`, { token, signal }),
    github(`${base}/followers?per_page=24`, { token, signal }),
  ]);

  const pick = (result, fallback) =>
    result.status === "fulfilled" ? result.value.data : fallback;

  const latestRate =
    [repos, events, followers].find((r) => r.status === "fulfilled")?.value.rate ??
    user.rate;

  return {
    user: user.data,
    repos: pick(repos, []),
    events: pick(events, []),
    followers: pick(followers, []),
    rate: latestRate,
  };
}

/* ---------- Analysis ---------- */

function analyze(repos, events) {
  const own = repos.filter((repo) => !repo.fork);

  const counts = {};
  for (const repo of own) {
    if (repo.language) counts[repo.language] = (counts[repo.language] || 0) + 1;
  }

  const languageTotal = Object.values(counts).reduce((sum, n) => sum + n, 0);
  const ranked = Object.entries(counts)
    .map(([name, count]) => ({
      name,
      count,
      color: LANG_COLORS[name] || FALLBACK_COLOR,
    }))
    .sort((a, b) => b.count - a.count);

  const top = ranked.slice(0, 6);
  const restCount = ranked.slice(6).reduce((sum, l) => sum + l.count, 0);
  if (restCount) top.push({ name: "Other", count: restCount, color: OTHER_COLOR });

  const languages = top.map((lang) => ({
    ...lang,
    percent: languageTotal ? Math.round((lang.count / languageTotal) * 100) : 0,
  }));

  const kinds = {};
  let commits = 0;
  for (const event of events) {
    kinds[event.type] = (kinds[event.type] || 0) + 1;
    if (event.type === "PushEvent") {
      commits += event.payload?.size ?? event.payload?.commits?.length ?? 0;
    }
  }

  const activity = Object.entries(EVENT_LABELS)
    .map(([type, label]) => ({
      label,
      count: type === "PushEvent" ? commits : kinds[type] || 0,
    }))
    .filter((item) => item.count > 0);

  const activityMax = Math.max(1, ...activity.map((item) => item.count));

  const byDay = {};
  for (const event of events) {
    const key = event.created_at.slice(0, 10);
    byDay[key] = (byDay[key] || 0) + 1;
  }

  const days = [];
  for (let i = 29; i >= 0; i--) {
    const key = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    days.push({ key, count: byDay[key] || 0 });
  }

  const topicCounts = {};
  for (const repo of own) {
    for (const topic of repo.topics || []) {
      topicCounts[topic] = (topicCounts[topic] || 0) + 1;
    }
  }
  const topics = Object.entries(topicCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 14)
    .map(([name]) => name);

  const topRepo =
    [...own].sort((a, b) => b.stargazers_count - a.stargazers_count)[0] || null;

  return {
    own,
    languages,
    languageTotal,
    languageNames: ranked.map((l) => l.name),
    stars: own.reduce((sum, r) => sum + (r.stargazers_count || 0), 0),
    forks: own.reduce((sum, r) => sum + (r.forks_count || 0), 0),
    activity,
    activityMax,
    days,
    daysActive: days.filter((d) => d.count > 0).length,
    maxDay: Math.max(1, ...days.map((d) => d.count)),
    lastActive: events[0]?.created_at ?? null,
    eventCount: events.length,
    topics,
    topRepo,
  };
}

/* ---------- Small components ---------- */

function Donut({ languages, total }) {
  let cursor = 0;
  const stops = languages.map((lang) => {
    const start = cursor;
    cursor += (lang.count / total) * 100;
    return `${lang.color} ${start}% ${cursor}%`;
  });

  return (
    <div
      className="donut"
      style={{ background: `conic-gradient(${stops.join(", ")})` }}
      aria-hidden="true"
    >
      <div className="donut-hole">
        <strong>{languages[0].name}</strong>
        <span>top language</span>
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="skeleton-card" aria-busy="true" aria-label="Loading profile">
      <div className="skeleton banner-sk" />
      <div style={{ display: "flex", gap: 30, marginTop: -96 }}>
        <div className="skeleton" style={{ width: 164, height: 164, borderRadius: 30, flexShrink: 0 }} />
        <div style={{ flex: 1, paddingTop: 22 }}>
          <div className="skeleton" style={{ height: 40, width: "45%" }} />
          <div className="skeleton" style={{ height: 16, width: "25%", marginTop: 14 }} />
          <div className="skeleton" style={{ height: 56, marginTop: 22 }} />
        </div>
      </div>
      <div className="stats" style={{ marginTop: 24 }}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="skeleton" style={{ height: 96 }} />
        ))}
      </div>
    </div>
  );
}

/* ---------- Main app ---------- */

export default function App() {
  const initialUser = normalizeUsername(
    new URLSearchParams(window.location.search).get("user") || ""
  );

  const [query, setQuery] = useState(initialUser);
  const [status, setStatus] = useState("idle");
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);
  const [rate, setRate] = useState(null);
  const [token, setToken] = useState(() => load(TOKEN_KEY, ""));
  const [tokenDraft, setTokenDraft] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [recent, setRecent] = useState(() => load(RECENT_KEY, []));
  const [repoQuery, setRepoQuery] = useState("");
  const [repoSort, setRepoSort] = useState("stars");
  const [repoLang, setRepoLang] = useState("");
  const [notice, setNotice] = useState("");

  const abortRef = useRef(null);
  const noticeTimer = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    save(RECENT_KEY, recent);
  }, [recent]);

  useEffect(() => {
    save(TOKEN_KEY, token);
  }, [token]);

  useEffect(() => {
    if (initialUser) lookup(initialUser);
    return () => abortRef.current?.abort();
    // Runs once on first load, reading the username from the URL.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      const tag = document.activeElement?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if (event.key === "/" && !typing) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const insights = useMemo(
    () => (profile ? analyze(profile.repos, profile.events) : null),
    [profile]
  );

  const visibleRepos = useMemo(() => {
    if (!insights) return [];
    const q = repoQuery.trim().toLowerCase();
    return insights.own
      .filter(
        (repo) =>
          (!q ||
            repo.name.toLowerCase().includes(q) ||
            (repo.description || "").toLowerCase().includes(q)) &&
          (!repoLang || repo.language === repoLang)
      )
      .sort(SORTERS[repoSort]);
  }, [insights, repoQuery, repoLang, repoSort]);

  function flash(message) {
    setNotice(message);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(""), 1800);
  }

  async function lookup(raw, authToken = token) {
    const username = normalizeUsername(raw);
    if (!username) return;

    if (!USERNAME_PATTERN.test(username)) {
      setProfile(null);
      setError({ type: "invalid", name: username });
      setStatus("error");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setQuery(username);
    setStatus("loading");
    setError(null);
    setRepoQuery("");
    setRepoLang("");
    window.history.replaceState(null, "", `?user=${encodeURIComponent(username)}`);

    try {
      const result = await fetchProfile(username, {
        token: authToken,
        signal: controller.signal,
      });

      setProfile(result);
      if (result.rate) setRate(result.rate);
      setRecent((previous) =>
        [
          result.user.login,
          ...previous.filter(
            (name) => name.toLowerCase() !== result.user.login.toLowerCase()
          ),
        ].slice(0, 8)
      );
      setStatus("done");
    } catch (err) {
      if (err.name === "AbortError") return;

      setProfile(null);
      if (err.rate) setRate(err.rate);

      if (err.code === "rate-limit") {
        setError({ type: "rate-limit", reset: err.rate?.reset });
      } else if (err.code === "not-found") {
        setError({ type: "not-found", name: username });
      } else if (err.code === "bad-token") {
        setError({ type: "bad-token" });
      } else {
        setError({ type: "network" });
      }
      setStatus("error");
    }
  }

  function saveToken(event) {
    event.preventDefault();
    const next = tokenDraft.trim();
    if (!next) return;
    setToken(next);
    setTokenDraft("");
    setShowToken(false);
    flash("Token saved");
    if (query.trim()) lookup(query, next);
  }

  function removeToken() {
    setToken("");
    setShowToken(false);
    flash("Token removed");
  }

  function profileLink() {
    return `${window.location.origin}${window.location.pathname}?user=${encodeURIComponent(
      profile.user.login
    )}`;
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(profileLink());
      flash("Link copied");
    } catch {
      flash("Copy not available here");
    }
  }

  async function shareProfile() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${profile.user.login} on GitHub`,
          url: profileLink(),
        });
      } catch {
        /* Cancelled by the user. */
      }
    } else {
      copyLink();
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    lookup(query);
  }

  const rateLevel =
    rate?.remaining === 0
      ? "out"
      : rate?.limit && rate.remaining < rate.limit * 0.2
      ? "low"
      : "";

  /* ---------- Panels ---------- */

  function renderSpotlight() {
    const repo = insights.topRepo;
    if (!repo || !repo.stargazers_count) return null;

    return (
      <a className="spotlight" href={repo.html_url} target="_blank" rel="noreferrer">
        <span className="sp-label">Top repository</span>
        <h3 className="sp-name">{repo.name}</h3>
        <p className="sp-desc">{repo.description || "No description provided."}</p>
        <div className="sp-stats">
          {repo.language && (
            <span>
              <span
                className="dot"
                style={{ background: LANG_COLORS[repo.language] || FALLBACK_COLOR }}
              />
              {repo.language}
            </span>
          )}
          <span>
            <Icon name="star" size={14} /> {formatNumber(repo.stargazers_count)}
          </span>
          <span>
            <Icon name="fork" size={14} /> {formatNumber(repo.forks_count)}
          </span>
          <span>
            <Icon name="clock" size={14} /> Pushed {timeAgo(repo.pushed_at)}
          </span>
        </div>
      </a>
    );
  }

  function renderLanguagesPanel() {
    if (!insights || insights.languages.length === 0) {
      return (
        <section className="panel">
          <div className="panel-head">
            <h2 className="panel-title">Languages</h2>
          </div>
          <p className="empty">No language data in public repositories.</p>
        </section>
      );
    }

    return (
      <section className="panel">
        <div className="panel-head">
          <h2 className="panel-title">Languages</h2>
          <span className="panel-count">{insights.languageNames.length} total</span>
        </div>
        <div className="lang-bar" aria-hidden="true">
          {insights.languages.map((lang) => (
            <i
              key={lang.name}
              style={{ width: `${lang.percent}%`, background: lang.color }}
              title={`${lang.name} ${lang.percent}%`}
            />
          ))}
        </div>
        <div className="lang-wrap">
          <Donut languages={insights.languages} total={insights.languageTotal} />
          <ul className="legend">
            {insights.languages.map((lang) => (
              <li key={lang.name}>
                <span className="dot" style={{ background: lang.color }} />
                <span>{lang.name}</span>
                <span className="pct">{lang.percent}%</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  function renderActivityPanel() {
    const { activity, activityMax, days, daysActive, maxDay, lastActive, eventCount } =
      insights;

    return (
      <section className="panel">
        <div className="panel-head">
          <h2 className="panel-title">Public activity</h2>
          {lastActive && <span className="panel-count">last {timeAgo(lastActive)}</span>}
        </div>

        {eventCount === 0 ? (
          <p className="empty">
            No recent public activity. GitHub keeps about 90 days of public events.
          </p>
        ) : (
          <>
            <ul className="activity-list">
              {activity.map((item) => (
                <li key={item.label}>
                  <span>{item.label}</span>
                  <span className="num">{formatNumber(item.count)}</span>
                  <span className="track">
                    <span
                      className="fill"
                      style={{ width: `${(item.count / activityMax) * 100}%` }}
                    />
                  </span>
                </li>
              ))}
            </ul>

            <div className="bars" role="img" aria-label="Daily activity, last 30 days">
              {days.map((day) => (
                <i
                  key={day.key}
                  className={day.count ? "" : "zero"}
                  title={`${day.key}: ${day.count} events`}
                  style={{
                    height: day.count
                      ? `${Math.max(12, (day.count / maxDay) * 100)}%`
                      : "4%",
                  }}
                />
              ))}
            </div>
            <div className="bars-axis">
              <span>30 days ago</span>
              <span>{daysActive} active days</span>
              <span>today</span>
            </div>
          </>
        )}
      </section>
    );
  }

  function renderTopicsPanel() {
    if (!insights.topics.length) return null;
    return (
      <section className="panel">
        <div className="panel-head">
          <h2 className="panel-title">Topics</h2>
          <span className="panel-count">{insights.topics.length} shown</span>
        </div>
        <div className="topic-cloud">
          {insights.topics.map((topic) => (
            <span className="topic" key={topic}>
              {topic}
            </span>
          ))}
        </div>
      </section>
    );
  }

  function renderFollowersPanel() {
    const { user } = profile;
    const followers = profile.followers;

    return (
      <section className="panel">
        <div className="panel-head">
          <h2 className="panel-title">Followers</h2>
          <span className="panel-count">{formatNumber(user.followers)} total</span>
        </div>
        {followers.length > 0 ? (
          <div className="followers">
            {followers.map((follower) => (
              <a
                key={follower.login}
                className="follower"
                href={follower.html_url}
                target="_blank"
                rel="noreferrer"
                title={follower.login}
              >
                <img src={follower.avatar_url} alt="" loading="lazy" />
                {follower.login}
              </a>
            ))}
          </div>
        ) : (
          <p className="empty">No followers to show.</p>
        )}
      </section>
    );
  }

  function renderRepos() {
    const { user } = profile;
    const truncated = user.public_repos > 100;

    return (
      <section className="panel">
        <div className="panel-head">
          <h2 className="panel-title">Repositories</h2>
          <span className="panel-count">
            {visibleRepos.length} of {insights.own.length} shown
          </span>
        </div>

        <div className="repo-controls">
          <input
            className="field grow"
            value={repoQuery}
            onChange={(event) => setRepoQuery(event.target.value)}
            placeholder="Filter repositories…"
            aria-label="Filter repositories"
          />
          <select
            className="field"
            value={repoSort}
            onChange={(event) => setRepoSort(event.target.value)}
            aria-label="Sort repositories"
          >
            <option value="stars">Most stars</option>
            <option value="updated">Recently pushed</option>
            <option value="name">Name A–Z</option>
          </select>
        </div>

        {insights.languageNames.length > 0 && (
          <div className="lang-chips">
            <button
              className={`lang-chip ${repoLang === "" ? "on" : ""}`}
              onClick={() => setRepoLang("")}
            >
              All
            </button>
            {insights.languageNames.slice(0, 10).map((name) => (
              <button
                key={name}
                className={`lang-chip ${repoLang === name ? "on" : ""}`}
                onClick={() => setRepoLang(repoLang === name ? "" : name)}
              >
                <span
                  className="dot"
                  style={{ width: 8, height: 8, background: LANG_COLORS[name] || FALLBACK_COLOR }}
                />
                {name}
              </button>
            ))}
          </div>
        )}

        {visibleRepos.length > 0 ? (
          <ul className="repo-grid">
            {visibleRepos.map((repo) => (
              <li key={repo.id}>
                <a className="repo" href={repo.html_url} target="_blank" rel="noreferrer">
                  <div className="repo-name">
                    <Icon name="repo" size={15} />
                    <span style={{ minWidth: 0 }}>{repo.name}</span>
                    {repo.archived && <span className="tag">archived</span>}
                  </div>
                  <p className="repo-desc">
                    {repo.description || "No description provided."}
                  </p>
                  {repo.topics?.length > 0 && (
                    <div className="repo-topics">
                      {repo.topics.slice(0, 3).map((topic) => (
                        <span className="topic" key={topic}>
                          {topic}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="repo-meta">
                    {repo.language && (
                      <span>
                        <span
                          className="dot"
                          style={{
                            width: 9,
                            height: 9,
                            background: LANG_COLORS[repo.language] || FALLBACK_COLOR,
                          }}
                        />
                        {repo.language}
                      </span>
                    )}
                    <span>
                      <Icon name="star" size={13} /> {formatNumber(repo.stargazers_count)}
                    </span>
                    <span>
                      <Icon name="fork" size={13} /> {formatNumber(repo.forks_count)}
                    </span>
                    <span>{timeAgo(repo.pushed_at)}</span>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">
            {insights.own.length === 0
              ? "No original public repositories."
              : "No repositories match this filter."}
          </p>
        )}

        {truncated && (
          <p className="note">
            Showing the 100 most recently pushed repositories. This user has {user.public_repos}.
          </p>
        )}
      </section>
    );
  }

  function renderStatus() {
    if (status === "idle") {
      return (
        <>
          <div className="status">
            <h3>Search any GitHub developer</h3>
            <p>
              Enter a username or paste a profile link. See their languages,
              top repositories, topics, followers and recent activity.
            </p>
          </div>
          {recent.length > 0 && (
            <div className="recent-block">
              <p className="section-label">Recently viewed</p>
              <div className="quick">
                {recent.map((name) => (
                  <button key={name} className="chip-btn" onClick={() => lookup(name)}>
                    {name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      );
    }

    if (status === "loading") return <Skeleton />;

    if (status === "error") {
      if (error?.type === "invalid") {
        return (
          <div className="status error">
            <h3>That is not a valid username</h3>
            <p>GitHub usernames use letters, numbers and single hyphens, up to 39 characters.</p>
          </div>
        );
      }

      if (error?.type === "not-found") {
        return (
          <div className="status error">
            <h3>No user named “{error.name}”</h3>
            <p>Check the spelling. The name must match a GitHub username exactly.</p>
          </div>
        );
      }

      if (error?.type === "rate-limit") {
        return (
          <div className="status error">
            <h3>GitHub rate limit reached</h3>
            <p>
              {token
                ? "Your token has used its hourly allowance."
                : "Without a token, GitHub allows 60 requests per hour."}
              {error.reset ? ` It resets around ${resetTime(error.reset)}.` : ""}
            </p>
            {!token && (
              <button className="btn primary" onClick={() => setShowToken(true)}>
                Add a token for more requests
              </button>
            )}
          </div>
        );
      }

      if (error?.type === "bad-token") {
        return (
          <div className="status error">
            <h3>Your token was rejected</h3>
            <p>It may be expired or mistyped. Remove it or add a new one.</p>
            <button className="btn" onClick={removeToken}>
              Remove token
            </button>
          </div>
        );
      }

      return (
        <div className="status error">
          <h3>Could not reach GitHub</h3>
          <p>Check your internet connection and try again.</p>
          <button className="btn" onClick={() => lookup(query)}>
            Try again
          </button>
        </div>
      );
    }

    if (!profile || !insights) return null;

    const { user } = profile;
    const hue = hueOf(user.login);
    const blogHref = user.blog
      ? /^https?:\/\//i.test(user.blog)
        ? user.blog
        : `https://${user.blog}`
      : "";
    const accountYears = Math.max(
      0,
      Math.floor((Date.now() - new Date(user.created_at)) / (365.25 * 86400000))
    );

    return (
      <>
        <article
          className="profile-card"
          style={{ "--hue": hue, "--hue2": (hue + 70) % 360 }}
        >
          <div className="cover">
            <img className="cover-art" src={user.avatar_url} alt="" aria-hidden="true" />
          </div>

          <div className="profile-main">
            <img className="avatar" src={user.avatar_url} alt={`${user.login} avatar`} />

            <div className="id">
              <div className="name-row">
                <h2 className="name">{user.name || user.login}</h2>
                {user.hireable && <span className="hire">Open to work</span>}
              </div>
              <a className="login" href={user.html_url} target="_blank" rel="noreferrer">
                @{user.login}
              </a>
              {user.bio && <p className="bio">{user.bio}</p>}

              <div className="meta">
                {user.location && (
                  <span className="meta-chip">
                    <Icon name="pin" size={14} /> {user.location}
                  </span>
                )}
                {user.company && (
                  <span className="meta-chip">
                    <Icon name="building" size={14} /> {user.company}
                  </span>
                )}
                {blogHref && (
                  <a className="meta-chip" href={blogHref} target="_blank" rel="noreferrer">
                    <Icon name="link" size={14} /> {user.blog.replace(/^https?:\/\//i, "")}
                  </a>
                )}
                {user.twitter_username && (
                  <a
                    className="meta-chip"
                    href={`https://x.com/${user.twitter_username}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Icon name="external" size={14} /> @{user.twitter_username}
                  </a>
                )}
                <span className="meta-chip">
                  <Icon name="calendar" size={14} /> Joined {formatDate(user.created_at)}
                </span>
              </div>
            </div>

            <div className="profile-actions">
              <a className="btn primary" href={user.html_url} target="_blank" rel="noreferrer">
                <Icon name="external" size={15} /> View on GitHub
              </a>
              <button className="btn" onClick={copyLink}>
                <Icon name="copy" size={15} /> Copy link
              </button>
              <button className="btn" onClick={shareProfile}>
                <Icon name="share" size={15} /> Share profile
              </button>
            </div>
          </div>
        </article>

        <div className="stats">
          {[
            ["repo", formatNumber(user.public_repos), "Repositories"],
            ["users", formatNumber(user.followers), "Followers"],
            ["users", formatNumber(user.following), "Following"],
            ["star", formatNumber(insights.stars), "Stars earned"],
            ["fork", formatNumber(insights.forks), "Forks"],
            ["calendar", `${accountYears}y`, "On GitHub"],
          ].map(([icon, value, label]) => (
            <div className="stat" key={label}>
              <span className="stat-ico">
                <Icon name={icon} size={16} />
              </span>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>

        <div className="content">
          <div className="main-col">
            {renderSpotlight()}
            {renderRepos()}
          </div>
          <div className="side">
            {renderLanguagesPanel()}
            {renderActivityPanel()}
            {renderTopicsPanel()}
            {renderFollowersPanel()}
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="app">
      <div className="shell">
        <header className="topbar">
          <div className="brand">
            <span className="brand-mark">GH</span>
            Profile Finder
          </div>
          <div className="top-actions">
            {rate && rate.remaining !== null && (
              <div className={`rate ${rateLevel}`}>
                API <b>{rate.remaining}</b> / {rate.limit ?? "—"}
              </div>
            )}
            <button
              className={`ghost-btn ${token ? "on" : ""}`}
              onClick={() => setShowToken((value) => !value)}
            >
              {token ? "Token on" : "Add token"}
            </button>
          </div>
        </header>

        {showToken && (
          <form className="token-panel" onSubmit={saveToken}>
            <p>
              Optional. A GitHub personal access token raises your limit from 60
              to 5,000 requests an hour. It is stored only in this browser. No
              extra permissions are needed for public data. Create one at{" "}
              <a href="https://github.com/settings/tokens" target="_blank" rel="noreferrer">
                github.com/settings/tokens
              </a>
              .
            </p>
            <div className="token-row">
              <input
                type="password"
                value={tokenDraft}
                onChange={(event) => setTokenDraft(event.target.value)}
                placeholder="github_pat_… or ghp_…"
                autoComplete="off"
                aria-label="GitHub personal access token"
              />
              <button className="btn primary" type="submit" disabled={!tokenDraft.trim()}>
                Save token
              </button>
              {token && (
                <button className="btn" type="button" onClick={removeToken}>
                  Remove
                </button>
              )}
            </div>
          </form>
        )}

        <section className="hero">
          <div className="eyebrow">GitHub REST API · live data</div>
          <h1>Find any developer in seconds.</h1>
          <p className="lead">
            Explore a profile's languages, repositories, topics, activity and
            community at a glance.
          </p>

          <form className="search" onSubmit={handleSubmit}>
            <div className="search-box">
              <span className="at">@</span>
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="github username or profile link"
                aria-label="GitHub username"
                autoComplete="off"
                autoFocus
              />
              <span className="kbd">/</span>
              <button
                className="search-go"
                type="submit"
                disabled={!query.trim() || status === "loading"}
              >
                {status === "loading" ? "Searching…" : "Search"}
              </button>
            </div>

            {status !== "done" && (
              <div className="quick">
                <span className="quick-label">Try:</span>
                {SUGGESTED.map((name) => (
                  <button
                    key={name}
                    type="button"
                    className="chip-btn"
                    onClick={() => lookup(name)}
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}
          </form>
        </section>

        <div className="layout">{renderStatus()}</div>
      </div>

      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <span className="brand-mark">GH</span>
            <div>
              <strong>Profile Finder</strong>
              <span>Explore any developer on GitHub.</span>
            </div>
          </div>

          <a className="footer-github" href={AUTHOR.profile} target="_blank" rel="noreferrer">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M12 .5C5.37.5 0 5.87 0 12.5c0 5.3 3.44 9.8 8.2 11.39.6.11.82-.26.82-.58v-2.04c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.21.7.83.58C20.56 22.29 24 17.8 24 12.5 24 5.87 18.63.5 12 .5z" />
            </svg>
            View my GitHub
          </a>

          <p className="footer-copy">
            © {new Date().getFullYear()} {AUTHOR.name}. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}