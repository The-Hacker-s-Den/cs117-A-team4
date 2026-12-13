"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { CirqleMark } from "@/components/app-sidebar";
import {
  CAMPUS_SPOTS,
  SUBJECT_FILTERS,
  SUBJECT_TONES,
  makeInitials,
  type CampusSpot,
  type HomeUser,
  type StudyCircleItem,
  type StudySubject,
} from "@/lib/home-data";

interface HomePageProps {
  initialUser: HomeUser | null;
  initialCircles: StudyCircleItem[];
  usingLiveCircles: boolean;
}

const TRUST_PILLARS = [
  {
    label: "Same-university only",
    title: "Verified by Campus ID",
    detail: "Every student signs up with their university CMS ID and email, keeping circles familiar and safe.",
  },
  {
    label: "One shared place",
    title: "Real campus spots",
    detail: "Meet at libraries, computing labs, and student cafés instead of getting lost in scattered chats.",
  },
  {
    label: "Built around courses",
    title: "Course & semester fit",
    detail: "Find classmates working through the same syllabus, midterms, labs, and problem sets.",
  },
  {
    label: "Focused group size",
    title: "Small, accountable circles",
    detail: "3 to 6 seats per table with clear start times, session durations, and peer feedback.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Verify with your Campus ID",
    body: "Create your account using your university CMS ID, email, department, and current courses.",
  },
  {
    step: "02",
    title: "Pick a place & study circle",
    body: "Filter by subject or campus spot—from Main Library quiet floors to CS Lab 204—and see open seats.",
  },
  {
    step: "03",
    title: "Show up and study together",
    body: "Lock in a 60 to 120 minute session with peers from your campus and keep your weekly rhythm.",
  },
];

const RHYTHM_BARS = [
  { day: "M", height: "38%", active: false },
  { day: "T", height: "62%", active: false },
  { day: "W", height: "48%", active: false },
  { day: "T", height: "86%", active: true },
  { day: "F", height: "58%", active: false },
  { day: "S", height: "34%", active: false },
  { day: "S", height: "24%", active: false },
];

function SearchIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4.2 4.2" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg aria-hidden="true" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10Z" />
      <circle cx="12" cy="11" r="2.2" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg aria-hidden="true" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" viewBox="0 0 24 24">
      {open ? (
        <path d="M6 6l12 12M18 6 6 18" />
      ) : (
        <path d="M4 7h16M4 12h16M4 17h16" />
      )}
    </svg>
  );
}

function ConcentricRings() {
  return (
    <>
      <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-28 h-[320px] w-[320px] rounded-full border border-white/10 sm:right-6 sm:-top-36 sm:h-[410px] sm:w-[410px]" />
      <span aria-hidden="true" className="pointer-events-none absolute -right-2 -top-16 h-[240px] w-[240px] rounded-full border border-white/10 sm:right-16 sm:-top-24 sm:h-[310px] sm:w-[310px]" />
      <span aria-hidden="true" className="pointer-events-none absolute right-10 -top-4 h-[150px] w-[150px] rounded-full border border-white/10 sm:right-32 sm:top-0 sm:h-[195px] sm:w-[195px]" />
    </>
  );
}

export function HomePage({ initialUser, initialCircles, usingLiveCircles }: HomePageProps) {
  const router = useRouter();
  const [circles, setCircles] = useState<StudyCircleItem[]>(initialCircles);
  const [joinedIds, setJoinedIds] = useState<string[]>([]);
  const [subjectFilter, setSubjectFilter] = useState<"All subjects" | StudySubject>("All subjects");
  const [spotFilter, setSpotFilter] = useState<string>("All spots");
  const [search, setSearch] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hostModalOpen, setHostModalOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const featuredCircle = circles[0] ?? initialCircles[0];

  const visibleCircles = useMemo(() => {
    const query = search.trim().toLowerCase();
    return circles.filter((circle) => {
      const matchesSubject = subjectFilter === "All subjects" || circle.subject === subjectFilter;
      const matchesSpot =
        spotFilter === "All spots" ||
        circle.campusZone.toLowerCase() === spotFilter.toLowerCase() ||
        circle.location.toLowerCase().includes(spotFilter.toLowerCase());
      const matchesQuery =
        query.length === 0 ||
        `${circle.topic} ${circle.subject} ${circle.courseCode} ${circle.location} ${circle.leaderName}`
          .toLowerCase()
          .includes(query);
      return matchesSubject && matchesSpot && matchesQuery;
    });
  }, [circles, subjectFilter, spotFilter, search]);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Signed out of Cirqle.");
      router.refresh();
      window.location.assign("/login");
    } catch {
      toast.error("Unable to sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  function handleToggleSeat(circle: StudyCircleItem) {
    if (!initialUser) {
      toast.info("Sign in with your Campus ID to reserve a seat in this circle.");
      router.push("/login?next=/");
      return;
    }

    const alreadyJoined = joinedIds.includes(circle.id);
    if (!alreadyJoined && circle.seatsTaken >= circle.seatsTotal) {
      toast.info("This table is currently full. Try another spot or start your own circle.");
      return;
    }

    setJoinedIds((prev) =>
      alreadyJoined ? prev.filter((id) => id !== circle.id) : [...prev, circle.id],
    );
    setCircles((prev) =>
      prev.map((item) =>
        item.id === circle.id
          ? {
              ...item,
              seatsTaken: alreadyJoined
                ? Math.max(1, item.seatsTaken - 1)
                : Math.min(item.seatsTotal, item.seatsTaken + 1),
            }
          : item,
      ),
    );
    toast.success(
      alreadyJoined
        ? `Left "${circle.topic}".`
        : `Seat reserved for "${circle.topic}" at ${circle.location}.`,
    );
  }

  function handleSelectCampusSpot(spot: CampusSpot) {
    setSpotFilter(spot.name);
    setSubjectFilter("All subjects");
    const target = document.getElementById("live-circles");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleCreatePreviewCircle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const topic = String(formData.get("topic") ?? "").trim();
    const courseCode = String(formData.get("courseCode") ?? "").trim().toUpperCase() || "STUDY-101";
    const subject = (String(formData.get("subject") ?? "Computing") as StudySubject) || "Computing";
    const campusZone = String(formData.get("campusZone") ?? "Main Library").trim();
    const timeLabel = String(formData.get("timeLabel") ?? "Tonight · 7:00 PM").trim();
    const durationMinutes = Number(formData.get("duration") ?? 90) || 90;

    if (!topic) {
      toast.error("Please enter a study topic or course name.");
      return;
    }

    const created: StudyCircleItem = {
      id: `preview-${Date.now()}`,
      topic,
      subject,
      courseCode,
      when: timeLabel,
      durationMinutes,
      location: `${campusZone} · Group Table`,
      campusZone,
      leaderName: initialUser ? `${initialUser.firstName} (You)` : "You (Preview)",
      seatsTaken: 1,
      seatsTotal: 6,
      mark: makeInitials(topic),
      tone: SUBJECT_TONES[subject].markBg,
      vibe: "Open campus session",
    };

    setCircles((prev) => [created, ...prev]);
    setJoinedIds((prev) => [...prev, created.id]);
    setSubjectFilter("All subjects");
    setSpotFilter("All spots");
    setHostModalOpen(false);

    if (initialUser) {
      toast.success(`"${topic}" added to today's campus board.`);
    } else {
      toast.info(`Preview added! Sign in with your Campus ID to publish circles to your university.`);
    }
  }

  const userInitials = initialUser
    ? makeInitials(`${initialUser.firstName} ${initialUser.lastName ?? ""}`)
    : "";

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-[74px] max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <Link className="flex items-center gap-2.5 text-ink no-underline" href="/">
              <CirqleMark />
              <span className="font-display text-[26px] font-semibold tracking-tight">cirqle</span>
            </Link>
            <span className="hidden rounded-full border border-line bg-[#f4f6fa] px-2.5 py-1 text-[11px] font-semibold text-muted sm:inline-flex">
              University study network
            </span>
          </div>

          <nav aria-label="Primary navigation" className="hidden items-center gap-7 text-sm font-medium text-muted md:flex">
            <a className="transition hover:text-ink" href="#live-circles">Live circles</a>
            <a className="transition hover:text-ink" href="#campus-spots">Campus spots</a>
            <a className="transition hover:text-ink" href="#how-it-works">How it works</a>
            <a className="transition hover:text-ink" href="#campus-trust">Why Cirqle</a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {initialUser ? (
              <>
                <div className="flex items-center gap-2.5 rounded-full border border-line bg-[#f5f7fb] py-1 pl-1.5 pr-3">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-xs font-semibold text-white">
                    {userInitials}
                  </span>
                  <span className="text-xs font-semibold text-ink">
                    {initialUser.firstName}
                    {initialUser.department ? ` · ${initialUser.department}` : ""}
                  </span>
                </div>
                <button
                  className="rounded-xl border border-line bg-white px-4 py-2 text-xs font-semibold text-ink transition hover:border-[#c4cddd] hover:bg-slate-50 disabled:opacity-60"
                  disabled={signingOut}
                  onClick={handleSignOut}
                  type="button"
                >
                  {signingOut ? "Signing out…" : "Sign out"}
                </button>
              </>
            ) : (
              <>
                <Link className="rounded-xl px-3.5 py-2 text-sm font-semibold text-ink transition hover:bg-[#e8eef8]/60" href="/login">
                  Sign in
                </Link>
                <Link className="inline-flex h-10 items-center gap-2 rounded-xl bg-ink px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-ink-dark" href="/register">
                  Join your campus <span aria-hidden="true">→</span>
                </Link>
              </>
            )}
          </div>

          <button
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-white text-ink md:hidden"
            onClick={() => setMobileMenuOpen((open) => !open)}
            type="button"
          >
            <MenuIcon open={mobileMenuOpen} />
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-line bg-white px-5 py-4 md:hidden">
            <nav aria-label="Mobile navigation" className="grid gap-2 text-sm font-medium text-ink">
              <a className="rounded-lg px-2 py-2 hover:bg-[#f5f7fb]" href="#live-circles" onClick={() => setMobileMenuOpen(false)}>Live circles</a>
              <a className="rounded-lg px-2 py-2 hover:bg-[#f5f7fb]" href="#campus-spots" onClick={() => setMobileMenuOpen(false)}>Campus spots</a>
              <a className="rounded-lg px-2 py-2 hover:bg-[#f5f7fb]" href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>How it works</a>
              <a className="rounded-lg px-2 py-2 hover:bg-[#f5f7fb]" href="#campus-trust" onClick={() => setMobileMenuOpen(false)}>Why Cirqle</a>
            </nav>
            <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4">
              {initialUser ? (
                <button
                  className="h-11 rounded-xl border border-line bg-white text-sm font-semibold text-ink"
                  disabled={signingOut}
                  onClick={handleSignOut}
                  type="button"
                >
                  {signingOut ? "Signing out…" : `Sign out (${initialUser.firstName})`}
                </button>
              ) : (
                <>
                  <Link className="grid h-11 place-items-center rounded-xl bg-ink text-sm font-semibold text-white" href="/register">
                    Join with Campus ID →
                  </Link>
                  <Link className="grid h-11 place-items-center rounded-xl border border-line text-sm font-semibold text-ink" href="/login">
                    Sign in
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Editorial Hero */}
        <section className="mx-auto max-w-[1280px] px-5 pb-14 pt-10 sm:px-8 sm:pt-14 lg:pb-20 lg:pt-16">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-[#dce3ef] bg-white px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[.16em] text-[#8d6c5c]">
                <span className="h-2 w-2 rounded-full bg-[#bd795f]" />
                Same university · One shared place
              </p>

              <h1 className="mt-5 font-display text-[38px] font-medium leading-[1.08] tracking-tight text-ink sm:text-[52px] lg:text-[58px]">
                Find your people on campus and study in one place<span className="text-[#bd795f]">.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-muted sm:text-[17px]">
                Cirqle brings students of the same university together at libraries, computing labs, and campus cafés. Pick your course, claim an open seat, and turn solo cramming into focused company.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                {initialUser ? (
                  <button
                    className="inline-flex h-12 items-center gap-2 rounded-xl bg-ink px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-ink-dark"
                    onClick={() => setHostModalOpen(true)}
                    type="button"
                  >
                    + Start a study circle
                  </button>
                ) : (
                  <Link
                    className="inline-flex h-12 items-center gap-2 rounded-xl bg-ink px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-ink-dark"
                    href="/register"
                  >
                    Join with Campus ID <span aria-hidden="true">→</span>
                  </Link>
                )}

                <a
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-line bg-white px-5 text-sm font-semibold text-ink transition hover:border-[#c4cddd] hover:bg-slate-50"
                  href="#live-circles"
                >
                  Explore active circles
                </a>
              </div>

              <dl className="mt-9 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[.14em] text-muted">Access</dt>
                  <dd className="mt-1 font-display text-lg font-semibold text-ink">CMS ID only</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[.14em] text-muted">Table size</dt>
                  <dd className="mt-1 font-display text-lg font-semibold text-ink">3–6 peers</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[.14em] text-muted">Meetups</dt>
                  <dd className="mt-1 font-display text-lg font-semibold text-ink">On campus</dd>
                </div>
              </dl>
            </div>

            {/* Interactive Campus Board Preview */}
            <div className="space-y-4">
              {featuredCircle && (
                <div className="relative overflow-hidden rounded-[28px] bg-[#142f61] p-6 text-white shadow-[0_20px_50px_rgba(15,39,83,.18)] sm:p-8">
                  <ConcentricRings />
                  <div className="relative flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-[.2em] text-[#d5c5a8]">
                      Featured on campus · {featuredCircle.when}
                    </span>
                    <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/90">
                      {featuredCircle.courseCode}
                    </span>
                  </div>

                  <h2 className="relative mt-5 max-w-md font-display text-[28px] leading-tight sm:text-[34px]">
                    {featuredCircle.topic}
                  </h2>

                  <p className="relative mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/75">
                    <span className="inline-flex items-center gap-1.5">
                      <PinIcon /> {featuredCircle.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ClockIcon /> {featuredCircle.durationMinutes} min
                    </span>
                  </p>

                  <div className="relative mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5">
                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-2">
                        <i className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#142f61] bg-[#dfb994] text-[11px] font-semibold not-italic text-[#45342c]">A</i>
                        <i className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#142f61] bg-[#b7c7d4] text-[11px] font-semibold not-italic text-[#263b4c]">H</i>
                        <i className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#142f61] bg-[#c6b4d0] text-[11px] font-semibold not-italic text-[#4b3d53]">Z</i>
                      </div>
                      <div className="text-xs text-white/80">
                        <p className="font-semibold text-white">
                          {featuredCircle.seatsTaken} of {featuredCircle.seatsTotal} seats taken
                        </p>
                        <p className="text-white/60">Hosted by {featuredCircle.leaderName}</p>
                      </div>
                    </div>

                    <button
                      className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-xs font-semibold text-ink transition hover:bg-[#e8eef8]"
                      onClick={() => handleToggleSeat(featuredCircle)}
                      type="button"
                    >
                      {joinedIds.includes(featuredCircle.id) ? "Seat reserved ✓" : "Claim a seat ↗"}
                    </button>
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-[22px] border border-line bg-white p-5 shadow-[0_6px_24px_rgba(17,39,77,.04)]">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#8d6c5c]">Gathering right now</p>
                    <span className="h-2 w-2 rounded-full bg-[#55734d]" />
                  </div>
                  <p className="mt-1 font-display text-lg text-ink">Popular campus spots</p>
                  <ul className="mt-3 space-y-2 text-xs">
                    {CAMPUS_SPOTS.slice(0, 3).map((spot) => (
                      <li key={spot.id}>
                        <button
                          className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left transition hover:bg-[#f5f7fb]"
                          onClick={() => handleSelectCampusSpot(spot)}
                          type="button"
                        >
                          <span className="font-semibold text-ink">{spot.name}</span>
                          <span className="text-muted">{spot.activeCircles} circles</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-[22px] border border-line bg-white p-5 shadow-[0_6px_24px_rgba(17,39,77,.04)]">
                  <p className="text-[10px] font-bold uppercase tracking-[.17em] text-muted">Campus rhythm</p>
                  <p className="mt-1 font-display text-lg text-ink">Weekly study pulse</p>
                  <div className="mt-4 flex h-20 items-end justify-between gap-2">
                    {RHYTHM_BARS.map((bar, index) => (
                      <div className="flex h-full flex-1 flex-col items-center justify-end gap-1.5" key={`${bar.day}-${index}`}>
                        <span
                          className={`w-full rounded-t-md ${bar.active ? "bg-[#bd795f]" : "bg-[#e8eef8]"}`}
                          style={{ height: bar.height }}
                        />
                        <span className={`text-[10px] ${bar.active ? "font-bold text-ink" : "text-muted"}`}>
                          {bar.day}
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-[11px] text-muted">Peak sessions happen Thursday evenings before lab deadlines.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Campus Trust Pillars */}
        <section className="border-y border-line bg-white py-12 sm:py-14" id="campus-trust">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {TRUST_PILLARS.map((pillar) => (
                <article className="rounded-2xl border border-line bg-[#f9fafd] p-5" key={pillar.title}>
                  <p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#bd795f]">{pillar.label}</p>
                  <h2 className="mt-2 font-display text-xl text-ink">{pillar.title}</h2>
                  <p className="mt-2 text-xs leading-5 text-muted">{pillar.detail}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Campus Study Circles Explorer */}
        <section className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 sm:py-16" id="live-circles">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[.17em] text-[#bd795f]">
                {usingLiveCircles ? "Live from your campus database" : "Around campus today"}
              </p>
              <h2 className="mt-1.5 font-display text-3xl text-ink sm:text-[36px]">
                Open tables waiting for one more seat
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
                Browse active circles across your university by subject or physical spot, or start a table of your own.
              </p>
            </div>
            <button
              className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-xl bg-ink px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-ink-dark sm:self-auto"
              onClick={() => setHostModalOpen(true)}
              type="button"
            >
              <span className="text-base leading-none">+</span> Host a circle
            </button>
          </div>

          {/* Search & Filters */}
          <div className="mt-7 grid gap-3 lg:grid-cols-[minmax(0,1fr)_230px]">
            <label className="flex h-[50px] items-center gap-3 rounded-2xl border border-line bg-white px-4 text-muted shadow-[0_4px_20px_rgba(17,39,77,.03)] focus-within:border-[#8095b8]">
              <SearchIcon />
              <input
                aria-label="Search study circles by course, topic, or location"
                className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-[#9ba7b9]"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search a course (MATH-202), topic, or campus place..."
                value={search}
              />
              {search && (
                <button
                  className="text-xs font-semibold text-muted hover:text-ink"
                  onClick={() => setSearch("")}
                  type="button"
                >
                  Clear
                </button>
              )}
            </label>

            <label className="flex h-[50px] items-center rounded-2xl border border-line bg-white px-4 text-xs font-semibold text-ink shadow-[0_4px_20px_rgba(17,39,77,.03)]">
              <span className="mr-2 text-muted">Place:</span>
              <select
                aria-label="Filter by campus place"
                className="w-full bg-transparent text-sm font-medium text-ink outline-none"
                onChange={(event) => setSpotFilter(event.target.value)}
                value={spotFilter}
              >
                <option value="All spots">All campus places</option>
                {CAMPUS_SPOTS.map((spot) => (
                  <option key={spot.id} value={spot.name}>
                    {spot.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div aria-label="Filter by subject" className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {SUBJECT_FILTERS.map((item) => (
              <button
                aria-pressed={subjectFilter === item}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  subjectFilter === item
                    ? "bg-ink text-white"
                    : "border border-line bg-white text-muted hover:border-[#c4cddd] hover:text-ink"
                }`}
                key={item}
                onClick={() => setSubjectFilter(item)}
                type="button"
              >
                {item}
              </button>
            ))}
          </div>

          {/* Circle Cards */}
          {visibleCircles.length > 0 ? (
            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {visibleCircles.map((circle) => {
                const isJoined = joinedIds.includes(circle.id);
                const isFull = !isJoined && circle.seatsTaken >= circle.seatsTotal;
                const fillPct = Math.min(100, Math.round((circle.seatsTaken / circle.seatsTotal) * 100));

                return (
                  <article
                    className="flex flex-col justify-between rounded-[22px] border border-line bg-white p-5 transition hover:border-[#cfd8e6] hover:shadow-[0_10px_26px_rgba(17,39,77,.05)]"
                    key={circle.id}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-xs font-bold ${circle.tone}`}>
                          {circle.mark}
                        </div>
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <span className="rounded-full bg-[#f4f6fa] px-2.5 py-1 text-[10px] font-semibold text-muted">
                            {circle.subject}
                          </span>
                          <span className="rounded-full border border-line px-2.5 py-1 text-[10px] font-semibold text-ink">
                            {circle.courseCode}
                          </span>
                        </div>
                      </div>

                      <h3 className="mt-4 font-display text-xl leading-snug text-ink">{circle.topic}</h3>
                      <p className="mt-1 text-xs text-muted">{circle.vibe} · Host: {circle.leaderName}</p>

                      <div className="mt-4 space-y-1.5 text-xs text-muted">
                        <p className="flex items-center gap-2 text-ink">
                          <PinIcon /> <span className="truncate font-medium">{circle.location}</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <ClockIcon /> <span>{circle.when} · {circle.durationMinutes} min</span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 border-t border-line pt-4">
                      <div className="mb-3 flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-ink">
                          {circle.seatsTaken} of {circle.seatsTotal} studying
                        </span>
                        <span className="text-muted">
                          {isFull ? "Table full" : `${circle.seatsTotal - circle.seatsTaken} open`}
                        </span>
                      </div>
                      <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-[#eef2f8]">
                        <div
                          className={`h-full rounded-full transition-all ${isJoined ? "bg-[#55734d]" : "bg-[#bd795f]"}`}
                          style={{ width: `${fillPct}%` }}
                        />
                      </div>

                      <button
                        className={`h-10 w-full rounded-xl text-xs font-semibold transition ${
                          isJoined
                            ? "border border-[#55734d]/30 bg-[#eaf0e5] text-[#3c5735] hover:bg-[#dfe8d8]"
                            : isFull
                              ? "cursor-not-allowed border border-line bg-slate-50 text-muted"
                              : "border border-[#dce2ec] bg-white text-ink hover:border-ink hover:bg-ink hover:text-white"
                        }`}
                        disabled={isFull}
                        onClick={() => handleToggleSeat(circle)}
                        type="button"
                      >
                        {isJoined ? "Seat reserved · Leave" : isFull ? "Table full" : "Join this circle"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-[#d4dce9] bg-white p-10 text-center">
              <p className="font-display text-xl text-ink">No circles match those filters right now.</p>
              <p className="mt-1 text-sm text-muted">Reset your filters or start a new study table at your favorite campus spot.</p>
              <div className="mt-5 flex justify-center gap-3">
                <button
                  className="rounded-xl border border-line px-4 py-2 text-xs font-semibold text-ink hover:bg-slate-50"
                  onClick={() => {
                    setSubjectFilter("All subjects");
                    setSpotFilter("All spots");
                    setSearch("");
                  }}
                  type="button"
                >
                  Reset filters
                </button>
                <button
                  className="rounded-xl bg-ink px-4 py-2 text-xs font-semibold text-white hover:bg-ink-dark"
                  onClick={() => setHostModalOpen(true)}
                  type="button"
                >
                  + Host a circle
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Campus Places Showcase */}
        <section className="border-t border-line bg-white py-14 sm:py-16" id="campus-spots">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[.17em] text-[#bd795f]">Where students gather</p>
              <h2 className="mt-1.5 font-display text-3xl text-ink sm:text-[36px]">
                Every session anchors to a real place on campus
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Choose the study environment that fits your work today—select a place below to filter open circles there.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {CAMPUS_SPOTS.map((spot) => (
                <button
                  className="group flex flex-col justify-between rounded-[22px] border border-line bg-[#f9fafd] p-5 text-left transition hover:-translate-y-0.5 hover:border-[#c8d2e2] hover:bg-white hover:shadow-[0_10px_24px_rgba(17,39,77,.05)]"
                  key={spot.id}
                  onClick={() => handleSelectCampusSpot(spot)}
                  type="button"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${spot.accent}`}>
                        {spot.vibe}
                      </span>
                      <span className="text-[11px] font-semibold text-muted">{spot.activeCircles} active</span>
                    </div>
                    <h3 className="mt-4 font-display text-xl text-ink">{spot.name}</h3>
                    <p className="mt-1 text-xs font-medium text-[#8d6c5c]">{spot.zone}</p>
                    <p className="mt-2.5 text-xs leading-5 text-muted">{spot.description}</p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-line pt-3 text-xs font-semibold text-ink">
                    <span>Avg. {spot.typicalDuration}</span>
                    <span className="transition group-hover:translate-x-0.5">Filter circles →</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 sm:py-16" id="how-it-works">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[.17em] text-[#bd795f]">Simple by design</p>
              <h2 className="mt-2 font-display text-3xl leading-tight text-ink sm:text-[38px]">
                From an empty seat to a consistent study rhythm
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted sm:text-base">
                No endless messaging threads or awkward cold intros. Know who is studying what, where they are sitting on campus, and how long the session runs.
              </p>
              <div className="mt-6 rounded-2xl border border-line bg-[#ebeef6] p-5">
                <p className="font-display text-lg text-ink">“Small steps add up to big ideas.”</p>
                <p className="mt-1 text-xs text-muted">
                  Share a table with classmates in your department and keep each other moving through the semester.
                </p>
              </div>
            </div>

            <div className="grid gap-4">
              {HOW_IT_WORKS.map((item) => (
                <div className="flex gap-4 rounded-[22px] border border-line bg-white p-5 sm:p-6" key={item.step}>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#e8eef8] font-display text-base font-semibold text-ink">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="font-display text-xl text-ink">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-muted">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA Banner */}
        <section className="mx-auto max-w-[1280px] px-5 pb-16 sm:px-8">
          <div className="relative overflow-hidden rounded-[28px] bg-[#142f61] px-6 py-10 text-white shadow-[0_20px_50px_rgba(15,39,83,.18)] sm:px-12 sm:py-14">
            <ConcentricRings />
            <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#d5c5a8]">Ready for your next session?</p>
                <h2 className="mt-3 font-display text-3xl leading-tight sm:text-[42px]">
                  Your campus circle is already gathering.
                </h2>
                <p className="mt-3 text-sm leading-6 text-white/75 sm:text-base">
                  Sign up with your Campus ID to join tables around your university or host a study group for your next exam.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {initialUser ? (
                  <button
                    className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-ink transition hover:bg-[#e8eef8]"
                    onClick={() => setHostModalOpen(true)}
                    type="button"
                  >
                    + Host a study circle
                  </button>
                ) : (
                  <>
                    <Link
                      className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-ink transition hover:bg-[#e8eef8]"
                      href="/register"
                    >
                      Create your account →
                    </Link>
                    <Link
                      className="inline-flex h-12 items-center rounded-xl border border-white/25 px-5 text-sm font-semibold text-white transition hover:bg-white/10"
                      href="/login"
                    >
                      Sign in
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-white py-8">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-4 px-5 text-xs text-muted sm:flex-row sm:items-center sm:px-8">
          <div className="flex items-center gap-3">
            <Link className="flex items-center gap-2 text-ink no-underline" href="/">
              <CirqleMark />
              <span className="font-display text-xl font-semibold">cirqle</span>
            </Link>
            <span>·</span>
            <span>Built for students of the same university to study together in one place.</span>
          </div>
          <div className="flex items-center gap-5 font-semibold text-ink">
            <a className="hover:text-[#bd795f]" href="#live-circles">Live circles</a>
            <a className="hover:text-[#bd795f]" href="#campus-spots">Campus spots</a>
            <Link className="hover:text-[#bd795f]" href="/login">Sign in</Link>
            <Link className="hover:text-[#bd795f]" href="/register">Register</Link>
          </div>
        </div>
      </footer>

      {/* Host Study Circle Modal */}
      {hostModalOpen && (
        <div
          aria-labelledby="host-circle-title"
          aria-modal="true"
          className="fixed inset-0 z-50 grid place-items-center bg-[#071936]/55 p-4 backdrop-blur-xs"
          role="dialog"
        >
          <div className="w-full max-w-lg rounded-[26px] border border-line bg-white p-6 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#bd795f]">New campus table</p>
                <h2 className="mt-1 font-display text-2xl text-ink" id="host-circle-title">
                  Host a study circle
                </h2>
              </div>
              <button
                aria-label="Close modal"
                className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted hover:text-ink"
                onClick={() => setHostModalOpen(false)}
                type="button"
              >
                ✕
              </button>
            </div>

            <form className="mt-5 space-y-4" onSubmit={handleCreatePreviewCircle}>
              <label className="block text-xs font-semibold text-ink">
                Topic or session focus
                <input
                  className="mt-1.5 h-11 w-full rounded-xl border border-line px-3.5 text-sm font-normal outline-none focus:border-[#8095b8]"
                  name="topic"
                  placeholder="e.g., Operating Systems Lab 3 Prep"
                  required
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-ink">
                  Course code
                  <input
                    className="mt-1.5 h-11 w-full rounded-xl border border-line px-3.5 text-sm font-normal outline-none focus:border-[#8095b8]"
                    name="courseCode"
                    placeholder="CS-301"
                  />
                </label>

                <label className="block text-xs font-semibold text-ink">
                  Subject
                  <select
                    className="mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3 text-sm font-normal outline-none focus:border-[#8095b8]"
                    defaultValue="Computing"
                    name="subject"
                  >
                    {SUBJECT_FILTERS.filter((item) => item !== "All subjects").map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-ink">
                  Campus place
                  <select
                    className="mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3 text-sm font-normal outline-none focus:border-[#8095b8]"
                    defaultValue="Main Library"
                    name="campusZone"
                  >
                    {CAMPUS_SPOTS.map((spot) => (
                      <option key={spot.id} value={spot.name}>
                        {spot.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-xs font-semibold text-ink">
                  Duration (minutes)
                  <select
                    className="mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3 text-sm font-normal outline-none focus:border-[#8095b8]"
                    defaultValue="90"
                    name="duration"
                  >
                    <option value="60">60 min</option>
                    <option value="90">90 min</option>
                    <option value="120">120 min</option>
                  </select>
                </label>
              </div>

              <label className="block text-xs font-semibold text-ink">
                Start time
                <input
                  className="mt-1.5 h-11 w-full rounded-xl border border-line px-3.5 text-sm font-normal outline-none focus:border-[#8095b8]"
                  defaultValue="Tonight · 7:00 PM"
                  name="timeLabel"
                />
              </label>

              {!initialUser && (
                <p className="rounded-xl bg-[#f5f7fb] px-3.5 py-2.5 text-[11px] leading-5 text-muted">
                  You can preview your study circle on the board right now.{" "}
                  <Link className="font-semibold text-ink underline" href="/login">
                    Sign in
                  </Link>{" "}
                  with your Campus ID to publish live circles to your university.
                </p>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  className="h-11 rounded-xl border border-line px-4 text-xs font-semibold text-ink hover:bg-slate-50"
                  onClick={() => setHostModalOpen(false)}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="h-11 rounded-xl bg-ink px-5 text-xs font-semibold text-white hover:bg-ink-dark"
                  type="submit"
                >
                  Add to campus board
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
