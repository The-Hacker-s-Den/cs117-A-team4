// Cirqle (StudyCircle) Seed Data & State Store
// Aligned with CS-117 AoICT Report 1 (FR-01 through FR-12 & Flowcharts 1-2)

const STORAGE_KEY = 'cirqle_prototype_state_v2';

const DEFAULT_STATE = {
  currentRole: 'student', // 'student' | 'moderator' | 'tutor'
  activeNav: 'workspace', // 'workspace' | 'matchmaking' | 'tutoring' | 'profile'
  activeWorkspaceTab: 'schedule', // 'schedule' | 'chat' | 'resources' | 'qa'
  liveKickoffMode: false,
  onGroupWaitlist: false,
  onTutorWaitlist: false,

  userProfile: {
    name: 'Zainab Tariq',
    cmsId: '589102',
    semester: 'BESE-17A (SEECS)',
    gpaRange: '< 2.0 (Seeking Support)',
    courses: ['CS-117 AoICT', 'MATH-101 Calculus', 'CS-212 OOP'],
    needsHelpIn: ['CS-117 AoICT', 'MATH-101 Calculus'],
    studyStyle: 'Problem-Solving & Discussion',
    availability: ['Mon 16:00-18:00', 'Wed 16:00-18:00', 'Fri 14:00-16:00', 'Sat 11:00-13:00'],
    isPeerTutorApplicant: false,
    tutorExpertise: ['Python Basics', 'HTML/CSS'],
    tutorHours: ['Tue 15:00-17:00', 'Thu 15:00-17:00']
  },

  activeCircle: {
    id: 'circle-cs117-team4',
    name: 'CS-117 AoICT — Team 4 StudyCircle',
    course: 'CS-117 AoICT',
    competitionOrProject: 'Final Report & Working Prototype',
    finalDeadline: '2026-12-10',
    gpaDiversity: 'Cross-GPA Inclusive (1.8 – 3.8)',
    mandatoryReviewMeeting: {
      scheduled: true,
      date: '2026-12-08',
      time: '16:00 - 17:30',
      status: 'Confirmed by all 6 members',
      reminderScheduled: true
    },
    members: [
      { id: 'm1', name: 'Shaheer Ahmad Mirza', cmsId: '586378', role: 'Group Moderator', gpaRange: '3.4 - 3.8', style: 'Structured & Goal-Driven', availability: ['Mon 16:00-18:00', 'Wed 16:00-18:00', 'Fri 14:00-16:00'] },
      { id: 'm2', name: 'Abeera Ahsan', cmsId: '586533', role: 'Student', gpaRange: '3.0 - 3.4', style: 'Requirements & Analytical', availability: ['Mon 16:00-18:00', 'Wed 16:00-18:00', 'Sat 11:00-13:00'] },
      { id: 'm3', name: 'Hania Nauman', cmsId: '591944', role: 'Student', gpaRange: '2.5 - 3.0', style: 'Visual & Collaborative', availability: ['Mon 16:00-18:00', 'Wed 16:00-18:00', 'Fri 14:00-16:00'] },
      { id: 'm4', name: 'Rameen Arjmand', cmsId: '584654', role: 'Student', gpaRange: '2.0 - 2.5', style: 'Design & Diagramming', availability: ['Mon 16:00-18:00', 'Wed 16:00-18:00', 'Sat 11:00-13:00'] },
      { id: 'm5', name: 'Abdullah Anwar', cmsId: '588618', role: 'Student', gpaRange: '< 2.0', style: 'Hands-on Practice', availability: ['Mon 16:00-18:00', 'Fri 14:00-16:00'] },
      { id: 'm6', name: 'Diya Babar', cmsId: '622235', role: 'Student', gpaRange: '3.0 - 3.4', style: 'Prototype & Iterative', availability: ['Mon 16:00-18:00', 'Wed 16:00-18:00'] }
    ]
  },

  tasks: [
    {
      id: 't1',
      title: 'Kickoff & Role Alignment',
      assignee: 'Shaheer Ahmad Mirza',
      dueDate: '2026-11-30',
      status: 'completed',
      isMandatoryReview: false,
      urgentAlert: false,
      submissions: [
        { version: 'v1.0', fileName: 'kickoff_minutes_team4.pdf', uploadedBy: 'Shaheer Ahmad Mirza', timestamp: 'Nov 28, 18:20' }
      ]
    },
    {
      id: 't2',
      title: 'Requirements & User Stories (FR-01 to FR-12)',
      assignee: 'Abeera Ahsan',
      dueDate: '2026-12-01',
      status: 'in_progress',
      isMandatoryReview: false,
      urgentAlert: true,
      submissions: [
        { version: 'v1.0', fileName: 'functional_reqs_draft.docx', uploadedBy: 'Abeera Ahsan', timestamp: 'Nov 29, 10:15' }
      ]
    },
    {
      id: 't3',
      title: 'Matching & Scheduling Flowcharts',
      assignee: 'Rameen Arjmand',
      dueDate: '2026-12-03',
      status: 'in_progress',
      isMandatoryReview: false,
      urgentAlert: true,
      submissions: []
    },
    {
      id: 't4',
      title: 'Survey Data Analysis (Cross-GPA Need)',
      assignee: 'Abdullah Anwar',
      dueDate: '2026-12-05',
      status: 'pending',
      isMandatoryReview: false,
      urgentAlert: false,
      submissions: []
    },
    {
      id: 't5',
      title: 'Interactive Website Prototype Build',
      assignee: 'Diya Babar',
      dueDate: '2026-12-07',
      status: 'in_progress',
      isMandatoryReview: false,
      urgentAlert: false,
      submissions: [
        { version: 'v1.0', fileName: 'cirqle_wireframes_v1.fig', uploadedBy: 'Diya Babar', timestamp: 'Nov 29, 14:40' }
      ]
    },
    {
      id: 't6',
      title: 'Mandatory Final Review Meeting (FR-11)',
      assignee: 'All Members (Moderator Led)',
      dueDate: '2026-12-08',
      status: 'pending',
      isMandatoryReview: true,
      urgentAlert: false,
      submissions: []
    }
  ],

  matchRecommendations: [
    {
      id: 'rec-1',
      type: 'group',
      name: 'MATH-101 Calculus Exam Prep Circle',
      course: 'MATH-101 Calculus',
      project: 'Midterm & Integration Problem Sets',
      openSlots: 2,
      totalSlots: 5,
      gpaRange: '1.7 – 3.6 (Cross-GPA)',
      matchScore: 94,
      sharedTimes: ['Mon 16:00-18:00', 'Wed 16:00-18:00'],
      moderator: 'Bilal Siddiqui (3.6 GPA)',
      style: 'Problem-Solving & Discussion',
      status: 'recommended' // 'recommended' | 'invited' | 'joined'
    },
    {
      id: 'rec-2',
      type: 'group',
      name: 'CS-212 OOP Lab & Project Squad',
      course: 'CS-212 OOP',
      project: 'C++ Class Hierarchy & Smart Pointers',
      openSlots: 1,
      totalSlots: 4,
      gpaRange: '1.9 – 3.5 (Cross-GPA)',
      matchScore: 88,
      sharedTimes: ['Fri 14:00-16:00', 'Sat 11:00-13:00'],
      moderator: 'Sanaullah Khan (3.5 GPA)',
      style: 'Hands-on Coding',
      status: 'invited'
    },
    {
      id: 'rec-3',
      type: 'group',
      name: 'NUST ICPC Competitive Programming',
      course: 'Competition',
      project: 'ICPC Regional Qualifier',
      openSlots: 2,
      totalSlots: 3,
      gpaRange: '2.1 – 3.9 (Cross-GPA)',
      matchScore: 81,
      sharedTimes: ['Sat 11:00-13:00'],
      moderator: 'Omar Farooq (3.9 GPA)',
      style: 'Algorithmic Drills',
      status: 'recommended'
    }
  ],

  peerTutors: [
    {
      id: 'pt-2',
      name: 'Ayesha Mahmood',
      department: 'SEECS (Junior, 3.75 GPA)',
      expertise: ['MATH-101 Calculus', 'Linear Algebra', 'Exam Prep'],
      availableSlots: ['Mon 17:00-18:00', 'Thu 16:00-17:00'],
      rating: '4.8',
      sessionsCompleted: 19,
      matchScore: 91,
      bio: 'Step-by-step problem walkthroughs without judgment. Focus on past-paper mastery.'
    },
    {
      id: 'pt-3',
      name: 'Usman Tariq',
      department: 'SEECS (Senior, 3.82 GPA)',
      expertise: ['CS-212 OOP', 'C++', 'Data Structures'],
      availableSlots: ['Fri 15:00-16:00', 'Sat 12:00-13:00'],
      rating: '4.9',
      sessionsCompleted: 34,
      matchScore: 85,
      bio: 'Live debugging and OOP architecture mentoring for lab assignments and competitions.'
    }
  ],

  chatChannels: {
    'general-study': [
      { id: 'c1', sender: 'Shaheer Ahmad Mirza', role: 'Group Moderator', time: '14:10', text: 'Welcome to the distraction-free workspace! Remember our goal: everyone learns together regardless of GPA. Let’s finalize FR-01 through FR-12 today.' },
      { id: 'c2', sender: 'Abeera Ahsan', role: 'Student', time: '14:14', text: 'Uploaded v1.0 of the functional requirements draft to Task #2. Could someone double-check FR-07 deadline escalation wording?' },
      { id: 'c3', sender: 'Usman Tariq', role: 'Peer Tutor', time: '14:18', text: 'I pinned a clean IEEE-style SRS template in the Resource Repository tab so you don’t have to scroll through chat for it.' },
      { id: 'c4', sender: 'Abdullah Anwar', role: 'Student', time: '14:22', text: 'Super helpful, thanks! Also, our survey shows 50% of students struggled to find study partners and 72.2% prefer a variety of skills in a group.' }
    ],
    'milestone-sync': [
      { id: 'c5', sender: 'Shaheer Ahmad Mirza', role: 'Group Moderator', time: '15:00', text: 'Mandatory Final Review Meeting (FR-11) is locked for Dec 8, 16:00–17:30 — that was the best common slot across all members.' },
      { id: 'c6', sender: 'Diya Babar', role: 'Student', time: '15:05', text: 'Confirmed! Working on interactive prototype screens for Smart Matchmaking and Tutor Booking now.' }
    ]
  },

  resources: [
    {
      id: 'res-1',
      title: 'IEEE Software Requirements Specification (SRS) Template',
      category: 'Requirements & Docs',
      type: 'PDF Guide',
      uploadedBy: 'Usman Tariq (Peer Tutor)',
      pinned: true,
      date: 'Nov 28, 2026',
      summary: 'Structured template for FR-01 to FR-12 with priority tags and acceptance criteria.'
    },
    {
      id: 'res-2',
      title: 'CS-117 AoICT Lecture 6–9 Condensed Notes',
      category: 'Lecture Notes',
      type: 'Markdown / Notes',
      uploadedBy: 'Usman Tariq (Peer Tutor)',
      pinned: true,
      date: 'Nov 27, 2026',
      summary: 'Key concepts for software lifecycle, flowcharts, and collaborative tooling.'
    },
    {
      id: 'res-3',
      title: 'MATH-101 Integration & Series Cheat Sheet',
      category: 'Exam Prep',
      type: 'Formula Sheet',
      uploadedBy: 'Ayesha Mahmood (Peer Tutor)',
      pinned: false,
      date: 'Nov 26, 2026',
      summary: 'Common substitution patterns and convergence tests for struggling students.'
    },
    {
      id: 'res-4',
      title: 'Survey Results: Cross-GPA Study Group Demand (N=18)',
      category: 'Research Data',
      type: 'Dataset',
      uploadedBy: 'Abdullah Anwar (Data Lead)',
      pinned: false,
      date: 'Nov 29, 2026',
      summary: '50% had trouble finding partners; 76.47% never used a dedicated study app; 72.2% want mixed-skill groups.'
    }
  ],

  qaThreads: [
    {
      id: 'qa-1',
      student: 'Abdullah Anwar',
      subject: 'CS-117 AoICT',
      question: 'In Flowchart 1, what happens when no compatible study group has open slots?',
      time: '2 hours ago',
      status: 'Answered',
      answer: 'The student is notified and given the option to join the Group Waiting List. As soon as a group’s availability or slot opens up, Cirqle notifies them automatically.',
      answeredBy: 'Usman Tariq (Peer Tutor)'
    },
    {
      id: 'qa-2',
      student: 'Zainab Tariq',
      subject: 'MATH-101 Calculus',
      question: 'How do I tell whether to use integration by parts vs. partial fractions on rational functions?',
      time: '35 mins ago',
      status: 'Open',
      answer: '',
      answeredBy: ''
    }
  ],

  tutorBookings: [
    {
      id: 'bk-1',
      student: 'Zainab Tariq',
      tutor: 'Usman Tariq',
      subject: 'CS-117 AoICT — Flowchart & FR Review',
      slot: 'Wed 16:00-17:00',
      status: 'Pending', // 'Pending' | 'Approved' | 'Declined'
      note: 'Need 1-on-1 help reviewing our matching algorithm logic.'
    },
    {
      id: 'bk-2',
      student: 'Abdullah Anwar',
      tutor: 'Usman Tariq',
      subject: 'Survey Chart & Data Interpretation',
      slot: 'Tue 15:00-16:00',
      status: 'Approved',
      note: 'Quick check on pie chart percentages and comparison table.'
    }
  ],

  notifications: [
    {
      id: 'n1',
      targetRole: 'student',
      type: 'escalation',
      title: 'Deadline Escalation Alert (FR-07)',
      message: 'Task "Requirements & User Stories" is due Dec 1 and is still in progress.',
      time: '10m ago',
      unread: true
    },
    {
      id: 'n2',
      targetRole: 'moderator',
      type: 'completion',
      title: 'Task Completed (FR-06)',
      message: 'Shaheer Ahmad Mirza marked "Kickoff & Role Alignment" as complete with v1.0 attached.',
      time: '1h ago',
      unread: true
    },
    {
      id: 'n3',
      targetRole: 'all',
      type: 'reminder',
      title: 'Automated Session Reminder',
      message: 'Mandatory Final Review Meeting (FR-11) confirmed for Dec 8, 16:00–17:30.',
      time: '2h ago',
      unread: false
    },
    {
      id: 'n4',
      targetRole: 'tutor',
      type: 'booking',
      title: 'New 1-on-1 Session Request (FR-10)',
      message: 'Zainab Tariq requested a mentoring session for Wed 16:00-17:00.',
      time: '25m ago',
      unread: true
    }
  ]
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    return JSON.parse(raw);
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  return structuredClone(DEFAULT_STATE);
}
