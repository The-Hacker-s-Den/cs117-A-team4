// Cirqle (StudyCircle) Interactive Prototype Logic
let state = loadState();
let activeChannel = 'general-study';
let authUser = null;

const ALL_TIME_SLOTS = [
  'Mon 16:00-18:00',
  'Tue 15:00-17:00',
  'Wed 16:00-18:00',
  'Thu 15:00-17:00',
  'Fri 14:00-16:00',
  'Sat 11:00-13:00',
  'Sun 18:00-20:00'
];

function persistAndRender() {
  saveState(state);
  render();
}

function showToast(message) {
  const container = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3800);
}

function addNotification({ targetRole, type, title, message }) {
  state.notifications.unshift({
    id: 'n-' + Date.now(),
    targetRole,
    type,
    title,
    message,
    time: 'Just now',
    unread: true
  });
}

function openModal(title, bodyHtml) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = bodyHtml;
  document.getElementById('modalOverlay').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.add('hidden');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getCommonSlots(members) {
  const counts = {};
  members.forEach((m) => {
    (m.availability || []).forEach((slot) => {
      counts[slot] = (counts[slot] || 0) + 1;
    });
  });
  return Object.entries(counts)
    .map(([slot, count]) => ({ slot, count }))
    .sort((a, b) => b.count - a.count);
}

function renderTopbarAndSidebar() {
  document.querySelectorAll('.role-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.role === state.currentRole);
  });

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === state.activeNav);
  });

  const visibleNotifs = state.notifications.filter(
    (n) => n.targetRole === 'all' || n.targetRole === state.currentRole
  );
  const unreadCount = visibleNotifs.filter((n) => n.unread).length;
  const badge = document.getElementById('notifCount');
  badge.textContent = unreadCount;
  badge.classList.toggle('empty', unreadCount === 0);

  const notifList = document.getElementById('notifList');
  notifList.innerHTML = visibleNotifs.length
    ? visibleNotifs
        .map(
          (n) => `
      <div class="notif-item ${n.unread ? 'unread' : ''}">
        <div class="notif-item-title">
          <span>${escapeHtml(n.title)}</span>
          <span class="notif-time">${escapeHtml(n.time)}</span>
        </div>
        <div>${escapeHtml(n.message)}</div>
      </div>`
        )
        .join('')
    : '<div class="notif-item">No notifications for this role.</div>';

  document.getElementById('sidebarCircleName').textContent = state.activeCircle.name;
  document.getElementById('sidebarGpaBadge').textContent = state.activeCircle.gpaDiversity;
  document.getElementById('sidebarDeadline').textContent = `Final Deadline: ${state.activeCircle.finalDeadline}`;
  document.getElementById('sidebarMembers').innerHTML = state.activeCircle.members
    .map((m) => {
      const init = m.name[0].toUpperCase();
      return `<span class="avatar-chip" title="${escapeHtml(m.role)} (${escapeHtml(m.gpaRange)})"><span class="avatar-dot">${escapeHtml(init)}</span>${escapeHtml(m.name.split(' ')[0])}</span>`;
    })
    .join('');

  renderAuthArea();
}

function renderWorkspace() {
  const role = state.currentRole;
  const tab = state.activeWorkspaceTab;
  const urgentTasks = state.tasks.filter((t) => t.status !== 'completed' && t.urgentAlert);
  const completedCount = state.tasks.filter((t) => t.status === 'completed').length;

  const pct = state.tasks.length ? Math.round((completedCount / state.tasks.length) * 100) : 0;
  let html = `
    <div class="workspace-hero">
      <div class="hero-top">
        <div>
          <h1 class="page-title">${escapeHtml(state.activeCircle.name)}</h1>
          <p class="page-subtitle">
            ${escapeHtml(state.activeCircle.competitionOrProject)} •
            <span class="badge-pill">${escapeHtml(state.activeCircle.gpaDiversity)}</span>
          </p>
        </div>
        <div class="task-actions">
          ${
            role === 'moderator'
              ? `<button class="btn btn-primary" id="btnPromptSchedule">⚡ Generate Schedule (FR-04)</button>
                 <button class="btn ${state.liveKickoffMode ? 'btn-teal' : 'btn-ghost'}" id="btnToggleKickoff">
                   ${state.liveKickoffMode ? '✓ Live Kickoff Editing ON' : '✎ Live Kickoff Mode (FR-05)'}
                 </button>`
              : ''
          }
        </div>
      </div>
      <div class="hero-stats">
        <div class="hero-stat">
          <div class="hero-stat-label">Milestone Progress</div>
          <div class="hero-stat-val">${completedCount} / ${state.tasks.length} Done (${pct}%)</div>
        </div>
        <div class="hero-stat">
          <div class="hero-stat-label">Circle Members</div>
          <div class="hero-stat-val">${state.activeCircle.members.length} Active (Cross-GPA)</div>
        </div>
        <div class="hero-stat">
          <div class="hero-stat-label">Mandatory Review (FR-11)</div>
          <div class="hero-stat-val">${escapeHtml(state.activeCircle.mandatoryReviewMeeting.date)} • ${escapeHtml(state.activeCircle.mandatoryReviewMeeting.time)}</div>
        </div>
      </div>
      <div class="progress-bar-wrap" title="${completedCount} of ${state.tasks.length} milestones completed">
        <div class="progress-bar-fill" style="width: ${pct}%"></div>
      </div>
    </div>
  `;

  if (urgentTasks.length > 0 && role === 'student') {
    html += `
      <div class="banner banner-warn">
        <div>
          <strong>⚠ Deadline Escalation Alert (FR-07):</strong>
          ${urgentTasks.length} incomplete task(s) approaching deadline (${urgentTasks.map((t) => escapeHtml(t.title)).join(', ')}).
        </div>
        <span class="tag tag-amber">Action Needed</span>
      </div>
    `;
  }

  html += `
    <div class="tabs">
      <button class="tab-btn ${tab === 'schedule' ? 'active' : ''}" data-wtab="schedule">📅 Schedule & Deliverables</button>
      <button class="tab-btn ${tab === 'chat' ? 'active' : ''}" data-wtab="chat">💬 Distraction-Free Chat (FR-08)</button>
      <button class="tab-btn ${tab === 'resources' ? 'active' : ''}" data-wtab="resources">📌 Resource Repository (FR-09)</button>
      <button class="tab-btn ${tab === 'qa' ? 'active' : ''}" data-wtab="qa">🙋 Tutor Q&A & 1-on-1 (FR-10)</button>
    </div>
  `;

  if (tab === 'schedule') {
    html += renderScheduleTab(role);
  } else if (tab === 'chat') {
    html += renderChatTab();
  } else if (tab === 'resources') {
    html += renderResourcesTab(role);
  } else if (tab === 'qa') {
    html += renderQaTab(role);
  }

  return html;
}

function renderScheduleTab(role) {
  const review = state.activeCircle.mandatoryReviewMeeting;
  const commonSlots = getCommonSlots(state.activeCircle.members);
  const bestSlot = commonSlots[0] ? `${commonSlots[0].slot} (${commonSlots[0].count}/${state.activeCircle.members.length} members)` : 'No overlap';

  let html = `
    <div class="banner banner-info">
      <div>
        <strong>Mandatory Final Review Meeting (FR-11):</strong>
        ${review.scheduled ? `${escapeHtml(review.date)} • ${escapeHtml(review.time)} (${escapeHtml(review.status)})` : 'Not scheduled yet'}
        <div style="font-size:0.78rem; color:#334155; margin-top:2px;">
          Smart Scheduler Best Common Slot (Flowchart 2): <strong>${escapeHtml(bestSlot)}</strong> • Automated Reminders: ${review.reminderScheduled ? 'Active' : 'Off'}
        </div>
      </div>
      ${
        role === 'moderator'
          ? `<button class="btn btn-primary btn-sm" id="btnSmartMeeting">Smart Reschedule</button>`
          : `<span class="tag tag-blue">Enforced Pre-Deadline</span>`
      }
    </div>
  `;

  if (role === 'moderator' && state.liveKickoffMode) {
    html += `
      <div class="card" style="margin-bottom:16px; border-color:#2f6fed;">
        <div class="card-header">
          <h3 class="card-title">Live Kickoff Task Assignment (FR-05)</h3>
          <span class="tag tag-blue">Moderator Controls</span>
        </div>
        <form id="addTaskForm" class="form-row">
          <div class="form-group">
            <label>Task Title</label>
            <input type="text" id="newTaskTitle" placeholder="e.g., Draft Flowchart 2" required />
          </div>
          <div class="form-group">
            <label>Assign To</label>
            <select id="newTaskAssignee">
              ${state.activeCircle.members.map((m) => `<option value="${escapeHtml(m.name)}">${escapeHtml(m.name)} (${escapeHtml(m.role)})</option>`).join('')}
            </select>
          </div>
          <div class="form-group" style="max-width:160px;">
            <label>Due Date</label>
            <input type="date" id="newTaskDue" value="2026-12-06" required />
          </div>
          <button type="submit" class="btn btn-primary">+ Assign Task</button>
        </form>
      </div>
    `;
  }

  html += `<div class="task-list">`;
  state.tasks.forEach((t) => {
    const classes = [
      'task-item',
      t.isMandatoryReview ? 'mandatory' : '',
      t.urgentAlert && t.status !== 'completed' ? 'urgent' : '',
      t.status === 'completed' ? 'completed' : ''
    ]
      .filter(Boolean)
      .join(' ');

    html += `
      <div class="${classes}">
        <div style="flex:1;">
          <div class="task-title">
            ${escapeHtml(t.title)}
            ${t.isMandatoryReview ? '<span class="tag tag-blue">Mandatory FR-11</span>' : ''}
            ${t.urgentAlert && t.status !== 'completed' ? '<span class="tag tag-amber">Deadline Escalation FR-07</span>' : ''}
            ${t.status === 'completed' ? '<span class="tag tag-teal">Completed</span>' : ''}
          </div>
          <div class="task-meta">
            <span>👤 ${escapeHtml(t.assignee)}</span>
            <span>📅 Due: ${escapeHtml(t.dueDate)}</span>
            <span>📎 ${t.submissions.length} versioned file(s)</span>
          </div>
          ${
            t.submissions.length
              ? `<div class="submission-list">
                  ${t.submissions
                    .map((s) => `<span class="submission-chip"><strong>${escapeHtml(s.version)}</strong> ${escapeHtml(s.fileName)} • ${escapeHtml(s.uploadedBy)}</span>`)
                    .join('')}
                 </div>`
              : ''
          }
        </div>
        <div class="task-actions">
          <button class="btn btn-outline btn-sm" data-attach-task="${t.id}">📎 Attach File (FR-12)</button>
          ${
            t.status !== 'completed'
              ? `<button class="btn btn-teal btn-sm" data-complete-task="${t.id}">✓ Mark Complete</button>`
              : ''
          }
        </div>
      </div>
    `;
  });
  html += `</div>`;
  return html;
}

function renderChatTab() {
  const messages = state.chatChannels[activeChannel] || [];
  return `
    <div class="banner banner-success">
      <div><strong>Distraction-Free Environment (FR-08):</strong> Academic channels only — no gaming statuses, memes, or social feeds.</div>
      <span class="tag tag-teal">Focus Mode Active</span>
    </div>
    <div class="chat-layout">
      <div class="channel-list">
        <div class="sidebar-card-title">Study Channels</div>
        <button class="channel-btn ${activeChannel === 'general-study' ? 'active' : ''}" data-channel="general-study"># general-study</button>
        <button class="channel-btn ${activeChannel === 'milestone-sync' ? 'active' : ''}" data-channel="milestone-sync"># milestone-sync</button>
      </div>
      <div class="chat-box">
        <div class="chat-messages" id="chatMessages">
          ${messages
            .map(
              (m) => `
            <div class="chat-msg">
              <div class="chat-msg-head">
                <strong>${escapeHtml(m.sender)}</strong>
                <span class="tag tag-slate">${escapeHtml(m.role)}</span>
                <span class="notif-time">${escapeHtml(m.time)}</span>
              </div>
              <div>${escapeHtml(m.text)}</div>
            </div>`
            )
            .join('')}
        </div>
        <form id="chatForm" class="chat-input-row">
          <input type="text" id="chatInput" placeholder="Send an academic update to #${escapeHtml(activeChannel)}..." required />
          <button type="submit" class="btn btn-primary">Send</button>
        </form>
      </div>
    </div>
  `;
}

function renderResourcesTab(role) {
  const sorted = [...state.resources].sort((a, b) => Number(b.pinned) - Number(a.pinned));
  let html = `
    <div class="page-header" style="margin-bottom:12px;">
      <div>
        <h3 style="margin:0;">Curated Study & Research Repository (FR-09)</h3>
        <p class="page-subtitle">Organized separately from chat so students never have to scroll through messages for notes.</p>
      </div>
      ${
        role === 'tutor' || role === 'moderator'
          ? `<button class="btn btn-primary" id="btnAddResource">+ Upload & Pin Resource</button>`
          : `<span class="tag tag-slate">Peer Tutors & Moderators can pin materials</span>`
      }
    </div>
    <div class="grid-2">
  `;

  sorted.forEach((r) => {
    html += `
      <div class="card">
        <div class="card-header">
          <span class="tag ${r.pinned ? 'tag-blue' : 'tag-slate'}">${r.pinned ? '📌 Pinned' : escapeHtml(r.category)}</span>
          <span class="notif-time">${escapeHtml(r.date)}</span>
        </div>
        <h4 style="margin:0 0 6px;">${escapeHtml(r.title)}</h4>
        <p style="margin:0 0 10px; font-size:0.84rem; color:#475569;">${escapeHtml(r.summary)}</p>
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.78rem; color:#64748b;">
          <span>By ${escapeHtml(r.uploadedBy)} • ${escapeHtml(r.type)}</span>
          ${
            role === 'tutor' || role === 'moderator'
              ? `<button class="link-btn" data-toggle-pin="${r.id}">${r.pinned ? 'Unpin' : 'Pin to Top'}</button>`
              : ''
          }
        </div>
      </div>
    `;
  });

  html += `</div>`;
  return html;
}

function renderQaTab(role) {
  return `
    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Ask a Peer Tutor (FR-10)</h3>
          <span class="tag tag-blue">Text Q&A</span>
        </div>
        <form id="qaForm" style="display:flex; flex-direction:column; gap:10px; margin-bottom:16px;">
          <div class="form-group">
            <label>Subject / Course</label>
            <input type="text" id="qaSubject" value="CS-117 AoICT" required />
          </div>
          <div class="form-group">
            <label>Your Question</label>
            <textarea id="qaQuestion" rows="2" placeholder="Ask a concept or assignment question..." required></textarea>
          </div>
          <button type="submit" class="btn btn-primary">Post Question to Tutor</button>
        </form>

        <div style="display:flex; flex-direction:column; gap:10px;">
          ${state.qaThreads
            .map(
              (q) => `
            <div style="border:1px solid #e2e8f0; border-radius:8px; padding:10px;">
              <div style="display:flex; justify-content:space-between; font-size:0.78rem; margin-bottom:4px;">
                <strong>${escapeHtml(q.student)} • ${escapeHtml(q.subject)}</strong>
                <span class="tag ${q.status === 'Answered' ? 'tag-teal' : 'tag-amber'}">${escapeHtml(q.status)}</span>
              </div>
              <div style="font-size:0.86rem; margin-bottom:6px;">${escapeHtml(q.question)}</div>
              ${
                q.answer
                  ? `<div style="background:#f0fdf4; padding:8px; border-radius:6px; font-size:0.82rem;">
                       <strong>${escapeHtml(q.answeredBy)}:</strong> ${escapeHtml(q.answer)}
                     </div>`
                  : role === 'tutor'
                  ? `<button class="btn btn-teal btn-sm" data-answer-qa="${q.id}">Reply as Peer Tutor</button>`
                  : `<div style="font-size:0.76rem; color:#64748b;">Waiting for Peer Tutor response...</div>`
              }
            </div>`
            )
            .join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">1-on-1 Mentoring Requests (FR-10)</h3>
          <span class="tag tag-teal">${state.tutorBookings.length} Requests</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${state.tutorBookings
            .map(
              (b) => `
            <div style="border:1px solid #e2e8f0; border-radius:8px; padding:12px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                <strong>${escapeHtml(b.subject)}</strong>
                <span class="tag ${b.status === 'Approved' ? 'tag-teal' : b.status === 'Declined' ? 'tag-red' : 'tag-amber'}">${escapeHtml(b.status)}</span>
              </div>
              <div style="font-size:0.8rem; color:#475569;">
                Student: ${escapeHtml(b.student)} • Tutor: ${escapeHtml(b.tutor)}<br/>
                Slot: <strong>${escapeHtml(b.slot)}</strong><br/>
                Note: ${escapeHtml(b.note)}
              </div>
              ${
                role === 'tutor' && b.status === 'Pending'
                  ? `<div class="task-actions" style="margin-top:8px;">
                       <button class="btn btn-teal btn-sm" data-booking-action="Approved" data-booking-id="${b.id}">Approve</button>
                       <button class="btn btn-danger btn-sm" data-booking-action="Declined" data-booking-id="${b.id}">Decline</button>
                     </div>`
                  : ''
              }
            </div>`
            )
            .join('')}
        </div>
        <div style="margin-top:12px;">
          <button class="btn btn-outline btn-sm" id="btnGoTutoring">Browse All Peer Tutors →</button>
        </div>
      </div>
    </div>
  `;
}

function renderMatchmaking() {
  const profile = state.userProfile;
  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">Smart Matchmaking & Study Circle Formation (FR-01)</h1>
        <p class="page-subtitle">
          Matching for <strong>${escapeHtml(profile.name)}</strong> (${escapeHtml(profile.gpaRange)}) •
          Courses: ${profile.courses.map((c) => escapeHtml(c)).join(', ')}
        </p>
      </div>
      <button class="btn btn-outline" id="btnToggleGroupWaitlist">
        ${state.onGroupWaitlist ? '✓ On Group Waiting List' : '+ Join Group Waiting List'}
      </button>
    </div>

    <div class="banner banner-info">
      <div>
        <strong>Cross-GPA Inclusive Algorithm:</strong> Cirqle pairs students across GPA ranges (&lt; 2.0 to &gt; 3.0) based on shared courses, open group slots, study style, and overlapping availability.
      </div>
      <span class="tag tag-blue">Flowchart 1</span>
    </div>

    <div class="grid-3">
      ${state.matchRecommendations
        .map(
          (rec) => `
        <div class="card">
          <div class="card-header">
            <span class="tag tag-teal">${rec.matchScore}% Match</span>
            <span class="tag tag-blue">${rec.openSlots} open slot(s)</span>
          </div>
          <h3 style="margin:0 0 6px; font-size:1.02rem;">${escapeHtml(rec.name)}</h3>
          <div style="font-size:0.82rem; color:#475569; margin-bottom:10px;">
            <div><strong>Course:</strong> ${escapeHtml(rec.course)}</div>
            <div><strong>Project:</strong> ${escapeHtml(rec.project)}</div>
            <div><strong>GPA Mix:</strong> ${escapeHtml(rec.gpaRange)}</div>
            <div><strong>Moderator:</strong> ${escapeHtml(rec.moderator)}</div>
            <div><strong>Shared Slots:</strong> ${rec.sharedTimes.map((s) => escapeHtml(s)).join(', ')}</div>
          </div>
          ${
            rec.status === 'joined'
              ? `<span class="tag tag-teal">✓ Joined Study Circle</span>`
              : rec.status === 'invited'
              ? `<button class="btn btn-teal btn-sm" data-join-rec="${rec.id}">Accept Circle Invitation</button>`
              : `<button class="btn btn-primary btn-sm" data-join-rec="${rec.id}">Request to Join</button>`
          }
        </div>`
        )
        .join('')}
    </div>
  `;
}

function renderTutoring() {
  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">Peer Tutor Matching & 1-on-1 Booking (FR-02, FR-10)</h1>
        <p class="page-subtitle">Skilled students mentor peers and groups who need 1-on-1 academic or competition support.</p>
      </div>
      <div class="task-actions">
        <button class="btn btn-outline" id="btnToggleTutorWaitlist">
          ${state.onTutorWaitlist ? '✓ On Tutor Waiting List' : '+ Join Tutor Waiting List'}
        </button>
        <button class="btn btn-navy" id="btnApplyTutor">Apply as Peer Tutor (US-02)</button>
      </div>
    </div>

    <div class="grid-3">
      ${state.peerTutors
        .map(
          (t) => `
        <div class="card">
          <div class="card-header">
            <span class="tag tag-teal">${t.matchScore}% Fit</span>
            <span class="tag tag-amber">★ ${escapeHtml(t.rating)} (${t.sessionsCompleted} sessions)</span>
          </div>
          <h3 style="margin:0 0 4px;">${escapeHtml(t.name)}</h3>
          <div style="font-size:0.78rem; color:#64748b; margin-bottom:8px;">${escapeHtml(t.department)}</div>
          <p style="font-size:0.83rem; color:#334155; margin:0 0 10px;">${escapeHtml(t.bio)}</p>
          <div style="margin-bottom:10px;">
            ${t.expertise.map((e) => `<span class="tag tag-blue" style="margin:2px;">${escapeHtml(e)}</span>`).join('')}
          </div>
          <div style="font-size:0.78rem; color:#475569; margin-bottom:10px;">
            <strong>Available:</strong> ${t.availableSlots.map((s) => escapeHtml(s)).join(', ')}
          </div>
          <button class="btn btn-primary btn-sm" data-book-tutor="${t.id}">Book 1-on-1 Session</button>
        </div>`
        )
        .join('')}
    </div>
  `;
}

function renderProfile() {
  const p = state.userProfile;
  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">My Student Profile & Availability</h1>
        <p class="page-subtitle">Cirqle uses your courses, GPA range, study style, and availability for Smart Matchmaking & Session Scheduling.</p>
      </div>
    </div>
    <div class="card" style="max-width:760px;">
      <form id="profileForm" style="display:flex; flex-direction:column; gap:14px;">
        <div class="form-row">
          <div class="form-group">
            <label>Full Name</label>
            <input type="text" id="profName" value="${escapeHtml(p.name)}" required />
          </div>
          <div class="form-group">
            <label>CMS ID</label>
            <input type="text" id="profCms" value="${escapeHtml(p.cmsId)}" required />
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>GPA Range (Used for Cross-GPA Inclusive Matching)</label>
            <select id="profGpa">
              <option ${p.gpaRange.includes('< 2.0') ? 'selected' : ''}>< 2.0 (Seeking Support)</option>
              <option ${p.gpaRange.includes('2.0 - 2.5') ? 'selected' : ''}>2.0 - 2.5</option>
              <option ${p.gpaRange.includes('2.5 - 3.0') ? 'selected' : ''}>2.5 - 3.0</option>
              <option ${p.gpaRange.includes('> 3.0') ? 'selected' : ''}>> 3.0 (Can Support Peers)</option>
            </select>
          </div>
          <div class="form-group">
            <label>Preferred Study Style</label>
            <input type="text" id="profStyle" value="${escapeHtml(p.studyStyle)}" required />
          </div>
        </div>
        <div class="form-group">
          <label>Courses (comma-separated)</label>
          <input type="text" id="profCourses" value="${escapeHtml(p.courses.join(', '))}" required />
        </div>
        <div class="form-group">
          <label>Weekly Availability Slots (click to toggle)</label>
          <div class="slot-grid">
            ${ALL_TIME_SLOTS.map((slot) => {
              const selected = p.availability.includes(slot);
              return `<button type="button" class="slot-pill ${selected ? 'selected' : ''}" data-toggle-slot="${escapeHtml(slot)}">${escapeHtml(slot)}</button>`;
            }).join('')}
          </div>
        </div>
        <div>
          <button type="submit" class="btn btn-primary">Save Profile & Refresh Matches</button>
        </div>
      </form>
    </div>
  `;
}

function render() {
  renderTopbarAndSidebar();
  const main = document.getElementById('mainContent');
  if (state.activeNav === 'workspace') {
    main.innerHTML = renderWorkspace();
  } else if (state.activeNav === 'matchmaking') {
    main.innerHTML = renderMatchmaking();
  } else if (state.activeNav === 'tutoring') {
    main.innerHTML = renderTutoring();
  } else if (state.activeNav === 'profile') {
    main.innerHTML = renderProfile();
  }
  bindDynamicEvents();
}

function bindDynamicEvents() {
  // Workspace tabs
  document.querySelectorAll('[data-wtab]').forEach((btn) => {
    btn.onclick = () => {
      state.activeWorkspaceTab = btn.dataset.wtab;
      persistAndRender();
    };
  });

  // Moderator: Prompt Schedule Generator (FR-04)
  const btnPrompt = document.getElementById('btnPromptSchedule');
  if (btnPrompt) {
    btnPrompt.onclick = () => {
      openModal(
        'Generate Draft Schedule (FR-04)',
        `<form id="promptScheduleForm" style="display:flex; flex-direction:column; gap:12px;">
          <div class="form-group">
            <label>Final Submission Deadline</label>
            <input type="date" id="genDeadline" value="${escapeHtml(state.activeCircle.finalDeadline)}" required />
          </div>
          <p style="font-size:0.82rem; color:#475569; margin:0;">
            Cirqle will automatically generate a structured milestone template ending with a Mandatory Final Review Meeting (FR-11) 2 days before the deadline.
          </p>
          <button type="submit" class="btn btn-primary">Generate Schedule</button>
        </form>`
      );
      document.getElementById('promptScheduleForm').onsubmit = (e) => {
        e.preventDefault();
        const deadlineStr = document.getElementById('genDeadline').value;
        const d = new Date(deadlineStr + 'T00:00:00');
        const fmt = (offsetDays) => {
          const copy = new Date(d);
          copy.setDate(copy.getDate() + offsetDays);
          return copy.toISOString().slice(0, 10);
        };
        state.activeCircle.finalDeadline = deadlineStr;
        state.activeCircle.mandatoryReviewMeeting.date = fmt(-2);
        state.tasks = [
          { id: 't-' + Date.now() + '1', title: 'Kickoff & Role Alignment', assignee: 'Shaheer Ahmad Mirza', dueDate: fmt(-9), status: 'completed', isMandatoryReview: false, urgentAlert: false, submissions: [] },
          { id: 't-' + Date.now() + '2', title: 'Requirements & User Stories', assignee: 'Abeera Ahsan', dueDate: fmt(-7), status: 'in_progress', isMandatoryReview: false, urgentAlert: true, submissions: [] },
          { id: 't-' + Date.now() + '3', title: 'Core Prototype / Draft Build', assignee: 'Diya Babar', dueDate: fmt(-4), status: 'pending', isMandatoryReview: false, urgentAlert: false, submissions: [] },
          { id: 't-' + Date.now() + '4', title: 'Mandatory Final Review Meeting (FR-11)', assignee: 'All Members (Moderator Led)', dueDate: fmt(-2), status: 'pending', isMandatoryReview: true, urgentAlert: false, submissions: [] },
          { id: 't-' + Date.now() + '5', title: 'Final Deliverable Submission', assignee: 'Shaheer Ahmad Mirza', dueDate: fmt(0), status: 'pending', isMandatoryReview: false, urgentAlert: false, submissions: [] }
        ];
        closeModal();
        showToast('Draft schedule generated from deadline ' + deadlineStr);
        persistAndRender();
      };
    };
  }

  // Moderator: Toggle Live Kickoff Mode (FR-05)
  const btnKickoff = document.getElementById('btnToggleKickoff');
  if (btnKickoff) {
    btnKickoff.onclick = () => {
      state.liveKickoffMode = !state.liveKickoffMode;
      persistAndRender();
    };
  }

  // Add Task Form (FR-05)
  const addTaskForm = document.getElementById('addTaskForm');
  if (addTaskForm) {
    addTaskForm.onsubmit = (e) => {
      e.preventDefault();
      state.tasks.push({
        id: 't-' + Date.now(),
        title: document.getElementById('newTaskTitle').value.trim(),
        assignee: document.getElementById('newTaskAssignee').value,
        dueDate: document.getElementById('newTaskDue').value,
        status: 'in_progress',
        isMandatoryReview: false,
        urgentAlert: false,
        submissions: []
      });
      showToast('Task assigned during live kickoff!');
      persistAndRender();
    };
  }

  // Smart Meeting Rescheduler (Flowchart 2)
  const btnSmartMeeting = document.getElementById('btnSmartMeeting');
  if (btnSmartMeeting) {
    btnSmartMeeting.onclick = () => {
      const slots = getCommonSlots(state.activeCircle.members);
      openModal(
        'Smart Session Scheduler (Flowchart 2)',
        `<p style="font-size:0.84rem; margin-top:0;">Cirqle compared all ${state.activeCircle.members.length} members' availability and ranked the best common slots:</p>
         <div style="display:flex; flex-direction:column; gap:8px;">
           ${slots
             .slice(0, 4)
             .map(
               (s) => `
             <button class="btn btn-outline" data-pick-meeting="${escapeHtml(s.slot)}">
               ${escapeHtml(s.slot)} — ${s.count}/${state.activeCircle.members.length} members available
             </button>`
             )
             .join('')}
         </div>`
      );
      document.querySelectorAll('[data-pick-meeting]').forEach((b) => {
        b.onclick = () => {
          state.activeCircle.mandatoryReviewMeeting.time = b.dataset.pickMeeting;
          state.activeCircle.mandatoryReviewMeeting.status = 'Confirmed & Automated Reminders Set';
          addNotification({
            targetRole: 'all',
            type: 'reminder',
            title: 'Mandatory Review Meeting Updated',
            message: `Rescheduled to ${state.activeCircle.mandatoryReviewMeeting.date} (${b.dataset.pickMeeting}).`
          });
          closeModal();
          showToast('Meeting confirmed & reminders scheduled!');
          persistAndRender();
        };
      });
    };
  }

  // Complete Task (FR-06)
  document.querySelectorAll('[data-complete-task]').forEach((btn) => {
    btn.onclick = () => {
      const task = state.tasks.find((t) => t.id === btn.dataset.completeTask);
      if (!task) return;
      task.status = 'completed';
      task.urgentAlert = false;
      addNotification({
        targetRole: 'moderator',
        type: 'completion',
        title: 'Task Completed (FR-06)',
        message: `${task.assignee} completed "${task.title}".`
      });
      showToast(`"${task.title}" marked complete! Moderator notified.`);
      persistAndRender();
    };
  });

  // Attach Versioned File (FR-12)
  document.querySelectorAll('[data-attach-task]').forEach((btn) => {
    btn.onclick = () => {
      const task = state.tasks.find((t) => t.id === btn.dataset.attachTask);
      if (!task) return;
      const nextVer = `v${task.submissions.length + 1}.0`;
      openModal(
        `Attach Deliverable (${nextVer})`,
        `<form id="attachForm" style="display:flex; flex-direction:column; gap:12px;">
          <div class="form-group">
            <label>Deliverable File Name</label>
            <input type="text" id="deliverableName" value="${escapeHtml(task.title.toLowerCase().replace(/[^a-z0-9]+/g, '_'))}_${nextVer}.pdf" required />
          </div>
          <button type="submit" class="btn btn-primary">Upload ${nextVer} to Task</button>
        </form>`
      );
      document.getElementById('attachForm').onsubmit = (e) => {
        e.preventDefault();
        task.submissions.push({
          version: nextVer,
          fileName: document.getElementById('deliverableName').value.trim(),
          uploadedBy: state.userProfile.name,
          timestamp: 'Just now'
        });
        closeModal();
        showToast(`Uploaded ${nextVer} to "${task.title}"`);
        persistAndRender();
      };
    };
  });

  // Chat channels & send
  document.querySelectorAll('[data-channel]').forEach((btn) => {
    btn.onclick = () => {
      activeChannel = btn.dataset.channel;
      render();
    };
  });

  const chatForm = document.getElementById('chatForm');
  if (chatForm) {
    chatForm.onsubmit = (e) => {
      e.preventDefault();
      const input = document.getElementById('chatInput');
      const text = input.value.trim();
      if (!text) return;
      const roleLabel =
        state.currentRole === 'moderator'
          ? 'Group Moderator'
          : state.currentRole === 'tutor'
          ? 'Peer Tutor'
          : 'Student';
      state.chatChannels[activeChannel].push({
        id: 'c-' + Date.now(),
        sender: state.userProfile.name,
        role: roleLabel,
        time: new Date().toTimeString().slice(0, 5),
        text
      });
      persistAndRender();
    };
  }

  // Resources (FR-09)
  const btnAddRes = document.getElementById('btnAddResource');
  if (btnAddRes) {
    btnAddRes.onclick = () => {
      openModal(
        'Upload & Pin Study Material (FR-09)',
        `<form id="addResForm" style="display:flex; flex-direction:column; gap:10px;">
          <div class="form-group"><label>Title</label><input id="resTitle" required placeholder="e.g., Week 8 Past Paper Solutions" /></div>
          <div class="form-group"><label>Category</label><input id="resCat" value="Exam Prep" required /></div>
          <div class="form-group"><label>Summary</label><textarea id="resSummary" rows="2" required></textarea></div>
          <button type="submit" class="btn btn-primary">Upload & Pin</button>
        </form>`
      );
      document.getElementById('addResForm').onsubmit = (e) => {
        e.preventDefault();
        state.resources.unshift({
          id: 'res-' + Date.now(),
          title: document.getElementById('resTitle').value.trim(),
          category: document.getElementById('resCat').value.trim(),
          type: 'Curated Note',
          uploadedBy: `${state.userProfile.name} (${state.currentRole})`,
          pinned: true,
          date: 'Nov 29, 2026',
          summary: document.getElementById('resSummary').value.trim()
        });
        closeModal();
        showToast('Resource pinned to repository!');
        persistAndRender();
      };
    };
  }

  document.querySelectorAll('[data-toggle-pin]').forEach((btn) => {
    btn.onclick = () => {
      const res = state.resources.find((r) => r.id === btn.dataset.togglePin);
      if (res) {
        res.pinned = !res.pinned;
        persistAndRender();
      }
    };
  });

  // Q&A & Bookings (FR-10)
  const qaForm = document.getElementById('qaForm');
  if (qaForm) {
    qaForm.onsubmit = (e) => {
      e.preventDefault();
      state.qaThreads.unshift({
        id: 'qa-' + Date.now(),
        student: state.userProfile.name,
        subject: document.getElementById('qaSubject').value.trim(),
        question: document.getElementById('qaQuestion').value.trim(),
        time: 'Just now',
        status: 'Open',
        answer: '',
        answeredBy: ''
      });
      showToast('Question posted to Peer Tutor!');
      persistAndRender();
    };
  }

  document.querySelectorAll('[data-answer-qa]').forEach((btn) => {
    btn.onclick = () => {
      const q = state.qaThreads.find((item) => item.id === btn.dataset.answerQa);
      if (!q) return;
      openModal(
        'Answer Student Question',
        `<form id="ansQaForm" style="display:flex; flex-direction:column; gap:10px;">
          <div style="font-size:0.84rem; color:#475569;">${escapeHtml(q.question)}</div>
          <textarea id="ansText" rows="3" required placeholder="Write clear mentoring guidance..."></textarea>
          <button type="submit" class="btn btn-teal">Post Answer</button>
        </form>`
      );
      document.getElementById('ansQaForm').onsubmit = (e) => {
        e.preventDefault();
        q.answer = document.getElementById('ansText').value.trim();
        q.status = 'Answered';
        q.answeredBy = `${state.userProfile.name} (Peer Tutor)`;
        closeModal();
        showToast('Answer posted!');
        persistAndRender();
      };
    };
  });

  document.querySelectorAll('[data-booking-action]').forEach((btn) => {
    btn.onclick = () => {
      const bk = state.tutorBookings.find((b) => b.id === btn.dataset.bookingId);
      if (!bk) return;
      bk.status = btn.dataset.bookingAction;
      addNotification({
        targetRole: 'student',
        type: 'booking',
        title: `1-on-1 Session ${bk.status}`,
        message: `${bk.tutor} ${bk.status.toLowerCase()} your session for ${bk.slot}.`
      });
      showToast(`Booking ${bk.status.toLowerCase()}!`);
      persistAndRender();
    };
  });

  const btnGoTutoring = document.getElementById('btnGoTutoring');
  if (btnGoTutoring) {
    btnGoTutoring.onclick = () => {
      state.activeNav = 'tutoring';
      persistAndRender();
    };
  }

  // Matchmaking actions
  document.querySelectorAll('[data-join-rec]').forEach((btn) => {
    btn.onclick = () => {
      const rec = state.matchRecommendations.find((r) => r.id === btn.dataset.joinRec);
      if (!rec) return;
      rec.status = 'joined';
      rec.openSlots = Math.max(0, rec.openSlots - 1);
      showToast(`Joined "${rec.name}"!`);
      persistAndRender();
    };
  });

  const btnGroupWait = document.getElementById('btnToggleGroupWaitlist');
  if (btnGroupWait) {
    btnGroupWait.onclick = () => {
      state.onGroupWaitlist = !state.onGroupWaitlist;
      showToast(state.onGroupWaitlist ? 'Added to Group Waiting List' : 'Removed from Group Waiting List');
      persistAndRender();
    };
  }

  // Tutoring page actions
  const btnTutorWait = document.getElementById('btnToggleTutorWaitlist');
  if (btnTutorWait) {
    btnTutorWait.onclick = () => {
      state.onTutorWaitlist = !state.onTutorWaitlist;
      showToast(state.onTutorWaitlist ? 'Added to Tutor Waiting List' : 'Removed from Tutor Waiting List');
      persistAndRender();
    };
  }

  const btnApplyTutor = document.getElementById('btnApplyTutor');
  if (btnApplyTutor) {
    btnApplyTutor.onclick = () => {
      openModal(
        'Apply as Peer Tutor (FR-02, US-02)',
        `<form id="applyTutorForm" style="display:flex; flex-direction:column; gap:10px;">
          <div class="form-group"><label>Subjects / Competitions</label><input id="tutExp" value="CS-117 AoICT, Python" required /></div>
          <div class="form-group"><label>Available Slot</label><input id="tutSlot" value="Thu 15:00-16:00" required /></div>
          <div class="form-group"><label>Mentoring Bio</label><textarea id="tutBio" rows="2" required>Happy to help students build confidence across GPA ranges.</textarea></div>
          <button type="submit" class="btn btn-primary">Submit Peer Tutor Application</button>
        </form>`
      );
      document.getElementById('applyTutorForm').onsubmit = (e) => {
        e.preventDefault();
        state.peerTutors.unshift({
          id: 'pt-' + Date.now(),
          name: state.userProfile.name,
          department: state.userProfile.semester,
          expertise: document.getElementById('tutExp').value.split(',').map((s) => s.trim()),
          availableSlots: [document.getElementById('tutSlot').value.trim()],
          rating: 'New',
          sessionsCompleted: 0,
          matchScore: 95,
          bio: document.getElementById('tutBio').value.trim()
        });
        closeModal();
        showToast('Peer Tutor profile published!');
        persistAndRender();
      };
    };
  }

  document.querySelectorAll('[data-book-tutor]').forEach((btn) => {
    btn.onclick = () => {
      const tutor = state.peerTutors.find((t) => t.id === btn.dataset.bookTutor);
      if (!tutor) return;
      openModal(
        `Book 1-on-1 Session with ${tutor.name}`,
        `<form id="bookForm" style="display:flex; flex-direction:column; gap:10px;">
          <div class="form-group">
            <label>Select Available Slot</label>
            <select id="bookSlot">
              ${tutor.availableSlots.map((s) => `<option>${escapeHtml(s)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group"><label>Topic / Doubt</label><input id="bookTopic" required placeholder="e.g., Assignment 2 walkthrough" /></div>
          <button type="submit" class="btn btn-primary">Send 1-on-1 Request</button>
        </form>`
      );
      document.getElementById('bookForm').onsubmit = (e) => {
        e.preventDefault();
        state.tutorBookings.unshift({
          id: 'bk-' + Date.now(),
          student: state.userProfile.name,
          tutor: tutor.name,
          subject: document.getElementById('bookTopic').value.trim(),
          slot: document.getElementById('bookSlot').value,
          status: 'Pending',
          note: 'Requested via Peer Tutor Directory'
        });
        addNotification({
          targetRole: 'tutor',
          type: 'booking',
          title: 'New 1-on-1 Session Request',
          message: `${state.userProfile.name} requested ${document.getElementById('bookSlot').value}.`
        });
        closeModal();
        showToast(`1-on-1 request sent to ${tutor.name}!`);
        persistAndRender();
      };
    };
  });

  // Profile form
  document.querySelectorAll('[data-toggle-slot]').forEach((btn) => {
    btn.onclick = () => {
      const slot = btn.dataset.toggleSlot;
      const idx = state.userProfile.availability.indexOf(slot);
      if (idx >= 0) state.userProfile.availability.splice(idx, 1);
      else state.userProfile.availability.push(slot);
      persistAndRender();
    };
  });

  const profileForm = document.getElementById('profileForm');
  if (profileForm) {
    profileForm.onsubmit = (e) => {
      e.preventDefault();
      state.userProfile.name = document.getElementById('profName').value.trim();
      state.userProfile.cmsId = document.getElementById('profCms').value.trim();
      state.userProfile.gpaRange = document.getElementById('profGpa').value;
      state.userProfile.studyStyle = document.getElementById('profStyle').value.trim();
      state.userProfile.courses = document
        .getElementById('profCourses')
        .value.split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      showToast('Profile & availability updated!');
      persistAndRender();
    };
  }
}

// Static shell event listeners
document.querySelectorAll('.role-btn').forEach((btn) => {
  btn.onclick = () => {
    state.currentRole = btn.dataset.role;
    showToast(`Switched to ${btn.textContent} view`);
    persistAndRender();
  };
});

document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.onclick = () => {
    state.activeNav = btn.dataset.nav;
    persistAndRender();
  };
});

document.getElementById('notifBtn').onclick = () => {
  document.getElementById('notifPanel').classList.toggle('hidden');
};

document.getElementById('markAllReadBtn').onclick = () => {
  state.notifications.forEach((n) => (n.unread = false));
  persistAndRender();
};

document.getElementById('resetDemoBtn').onclick = () => {
  state = resetState();
  showToast('Demo data reset to defaults.');
  render();
};

document.getElementById('modalCloseBtn').onclick = closeModal;
document.getElementById('modalOverlay').onclick = (e) => {
  if (e.target.id === 'modalOverlay') closeModal();
};

function applyAuthUser(user) {
  authUser = user;
  if (user) {
    state.userProfile.name = user.name;
    state.userProfile.cmsId = user.cmsId || state.userProfile.cmsId;
    state.userProfile.gpaRange = user.gpaRange || state.userProfile.gpaRange;
    state.userProfile.courses = user.courses && user.courses.length ? user.courses : state.userProfile.courses;
    state.userProfile.studyStyle = user.studyStyle || state.userProfile.studyStyle;
    if (user.role) state.currentRole = user.role;
    saveState(state);
  }
}

function renderAuthArea() {
  const el = document.getElementById('authArea');
  if (!el) return;
  if (authUser) {
    const initials = authUser.name
      .split(' ')
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
    el.innerHTML = `
      <div class="account-pill">
        <span class="account-avatar">${escapeHtml(initials)}</span>
        <span>${escapeHtml(authUser.name.split(' ')[0])}</span>
        <button id="btnLogout" class="btn-ghost btn-sm" style="padding:2px 8px; font-size:0.72rem;">Log Out</button>
      </div>
    `;
    document.getElementById('btnLogout').onclick = async () => {
      await fetch('/api/logout', { method: 'POST' });
      authUser = null;
      showToast('Logged out.');
      render();
    };
  } else {
    el.innerHTML = `<button id="btnOpenAuth" class="btn btn-primary btn-sm">Sign In / Create Account</button>`;
    document.getElementById('btnOpenAuth').onclick = () => openAuthModal('login');
  }
}

function openAuthModal(defaultTab = 'login') {
  let activeTab = defaultTab;

  function renderModalContent(errorMsg = '') {
    const isLogin = activeTab === 'login';
    openModal(
      isLogin ? 'Welcome Back to Cirqle' : 'Create Your Cirqle Account',
      `
        <div class="auth-tabs">
          <button type="button" class="auth-tab ${isLogin ? 'active' : ''}" id="tabLogin">Log In</button>
          <button type="button" class="auth-tab ${!isLogin ? 'active' : ''}" id="tabSignup">Create Account</button>
        </div>
        ${errorMsg ? `<div class="auth-error">${escapeHtml(errorMsg)}</div>` : ''}
        ${
          isLogin
            ? `<form id="authLoginForm" style="display:flex; flex-direction:column; gap:12px;">
                 <div class="form-group">
                   <label>University Email</label>
                   <input type="email" id="loginEmail" placeholder="zainab@seecs.edu.pk" required />
                 </div>
                 <div class="form-group">
                   <label>Password</label>
                   <input type="password" id="loginPassword" placeholder="Enter your password" required />
                 </div>
                 <button type="submit" class="btn btn-primary">Log In</button>
               </form>
               <div class="auth-demo-box">
                 <span>Demo account: <strong>zainab@seecs.edu.pk</strong> / <code>cirqle123</code></span>
                 <button type="button" class="link-btn" id="btnFillDemo">Auto-fill Demo</button>
               </div>`
            : `<form id="authSignupForm" style="display:flex; flex-direction:column; gap:10px;">
                 <div class="form-row">
                   <div class="form-group">
                     <label>Full Name</label>
                     <input type="text" id="signName" placeholder="e.g., Ali Hassan" required />
                   </div>
                   <div class="form-group" style="max-width:140px;">
                     <label>CMS ID</label>
                     <input type="text" id="signCms" placeholder="589102" required />
                   </div>
                 </div>
                 <div class="form-group">
                   <label>University Email</label>
                   <input type="email" id="signEmail" placeholder="ali@seecs.edu.pk" required />
                 </div>
                 <div class="form-group">
                   <label>Password (min 6 characters)</label>
                   <input type="password" id="signPassword" minlength="6" placeholder="Create a strong password" required />
                 </div>
                 <div class="form-row">
                   <div class="form-group">
                     <label>Role</label>
                     <select id="signRole">
                       <option value="student">Student</option>
                       <option value="moderator">Group Moderator</option>
                       <option value="tutor">Peer Tutor</option>
                     </select>
                   </div>
                   <div class="form-group">
                     <label>GPA Range</label>
                     <select id="signGpa">
                       <option>&lt; 2.0 (Seeking Support)</option>
                       <option>2.0 - 2.5</option>
                       <option>2.5 - 3.0</option>
                       <option>&gt; 3.0 (Can Support Peers)</option>
                     </select>
                   </div>
                 </div>
                 <div class="form-group">
                   <label>Courses (comma-separated)</label>
                   <input type="text" id="signCourses" value="CS-117 AoICT, MATH-101 Calculus" required />
                 </div>
                 <button type="submit" class="btn btn-primary">Create Account</button>
               </form>`
        }
      `
    );

    document.getElementById('tabLogin').onclick = () => {
      activeTab = 'login';
      renderModalContent();
    };
    document.getElementById('tabSignup').onclick = () => {
      activeTab = 'signup';
      renderModalContent();
    };

    const fillDemo = document.getElementById('btnFillDemo');
    if (fillDemo) {
      fillDemo.onclick = () => {
        document.getElementById('loginEmail').value = 'zainab@seecs.edu.pk';
        document.getElementById('loginPassword').value = 'cirqle123';
      };
    }

    const loginForm = document.getElementById('authLoginForm');
    if (loginForm) {
      loginForm.onsubmit = async (e) => {
        e.preventDefault();
        const res = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: document.getElementById('loginEmail').value.trim(),
            password: document.getElementById('loginPassword').value
          })
        });
        const data = await res.json();
        if (!res.ok) return renderModalContent(data.error || 'Login failed.');
        applyAuthUser(data.user);
        closeModal();
        showToast(`Welcome back, ${data.user.name}!`);
        render();
      };
    }

    const signupForm = document.getElementById('authSignupForm');
    if (signupForm) {
      signupForm.onsubmit = async (e) => {
        e.preventDefault();
        const res = await fetch('/api/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: document.getElementById('signName').value.trim(),
            cmsId: document.getElementById('signCms').value.trim(),
            email: document.getElementById('signEmail').value.trim(),
            password: document.getElementById('signPassword').value,
            role: document.getElementById('signRole').value,
            gpaRange: document.getElementById('signGpa').value,
            courses: document
              .getElementById('signCourses')
              .value.split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          })
        });
        const data = await res.json();
        if (!res.ok) return renderModalContent(data.error || 'Sign up failed.');
        applyAuthUser(data.user);
        closeModal();
        showToast(`Account created! Welcome, ${data.user.name}.`);
        render();
      };
    }
  }

  renderModalContent();
}

async function initApp() {
  try {
    const res = await fetch('/api/me');
    const data = await res.json();
    if (data.user) applyAuthUser(data.user);
  } catch {
    // offline fallback
  }
  render();
}

initApp();
