export type StudySubject = "Computing" | "Math" | "Sciences" | "Engineering" | "Humanities";

export interface HomeUser {
  cmsId: string;
  firstName: string;
  lastName?: string;
  email: string;
  department?: string | null;
}

export interface StudyCircleItem {
  id: string;
  topic: string;
  subject: StudySubject;
  courseCode: string;
  when: string;
  durationMinutes: number;
  location: string;
  campusZone: string;
  leaderName: string;
  seatsTaken: number;
  seatsTotal: number;
  mark: string;
  tone: string;
  vibe: string;
  isLiveFromDb?: boolean;
}

export interface CampusSpot {
  id: string;
  name: string;
  zone: string;
  vibe: string;
  description: string;
  activeCircles: number;
  typicalDuration: string;
  accent: string;
}

export const SUBJECT_FILTERS: readonly ("All subjects" | StudySubject)[] = [
  "All subjects",
  "Computing",
  "Math",
  "Sciences",
  "Engineering",
  "Humanities",
];

export const SUBJECT_TONES: Record<StudySubject, { markBg: string }> = {
  Computing: { markBg: "bg-[#f4e9e2] text-[#a36b4c]" },
  Math: { markBg: "bg-[#e9eafb] text-[#5e5fa8]" },
  Sciences: { markBg: "bg-[#eaf0e5] text-[#55734d]" },
  Engineering: { markBg: "bg-[#e8eef8] text-[#17366e]" },
  Humanities: { markBg: "bg-[#f6ede5] text-[#8d6c5c]" },
};

export const CAMPUS_SPOTS: CampusSpot[] = [
  {
    id: "main-library",
    name: "Main Library",
    zone: "3rd Floor Quiet & Group Tables",
    vibe: "Focused prep",
    description: "Long wooden tables near the windows for problem sets, exam review, and quiet accountability.",
    activeCircles: 6,
    typicalDuration: "90–120 min",
    accent: "bg-[#e8eef8] text-ink",
  },
  {
    id: "cs-lab-204",
    name: "CS Lab 204",
    zone: "Computing & Systems Wing",
    vibe: "Pair coding",
    description: "Whiteboards, power outlets, and dual monitors for algorithms, labs, and capstone sprints.",
    activeCircles: 4,
    typicalDuration: "60–90 min",
    accent: "bg-[#f4e9e2] text-[#a36b4c]",
  },
  {
    id: "student-cafe",
    name: "Student Café",
    zone: "Central Courtyard",
    vibe: "Discussion",
    description: "Warm, relaxed tables for seminar readings, organic chemistry flashcards, and peer Q&A.",
    activeCircles: 3,
    typicalDuration: "60 min",
    accent: "bg-[#eaf0e5] text-[#55734d]",
  },
  {
    id: "engineering-atrium",
    name: "Engineering Atrium",
    zone: "Block B · Level 2",
    vibe: "Collaborative",
    description: "Open study pods built for circuit analysis, CAD walkthroughs, and group calculations.",
    activeCircles: 3,
    typicalDuration: "90 min",
    accent: "bg-[#e9eafb] text-[#5e5fa8]",
  },
];

export const DEFAULT_CAMPUS_CIRCLES: StudyCircleItem[] = [
  {
    id: "circle-calc-2",
    topic: "Calculus II & Problem Set Crew",
    subject: "Math",
    courseCode: "MATH-202",
    when: "Tonight · 8:00 PM",
    durationMinutes: 90,
    location: "Main Library · 3rd Floor",
    campusZone: "Main Library",
    leaderName: "Ayesha K.",
    seatsTaken: 4,
    seatsTotal: 6,
    mark: "C2",
    tone: SUBJECT_TONES.Math.markBg,
    vibe: "Quiet problem-solving",
  },
  {
    id: "circle-dsa",
    topic: "Data Structures & Trees Lab",
    subject: "Computing",
    courseCode: "CS-214",
    when: "Today · 5:30 PM",
    durationMinutes: 90,
    location: "CS Lab 204 · Whiteboard Bay",
    campusZone: "CS Lab 204",
    leaderName: "Hamza R.",
    seatsTaken: 5,
    seatsTotal: 6,
    mark: "DS",
    tone: SUBJECT_TONES.Computing.markBg,
    vibe: "Pair debugging",
  },
  {
    id: "circle-ochem",
    topic: "Organic Chemistry Mechanisms",
    subject: "Sciences",
    courseCode: "CHEM-205",
    when: "Tomorrow · 4:00 PM",
    durationMinutes: 60,
    location: "Student Café · Corner Booth",
    campusZone: "Student Café",
    leaderName: "Zara M.",
    seatsTaken: 3,
    seatsTotal: 5,
    mark: "OC",
    tone: SUBJECT_TONES.Sciences.markBg,
    vibe: "Flashcards & Q&A",
  },
  {
    id: "circle-circuits",
    topic: "Digital Logic & Circuit Analysis",
    subject: "Engineering",
    courseCode: "EE-112",
    when: "Tomorrow · 6:30 PM",
    durationMinutes: 120,
    location: "Engineering Atrium · Pod B",
    campusZone: "Engineering Atrium",
    leaderName: "Bilal S.",
    seatsTaken: 3,
    seatsTotal: 6,
    mark: "DL",
    tone: SUBJECT_TONES.Engineering.markBg,
    vibe: "Past-paper sprint",
  },
  {
    id: "circle-linalg",
    topic: "Linear Algebra Midterm Prep",
    subject: "Math",
    courseCode: "MATH-210",
    when: "Saturday · 11:00 AM",
    durationMinutes: 90,
    location: "Main Library · North Wing",
    campusZone: "Main Library",
    leaderName: "Sana T.",
    seatsTaken: 2,
    seatsTotal: 5,
    mark: "LA",
    tone: SUBJECT_TONES.Math.markBg,
    vibe: "Concept walkthrough",
  },
  {
    id: "circle-ethics",
    topic: "Tech Ethics & Seminar Reading",
    subject: "Humanities",
    courseCode: "HUM-301",
    when: "Sunday · 2:00 PM",
    durationMinutes: 60,
    location: "Student Café · Terrace",
    campusZone: "Student Café",
    leaderName: "Omar N.",
    seatsTaken: 3,
    seatsTotal: 6,
    mark: "TE",
    tone: SUBJECT_TONES.Humanities.markBg,
    vibe: "Open discussion",
  },
];

export function makeInitials(text: string): string {
  const words = text
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "CQ";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function inferSubjectFromTopic(topic: string): StudySubject {
  const lower = topic.toLowerCase();
  if (/(data|algo|code|os|system|db|web|software|cs|comput|python|java)/.test(lower)) {
    return "Computing";
  }
  if (/(calc|algebra|math|stat|prob|diff|geometry)/.test(lower)) {
    return "Math";
  }
  if (/(chem|bio|phys|lab|science|neuro)/.test(lower)) {
    return "Sciences";
  }
  if (/(circuit|logic|mech|civil|elec|eng|thermo)/.test(lower)) {
    return "Engineering";
  }
  return "Humanities";
}
