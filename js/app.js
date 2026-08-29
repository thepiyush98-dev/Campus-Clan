/**
 * ============================================================================
 * CAMPUS CLAN - CORE APPLICATION LOGIC (app.js)
 * ============================================================================
 * Features:
 * 1. 1 Student = 1 Clan Max Rule
 * 2. In-Clan Chat Privacy & Access Approval
 * 3. Interactive Recruitment Management (Select Specific Skills/Roles)
 * 4. Leave Clan with Mandatory Reason Logging
 * 5. Redesigned Clan Roster Cards
 * 6. Expanded Multi-Disciplinary Degrees & Domains
 * 7. Nexus Knights Developers Section
 * ============================================================================
 */

// Global State
let currentActiveFilter = "All";
let searchQuery = "";
let activeTab = "discover";
let currentViewingClanId = null;

// Recruitment Manager Tags State
let recruitmentRolesList = [];

// Initialize on DOM Ready
document.addEventListener("DOMContentLoaded", () => {
  StorageService.init();
  initLoadingScreen();
  renderUserProfileNav();
  renderClans();
  renderCompetitions();
  renderDevelopersCredits();
  setupEventListeners();
});

/* -------------------------------------------------------------------------- */
/* 1. LOADING SCREEN                                                          */
/* -------------------------------------------------------------------------- */
function initLoadingScreen() {
  const loadingScreen = document.getElementById("loading-screen");
  const loadingBar = document.getElementById("loading-bar-fill");
  if (!loadingScreen) return;

  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.floor(Math.random() * 30) + 20;
    if (progress > 100) progress = 100;
    if (loadingBar) loadingBar.style.width = progress + "%";

    if (progress >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        loadingScreen.classList.add("hidden");
        const user = StorageService.getUser();
        showToast("Welcome!", `Logged in as ${user.name}`, "success");
      }, 300);
    }
  }, 150);
}

/* -------------------------------------------------------------------------- */
/* 2. NAVBAR PROFILE & NOTIFICATIONS                                          */
/* -------------------------------------------------------------------------- */
function renderUserProfileNav() {
  const user = StorageService.getUser();
  const avatarEl = document.getElementById("nav-user-avatar");
  const nameEl = document.getElementById("nav-user-name");
  const notifBadgeEl = document.getElementById("nav-notif-count");

  if (avatarEl) avatarEl.src = user.avatar;
  if (nameEl) nameEl.textContent = user.name.split(" ")[0];

  const unreadCount = StorageService.getNotifications().filter(n => !n.isRead).length;
  if (notifBadgeEl) {
    notifBadgeEl.textContent = unreadCount;
    notifBadgeEl.style.display = unreadCount > 0 ? "flex" : "none";
  }
}

/* -------------------------------------------------------------------------- */
/* 3. CLAN RECOMMENDATIONS & SMART MATCHING                                   */
/* -------------------------------------------------------------------------- */
function calculateMatchScore(studentSkills, clanTechStack) {
  if (!studentSkills || !studentSkills.length || !clanTechStack || !clanTechStack.length) {
    return 65;
  }
  const normalizedSkills = studentSkills.map(s => s.toLowerCase().trim());
  let matched = 0;

  clanTechStack.forEach(tech => {
    const normTech = tech.toLowerCase().trim();
    if (normalizedSkills.some(s => s.includes(normTech) || normTech.includes(s))) {
      matched++;
    }
  });

  const percentage = Math.round((matched / clanTechStack.length) * 100);
  return Math.min(98, Math.max(50, percentage === 0 ? 55 : percentage + 20));
}

function renderClans() {
  const clansGrid = document.getElementById("clans-grid");
  if (!clansGrid) return;

  const user = StorageService.getUser();
  let clans = StorageService.getClans();

  // Tab Filtering (My Clans shows ONLY joined clans)
  if (activeTab === "my-clans") {
    clans = clans.filter(clan =>
      clan.members && clan.members.some(m => m.email.toLowerCase() === user.email.toLowerCase())
    );
  } else if (activeTab === "recruitment") {
    clans = clans.filter(clan => clan.isOpenForRecruitment);
  }

  // Category Pill Filter
  if (currentActiveFilter !== "All") {
    clans = clans.filter(clan =>
      clan.category.toLowerCase().includes(currentActiveFilter.toLowerCase()) ||
      clan.techStack.some(t => t.toLowerCase().includes(currentActiveFilter.toLowerCase()))
    );
  }

  // Search Filter
  if (searchQuery.trim() !== "") {
    const q = searchQuery.toLowerCase().trim();
    clans = clans.filter(clan =>
      clan.name.toLowerCase().includes(q) ||
      clan.tagline.toLowerCase().includes(q) ||
      clan.category.toLowerCase().includes(q) ||
      clan.techStack.some(t => t.toLowerCase().includes(q))
    );
  }

  const scoredClans = clans.map(clan => ({
    ...clan,
    matchScore: calculateMatchScore(user.skills, clan.techStack)
  }));

  scoredClans.sort((a, b) => b.matchScore - a.matchScore);

  if (scoredClans.length === 0) {
    clansGrid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 48px 20px; background: #FFFFFF; border-radius: 20px; border: 1px dashed var(--border-light);">
        <div style="font-size: 2.5rem; margin-bottom: 10px;">🔍</div>
        <h3 style="font-size: 1.2rem; font-weight: 800; color: var(--text-dark-primary); margin-bottom: 6px;">No Clans Found</h3>
        <p style="color: var(--text-dark-muted); font-size: 0.88rem; max-width: 400px; margin: 0 auto 16px;">
          ${activeTab === 'my-clans' ? 'You have not joined any clan yet. Explore clans and send a request or create your own!' : 'Try adjusting your filter or create a new multi-disciplinary clan!'}
        </p>
        <button class="btn btn-primary" onclick="openCreateClanModal()">
          <i class="fas fa-plus"></i> Create New Clan
        </button>
      </div>
    `;
    return;
  }

  clansGrid.innerHTML = scoredClans.map(clan => {
    const isUserMember = clan.members.some(m => m.email.toLowerCase() === user.email.toLowerCase());
    const hasPendingRequest = clan.joinRequests && clan.joinRequests.some(r => r.applicantEmail.toLowerCase() === user.email.toLowerCase());
    const trophyCount = clan.trophies ? clan.trophies.length : 0;

    return `
      <div class="clan-card">
        <div>
          <!-- Header -->
          <div class="clan-card-header">
            <div class="clan-avatar-box" style="background: ${clan.themeGradient || 'linear-gradient(135deg, #6366F1, #F97316)'};">
              ${clan.logoUrl ? `<img src="${clan.logoUrl}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 14px;">` : (clan.initials || clan.name.substring(0, 2).toUpperCase())}
            </div>
            <div class="clan-meta">
              <div class="clan-name-row">
                <span class="clan-name">${clan.name}</span>
                ${trophyCount > 0 ? `<span title="${trophyCount} Trophy won" style="font-size: 0.88rem;">🏆</span>` : ''}
              </div>
              <span class="clan-category-badge">${clan.category}</span>
              <div>
                <span class="match-score-pill">
                  <i class="fas fa-bolt"></i> ${clan.matchScore}% Match
                </span>
              </div>
            </div>
          </div>

          <!-- Tagline -->
          <p class="clan-tagline">${clan.tagline}</p>

          <!-- Tech Stack Tags -->
          <div class="tech-stack-list">
            ${clan.techStack.slice(0, 4).map(tech => `<span class="tech-tag">${tech}</span>`).join('')}
            ${clan.techStack.length > 4 ? `<span class="tech-tag">+${clan.techStack.length - 4}</span>` : ''}
          </div>
        </div>

        <!-- Footer Stats & Actions -->
        <div>
          <div class="clan-card-stats">
            <div style="display: flex; align-items: center; gap: 6px;">
              <i class="fas fa-users" style="color: var(--primary-purple);"></i>
              <span>${clan.members.length} Members</span>
            </div>
            <div>
              ${clan.isOpenForRecruitment ?
                `<span style="color: var(--primary-orange); font-weight: 700;"><i class="fas fa-bullhorn"></i> Recruiting</span>` :
                `<span style="color: var(--text-dark-muted);"><i class="fas fa-lock"></i> Closed</span>`}
            </div>
          </div>

          <div class="clan-card-actions">
            <button class="btn btn-outline btn-sm" style="flex: 1;" onclick="openClanDetailModal('${clan.id}')">
              View Clan
            </button>
            ${isUserMember ? `
              <button class="btn btn-primary btn-sm" onclick="openClanDetailModal('${clan.id}', 'roster')">
                <i class="fas fa-shield-alt"></i> Manage
              </button>
            ` : hasPendingRequest ? `
              <button class="btn btn-outline btn-sm" style="background: #F1F5F9; color: var(--text-dark-muted);" disabled>
                <i class="fas fa-clock"></i> Requested
              </button>
            ` : clan.isOpenForRecruitment ? `
              <button class="btn btn-orange btn-sm" onclick="openJoinRequestModal('${clan.id}')">
                Join
              </button>
            ` : `
              <button class="btn btn-outline btn-sm" disabled style="opacity: 0.6;">
                Closed
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  }).join("");
}

/* -------------------------------------------------------------------------- */
/* 4. UPCOMING COMPETITIONS                                                   */
/* -------------------------------------------------------------------------- */
function renderCompetitions() {
  const compGrid = document.getElementById("competitions-grid");
  if (!compGrid) return;

  const comps = StorageService.getCompetitions();

  compGrid.innerHTML = comps.map(comp => `
    <div class="comp-card-v2">
      <div>
        <div class="comp-top-row">
          <span class="comp-status-badge ${comp.badgeClass || 'badge-purple'}">
            ● ${comp.status}
          </span>
          <span class="comp-deadline">
            <i class="far fa-calendar-alt"></i> ${comp.deadline || 'Upcoming'}
          </span>
        </div>

        <h3 class="comp-title">${comp.title}</h3>
        <p class="comp-org"><i class="fas fa-university"></i> ${comp.organization}</p>
        <p class="comp-desc">${comp.description}</p>
      </div>

      <div>
        <div class="comp-info-box">
          <div class="comp-info-item">
            <span class="label">Prize Pool</span>
            <span class="val highlight-val">${comp.prizePool}</span>
          </div>
          <div class="comp-info-item" style="text-align: right;">
            <span class="label">Team Size</span>
            <span class="val">${comp.teamSize}</span>
          </div>
        </div>

        <div class="comp-footer-actions">
          <button class="btn btn-orange btn-sm" style="flex: 1;" onclick="findClanForHackathon('${comp.title}')">
            <i class="fas fa-users"></i> Find Clan
          </button>
          ${comp.link && comp.link !== '#' ? `
            <a href="${comp.link}" target="_blank" class="btn btn-outline btn-sm" title="Official Link">
              <i class="fas fa-external-link-alt"></i>
            </a>
          ` : ''}
        </div>
      </div>
    </div>
  `).join("");
}

function findClanForHackathon(hackathonTitle) {
  showToast("Filter Applied", `Showing clans interested in ${hackathonTitle}`, "info");
  window.scrollTo({ top: document.getElementById("recommended-section").offsetTop - 90, behavior: "smooth" });
}

/* -------------------------------------------------------------------------- */
/* 5. ABOUT US & DEVELOPERS CREDITS                                           */
/* -------------------------------------------------------------------------- */
function renderDevelopersCredits() {
  const container = document.getElementById("creators-container");
  if (!container) return;

  const { creators } = INITIAL_DATA.aboutProject;

  container.innerHTML = creators.map(dev => {
    const socials = dev.socials || {};
    let socialsHtml = '';

    if (socials.linkedin) socialsHtml += `<a href="${socials.linkedin}" target="_blank" class="animated-social-icon linkedin" title="LinkedIn"><i class="fab fa-linkedin-in"></i></a>`;
    if (socials.github) socialsHtml += `<a href="${socials.github}" target="_blank" class="animated-social-icon github" title="GitHub"><i class="fab fa-github"></i></a>`;
    if (socials.twitter) socialsHtml += `<a href="${socials.twitter}" target="_blank" class="animated-social-icon twitter" title="Twitter"><i class="fab fa-twitter"></i></a>`;

    return `
      <div class="creator-card">
        <img src="${dev.avatar}" class="creator-avatar" alt="${dev.name}">
        <h4 class="creator-name">${dev.name}</h4>
        <div class="creator-edu">${dev.education}</div>
        <div class="creator-role">${dev.role}</div>
        <p class="creator-bio">${dev.bio}</p>
        <div class="social-links-flex">
          ${socialsHtml}
        </div>
      </div>
    `;
  }).join('');
}

/* -------------------------------------------------------------------------- */
/* 6. LINKEDIN-STYLE STUDENT PROFILE VIEW                                     */
/* -------------------------------------------------------------------------- */
function openLinkedInProfileModal(studentData = null) {
  const user = studentData || StorageService.getUser();
  const modal = document.getElementById("linkedin-profile-modal");
  if (!modal) return;

  document.getElementById("lp-banner").style.background = user.coverBanner || "linear-gradient(135deg, #1E1B4B 0%, #312E81 50%, #4338CA 100%)";
  document.getElementById("lp-avatar").src = user.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80";
  document.getElementById("lp-name").textContent = user.name;
  document.getElementById("lp-headline").textContent = user.headline || `${user.degree || 'Student'} in ${user.branch || 'Technology'}`;
  document.getElementById("lp-degree-chip").innerHTML = `<i class="fas fa-graduation-cap"></i> ${user.degree || 'Undergrad'} &bull; ${user.branch || 'General'} (${user.year || '1st Year'})`;
  document.getElementById("lp-college-chip").innerHTML = `<i class="fas fa-university"></i> ${user.college || "Campus University"}`;
  document.getElementById("lp-about").textContent = user.bio || "Student enthusiastic about building impactful projects and collaborating with diverse teams.";

  const socialsContainer = document.getElementById("lp-socials-container");
  const socials = user.socials || {};
  let socialsHtml = '';

  if (socials.linkedin && socials.linkedin.trim()) {
    socialsHtml += `<a href="${socials.linkedin}" target="_blank" class="social-pill-btn"><i class="fab fa-linkedin" style="color: #0A66C2;"></i> LinkedIn</a>`;
  }
  if (socials.github && socials.github.trim()) {
    socialsHtml += `<a href="${socials.github}" target="_blank" class="social-pill-btn"><i class="fab fa-github"></i> GitHub</a>`;
  }
  if (socials.twitter && socials.twitter.trim()) {
    socialsHtml += `<a href="${socials.twitter}" target="_blank" class="social-pill-btn"><i class="fab fa-twitter" style="color: #1DA1F2;"></i> Twitter</a>`;
  }
  if (socials.portfolio && socials.portfolio.trim()) {
    socialsHtml += `<a href="${socials.portfolio}" target="_blank" class="social-pill-btn"><i class="fas fa-globe" style="color: var(--primary-purple);"></i> Portfolio</a>`;
  }
  if (socials.instagram && socials.instagram.trim()) {
    socialsHtml += `<a href="${socials.instagram}" target="_blank" class="social-pill-btn"><i class="fab fa-instagram" style="color: #E1306C;"></i> Instagram</a>`;
  }

  socialsContainer.innerHTML = socialsHtml || `<span style="font-size: 0.8rem; color: var(--text-dark-muted);">No social handles linked.</span>`;

  const skillsContainer = document.getElementById("lp-skills");
  if (user.skills && user.skills.length) {
    skillsContainer.innerHTML = user.skills.map(s => `<span class="tag-chip tag-chip-orange" style="font-size: 0.8rem; padding: 4px 10px;">${s}</span>`).join(' ');
  } else {
    skillsContainer.innerHTML = `<span style="color: var(--text-dark-muted); font-size: 0.85rem;">No skills listed.</span>`;
  }

  const achieveContainer = document.getElementById("lp-achievements");
  const achievements = user.achievements || [];
  if (achievements.length) {
    achieveContainer.innerHTML = achievements.map(a => `
      <div style="display: flex; align-items: flex-start; gap: 8px; padding: 8px 12px; background: #F8FAFC; border-radius: 10px; border: 1px solid var(--border-light); margin-bottom: 6px;">
        <span style="font-size: 1.1rem;">${a.icon || '🚀'}</span>
        <div>
          <div style="font-weight: 700; font-size: 0.86rem; color: var(--text-dark-primary);">${a.title}</div>
          <div style="font-size: 0.76rem; color: var(--text-dark-muted);">${a.desc}</div>
        </div>
      </div>
    `).join('');
  } else {
    achieveContainer.innerHTML = `<span style="color: var(--text-dark-muted); font-size: 0.82rem;">No achievements added.</span>`;
  }

  modal.classList.add("active");
}

function closeLinkedInProfileModal() {
  const modal = document.getElementById("linkedin-profile-modal");
  if (modal) modal.classList.remove("active");
}

/* -------------------------------------------------------------------------- */
/* 7. STUDENT PROFILE EDIT                                                    */
/* -------------------------------------------------------------------------- */
let studentSkillsList = [];

function openStudentProfileModal() {
  const user = StorageService.getUser();
  const modal = document.getElementById("student-profile-modal");

  document.getElementById("profile-name-input").value = user.name;
  document.getElementById("profile-headline-input").value = user.headline || "";
  document.getElementById("profile-email-input").value = user.email;
  document.getElementById("profile-degree-input").value = user.degree || "B.Tech / B.E (Engineering & Tech)";
  document.getElementById("profile-branch-input").value = user.branch || "";
  document.getElementById("profile-year-input").value = user.year || "1st Year";
  document.getElementById("profile-bio-input").value = user.bio || "";

  const socials = user.socials || {};
  document.getElementById("profile-linkedin-input").value = socials.linkedin || "";
  document.getElementById("profile-github-input").value = socials.github || "";
  document.getElementById("profile-twitter-input").value = socials.twitter || "";
  document.getElementById("profile-portfolio-input").value = socials.portfolio || "";
  document.getElementById("profile-instagram-input").value = socials.instagram || "";

  studentSkillsList = [...(user.skills || [])];
  renderStudentSkills();
  modal.classList.add("active");
}

function closeStudentProfileModal() {
  const modal = document.getElementById("student-profile-modal");
  if (modal) modal.classList.remove("active");
}

function renderStudentSkills() {
  const container = document.getElementById("profile-skills-container");
  if (!container) return;

  container.innerHTML = `
    ${studentSkillsList.map((skill, idx) => `
      <span class="tag-chip tag-chip-orange">
        ${skill}
        <span class="tag-chip-remove" onclick="removeStudentSkill(${idx})">&times;</span>
      </span>
    `).join('')}
    <input type="text" class="tag-input-field" id="profile-skill-input" placeholder="Type skill & press Enter..." onkeydown="handleStudentSkillKeydown(event)">
  `;
}

function handleStudentSkillKeydown(event) {
  if (event.key === "Enter" || event.key === ",") {
    event.preventDefault();
    const val = event.target.value.trim().replace(/,/g, '');
    if (val && !studentSkillsList.includes(val)) {
      studentSkillsList.push(val);
      renderStudentSkills();
      setTimeout(() => document.getElementById("profile-skill-input").focus(), 50);
    }
  }
}

function removeStudentSkill(index) {
  studentSkillsList.splice(index, 1);
  renderStudentSkills();
}

function handleSaveProfileSubmit(event) {
  event.preventDefault();

  const user = StorageService.getUser();
  user.name = document.getElementById("profile-name-input").value.trim();
  user.headline = document.getElementById("profile-headline-input").value.trim();
  user.degree = document.getElementById("profile-degree-input").value;
  user.branch = document.getElementById("profile-branch-input").value.trim();
  user.year = document.getElementById("profile-year-input").value;
  user.bio = document.getElementById("profile-bio-input").value.trim();

  user.socials = {
    linkedin: document.getElementById("profile-linkedin-input").value.trim(),
    github: document.getElementById("profile-github-input").value.trim(),
    twitter: document.getElementById("profile-twitter-input").value.trim(),
    portfolio: document.getElementById("profile-portfolio-input").value.trim(),
    instagram: document.getElementById("profile-instagram-input").value.trim()
  };

  user.skills = studentSkillsList.length > 0 ? studentSkillsList : ["Problem Solving", "Web Dev"];

  StorageService.saveUser(user);
  closeStudentProfileModal();
  renderUserProfileNav();
  renderClans();
  showToast("Profile Updated! 🎯", "Your profile details were updated.", "success");
}

/* -------------------------------------------------------------------------- */
/* 8. CLAN CREATION (1-CLAN LIMIT & 3-MEMBER RULE)                            */
/* -------------------------------------------------------------------------- */
let newClanTags = ["HTML5", "CSS3", "JavaScript", "Python"];

function openCreateClanModal() {
  const user = StorageService.getUser();

  const currentClan = StorageService.getUserCurrentClan(user.email);
  if (currentClan) {
    showToast("1-Clan Limit", `You are already a member of "${currentClan.name}". Leave it first to create a new clan!`, "warning");
    return;
  }

  const modal = document.getElementById("create-clan-modal");
  if (!modal) return;

  document.getElementById("new-clan-leader-name").value = user.name;
  document.getElementById("new-clan-leader-email").value = user.email;
  document.getElementById("new-clan-leader-degree").value = user.degree || "B.Tech / B.E (Engineering & Tech)";
  document.getElementById("new-clan-leader-branch").value = user.branch || "AI & DS";

  document.getElementById("new-clan-name").value = "";
  document.getElementById("new-clan-tagline").value = "";
  document.getElementById("new-clan-desc").value = "";
  document.getElementById("new-clan-co-name").value = "";
  document.getElementById("new-clan-co-email").value = "";
  document.getElementById("new-clan-m3-name").value = "";
  document.getElementById("new-clan-m3-email").value = "";

  document.getElementById("new-clan-logo-url").value = "";
  document.getElementById("new-clan-banner-url").value = "";
  document.getElementById("new-clan-discord").value = "";
  document.getElementById("new-clan-github").value = "";
  document.getElementById("new-clan-linkedin").value = "";

  resetClanTechTags();
  modal.classList.add("active");
}

function closeCreateClanModal() {
  const modal = document.getElementById("create-clan-modal");
  if (modal) modal.classList.remove("active");
}

function resetClanTechTags() {
  newClanTags = ["HTML5", "CSS3", "JavaScript", "Python"];
  renderNewClanTechTags();
}

function renderNewClanTechTags() {
  const container = document.getElementById("new-clan-tech-container");
  if (!container) return;

  container.innerHTML = `
    ${newClanTags.map((tag, idx) => `
      <span class="tag-chip">
        ${tag}
        <span class="tag-chip-remove" onclick="removeClanTag(${idx})">&times;</span>
      </span>
    `).join('')}
    <input type="text" class="tag-input-field" id="new-clan-tag-input" placeholder="Type tech & press Enter..." onkeydown="handleClanTagKeydown(event)">
  `;
}

function handleClanTagKeydown(event) {
  if (event.key === "Enter" || event.key === ",") {
    event.preventDefault();
    const val = event.target.value.trim().replace(/,/g, '');
    if (val && !newClanTags.includes(val)) {
      newClanTags.push(val);
      renderNewClanTechTags();
      setTimeout(() => document.getElementById("new-clan-tag-input").focus(), 50);
    }
  }
}

function removeClanTag(index) {
  newClanTags.splice(index, 1);
  renderNewClanTechTags();
}

function handleCreateClanSubmit(event) {
  event.preventDefault();

  const user = StorageService.getUser();
  const name = document.getElementById("new-clan-name").value.trim();
  const tagline = document.getElementById("new-clan-tagline").value.trim();
  const category = document.getElementById("new-clan-category").value;
  const desc = document.getElementById("new-clan-desc").value.trim();
  const isRecruiting = document.getElementById("new-clan-recruitment-toggle").checked;
  const neededRolesInput = document.getElementById("new-clan-roles").value.trim();

  const logoUrl = document.getElementById("new-clan-logo-url").value.trim();
  const bannerUrl = document.getElementById("new-clan-banner-url").value.trim();

  const leaderName = document.getElementById("new-clan-leader-name").value.trim();
  const leaderEmail = document.getElementById("new-clan-leader-email").value.trim();
  const leaderDegree = document.getElementById("new-clan-leader-degree").value;
  const leaderBranch = document.getElementById("new-clan-leader-branch").value.trim();

  const coName = document.getElementById("new-clan-co-name").value.trim();
  const coEmail = document.getElementById("new-clan-co-email").value.trim();
  const coDegree = document.getElementById("new-clan-co-degree").value;
  const coBranch = document.getElementById("new-clan-co-branch").value.trim() || "IT";

  const m3Name = document.getElementById("new-clan-m3-name").value.trim();
  const m3Email = document.getElementById("new-clan-m3-email").value.trim();
  const m3Degree = document.getElementById("new-clan-m3-degree").value;
  const m3Branch = document.getElementById("new-clan-m3-branch").value.trim() || "Design";

  if (!leaderName || !leaderEmail || !coName || !coEmail || !m3Name || !m3Email) {
    showToast("3-Member Rule Required", "You must fill all 3 members (Leader, Co-Leader, and Member 3)!", "warning");
    return;
  }

  const newClan = {
    id: "clan-" + Date.now(),
    name: name,
    tagline: tagline || "Building innovative solutions for campus hackathons.",
    category: category,
    description: desc || `${name} is focused on collaborative problem solving.`,
    techStack: newClanTags.length > 0 ? newClanTags : ["HTML5", "CSS3", "JavaScript"],
    initials: name.substring(0, 2).toUpperCase(),
    logoUrl: logoUrl || "",
    bannerUrl: bannerUrl || "",
    isFeatured: false,
    isOpenForRecruitment: isRecruiting,
    recruitmentRoles: neededRolesInput ? neededRolesInput.split(",").map(r => r.trim()) : ["Frontend Developer"],
    activeProjectsCount: 1,
    themeColor: "#6366F1",
    themeGradient: "linear-gradient(135deg, #1E1B4B 0%, #4338CA 100%)",
    socials: {
      discord: document.getElementById("new-clan-discord").value.trim(),
      github: document.getElementById("new-clan-github").value.trim(),
      linkedin: document.getElementById("new-clan-linkedin").value.trim()
    },
    trophies: [],
    approvedChatGuests: [],
    chatRequests: [],
    chatMessages: [
      {
        id: "msg-init",
        senderName: leaderName,
        senderRole: "Leader",
        senderAvatar: user.avatar,
        text: `Welcome everyone to ${name}!`,
        timestamp: "Just now"
      }
    ],
    members: [
      {
        id: "mem-" + Date.now() + "-1",
        name: leaderName,
        email: leaderEmail,
        role: "Leader",
        degree: leaderDegree,
        branch: leaderBranch,
        skills: ["Leadership"],
        avatar: user.avatar
      },
      {
        id: "mem-" + Date.now() + "-2",
        name: coName,
        email: coEmail,
        role: "Co-Leader",
        degree: coDegree,
        branch: coBranch,
        skills: ["Co-ordination"],
        avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=120&auto=format&fit=crop&q=80"
      },
      {
        id: "mem-" + Date.now() + "-3",
        name: m3Name,
        email: m3Email,
        role: "Member",
        degree: m3Degree,
        branch: m3Branch,
        skills: ["Core Member"],
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80"
      }
    ],
    joinRequests: [],
    removalVotes: {}
  };

  const result = StorageService.createClan(newClan, user.email);
  if (result.success) {
    closeCreateClanModal();
    renderClans();
    showToast("Clan Created! 🎉", `${name} has been registered with 3 members.`, "success");
  } else {
    showToast("Creation Failed", result.message, "danger");
  }
}

/* -------------------------------------------------------------------------- */
/* 9. CLAN DASHBOARD & DETAILS                                                */
/* -------------------------------------------------------------------------- */
function openClanDetailModal(clanId, defaultTab = 'overview') {
  currentViewingClanId = clanId;
  const clan = StorageService.getClanById(clanId);
  if (!clan) return;

  const modal = document.getElementById("clan-detail-modal");
  const user = StorageService.getUser();

  const userMember = clan.members.find(m => m.email.toLowerCase() === user.email.toLowerCase());
  const isLeader = userMember && userMember.role === "Leader";
  const isCoLeader = userMember && userMember.role === "Co-Leader";
  const canManage = isLeader || isCoLeader;

  // Custom Banner in Hero
  const heroEl = document.getElementById("clan-detail-hero");
  if (clan.bannerUrl && clan.bannerUrl.trim()) {
    heroEl.style.backgroundImage = `url('${clan.bannerUrl}')`;
  } else {
    heroEl.style.backgroundImage = "none";
    heroEl.style.background = clan.themeGradient || 'linear-gradient(135deg, #1E1B4B 0%, #4338CA 100%)';
  }

  // Custom Logo or Initials
  const logoBox = document.getElementById("clan-detail-logo-box");
  if (clan.logoUrl && clan.logoUrl.trim()) {
    logoBox.innerHTML = `<img src="${clan.logoUrl}" alt="${clan.name}">`;
  } else {
    logoBox.innerHTML = `<span class="initials">${clan.initials || clan.name.substring(0, 2).toUpperCase()}</span>`;
  }

  document.getElementById("clan-detail-name").textContent = clan.name;
  document.getElementById("clan-detail-category").textContent = clan.category;
  document.getElementById("clan-detail-tagline").textContent = clan.tagline;

  // Quick Recruitment Toggle + Detailed Role Selector Button (Leader & Co-Leader only)
  const recruitToggleContainer = document.getElementById("clan-recruitment-toggle-container");
  if (canManage) {
    recruitToggleContainer.innerHTML = `
      <div style="display: flex; align-items: center; gap: 8px;">
        <button class="recruitment-toggle-btn ${clan.isOpenForRecruitment ? 'is-open' : 'is-closed'}" onclick="handleQuickRecruitmentToggle('${clan.id}')" title="1-Click Toggle Status">
          <i class="fas ${clan.isOpenForRecruitment ? 'fa-bullhorn' : 'fa-lock'}"></i>
          ${clan.isOpenForRecruitment ? 'Recruiting: OPEN' : 'Recruiting: CLOSED'}
        </button>
        <button class="btn btn-outline-white btn-sm" onclick="openManageRecruitmentModal('${clan.id}')" title="Configure required skills & roles">
          <i class="fas fa-sliders-h"></i> Manage Skills
        </button>
      </div>
    `;
    recruitToggleContainer.style.display = "block";
  } else {
    recruitToggleContainer.style.display = "none";
  }

  // Clan Social Links in Hero
  const clanSocialsRow = document.getElementById("clan-detail-socials-row");
  const socials = clan.socials || {};
  let clanSocialsHtml = '';
  if (socials.discord) clanSocialsHtml += `<a href="${socials.discord}" target="_blank" class="clan-social-pill"><i class="fab fa-discord"></i> Discord</a>`;
  if (socials.github) clanSocialsHtml += `<a href="${socials.github}" target="_blank" class="clan-social-pill"><i class="fab fa-github"></i> GitHub</a>`;
  if (socials.linkedin) clanSocialsHtml += `<a href="${socials.linkedin}" target="_blank" class="clan-social-pill"><i class="fab fa-linkedin-in"></i> LinkedIn</a>`;
  if (socials.website) clanSocialsHtml += `<a href="${socials.website}" target="_blank" class="clan-social-pill"><i class="fas fa-globe"></i> Website</a>`;
  clanSocialsRow.innerHTML = clanSocialsHtml;

  // Edit Clan Button (Leader/Co-Leader only)
  const editClanBtn = document.getElementById("clan-edit-action-btn");
  if (editClanBtn) editClanBtn.style.display = canManage ? "inline-flex" : "none";

  // Overview Tab
  document.getElementById("clan-detail-desc").textContent = clan.description;
  document.getElementById("clan-detail-techstack").innerHTML = clan.techStack.map(t => `<span class="tech-tag">${t}</span>`).join('');

  const rolesContainer = document.getElementById("clan-detail-open-roles");
  if (clan.isOpenForRecruitment && clan.recruitmentRoles && clan.recruitmentRoles.length > 0) {
    rolesContainer.innerHTML = clan.recruitmentRoles.map(role => `
      <div style="background: #FFF7ED; border: 1px solid #FFEDD5; border-radius: 10px; padding: 10px 14px; display: flex; align-items: center; justify-content: space-between;">
        <span style="font-weight: 700; color: #C2410C; font-size: 0.88rem;"><i class="fas fa-user-plus"></i> ${role}</span>
        ${!userMember ? `<button class="btn btn-orange btn-sm" onclick="openJoinRequestModal('${clan.id}', '${role}')">Apply for Role</button>` : ''}
      </div>
    `).join('');
  } else {
    rolesContainer.innerHTML = `<p style="color: var(--text-dark-muted); font-size: 0.86rem; padding: 8px 0;">Team full / not actively recruiting right now.</p>`;
  }

  // Roster Tab (Refined Modern Design)
  renderClanRosterTab(clan, user, canManage, isLeader, isCoLeader);

  // In-Clan Chat Tab
  renderClanChatTab(clan, user, canManage);

  // Trophies Tab
  renderClanTrophiesTab(clan, canManage);

  // Requests Tab
  const pendingRequests = clan.joinRequests || [];
  const requestsBadge = document.getElementById("clan-requests-count-badge");
  requestsBadge.textContent = pendingRequests.length;
  requestsBadge.style.display = pendingRequests.length > 0 ? "inline-block" : "none";
  renderClanRequestsTab(clan, isLeader, isCoLeader);

  switchClanTab(defaultTab);
  modal.classList.add("active");
}

function closeClanDetailModal() {
  const modal = document.getElementById("clan-detail-modal");
  if (modal) modal.classList.remove("active");
}

function handleQuickRecruitmentToggle(clanId) {
  const user = StorageService.getUser();
  const result = StorageService.toggleClanRecruitment(clanId, user.email);
  if (result.success) {
    showToast("Recruitment Status", result.message, result.isOpen ? "success" : "info");
    openClanDetailModal(clanId);
    renderClans();
  }
}

function switchClanTab(tabName) {
  document.querySelectorAll(".clan-tab-btn").forEach(btn => btn.classList.remove("active"));
  document.querySelectorAll(".tab-content").forEach(tab => tab.classList.remove("active"));

  const targetBtn = document.getElementById(`clan-tab-${tabName}-btn`);
  const targetContent = document.getElementById(`clan-tab-content-${tabName}`);

  if (targetBtn) targetBtn.classList.add("active");
  if (targetContent) targetContent.classList.add("active");
}

/* -------------------------------------------------------------------------- */
/* REFINED CLAN ROSTER RENDERING                                              */
/* -------------------------------------------------------------------------- */
function renderClanRosterTab(clan, user, canManage, isLeader, isCoLeader) {
  const rosterContainer = document.getElementById("clan-detail-roster-list");
  rosterContainer.innerHTML = clan.members.map(m => {
    const isThisLeader = m.role === "Leader";
    const isThisCoLeader = m.role === "Co-Leader";
    const isCurrentUser = m.email.toLowerCase() === user.email.toLowerCase();

    const removalVote = clan.removalVotes && clan.removalVotes[m.id];
    let removalStatusHtml = '';
    if (removalVote) {
      removalStatusHtml = `
        <div class="dual-approval-box">
          <strong>⚠️ Dual-Approval Removal in Progress:</strong>
          <div class="vote-tracker-row">
            <span class="vote-status-chip ${removalVote.leaderApproved ? 'vote-approved' : 'vote-pending'}">
              Leader: ${removalVote.leaderApproved ? 'Approved' : 'Pending'}
            </span>
            <span class="vote-status-chip ${removalVote.coLeaderApproved ? 'vote-approved' : 'vote-pending'}">
              Co-Leader: ${removalVote.coLeaderApproved ? 'Approved' : 'Pending'}
            </span>
          </div>
        </div>
      `;
    }

    const memberSkills = m.skills || ["Problem Solving"];

    return `
      <div class="roster-card">
        <div class="roster-left-meta">
          <div class="roster-avatar-box" onclick="openLinkedInProfileModal(${JSON.stringify(m).replace(/"/g, '&quot;')})">
            <img src="${m.avatar}" class="roster-avatar-img" alt="${m.name}">
          </div>
          
          <div class="roster-info">
            <div class="roster-title-row">
              <span class="roster-student-name" onclick="openLinkedInProfileModal(${JSON.stringify(m).replace(/"/g, '&quot;')})">
                ${m.name}
              </span>
              <span class="member-role-tag ${isThisLeader ? 'role-leader' : isThisCoLeader ? 'role-co-leader' : 'role-member'}">
                ${isThisLeader ? '👑 Leader' : isThisCoLeader ? '⭐ Co-Leader' : '👤 Member'}
              </span>
            </div>
            <div class="roster-subtext">${m.degree || 'Student'} &bull; ${m.branch}</div>
            
            <div class="roster-skill-chips-row">
              ${memberSkills.slice(0, 3).map(s => `<span class="roster-skill-pill">${s}</span>`).join('')}
            </div>

            ${removalStatusHtml}
          </div>
        </div>

        <div class="roster-actions-right">
          <button class="btn btn-outline btn-sm" onclick="openLinkedInProfileModal(${JSON.stringify(m).replace(/"/g, '&quot;')})" title="View Student Profile">
            <i class="fas fa-eye"></i> View
          </button>

          ${(canManage && !isThisLeader && !isCurrentUser) ? `
            <button class="btn btn-outline btn-sm" style="color: #EF4444; border-color: #FECACA;" onclick="triggerRemoveMemberPrompt('${clan.id}', '${m.id}', '${m.name}', '${isLeader ? 'Leader' : 'Co-Leader'}')">
              <i class="fas fa-user-minus"></i> Remove
            </button>
          ` : (isCurrentUser && !isThisLeader) ? `
            <button class="btn btn-outline btn-sm" style="color: #EF4444; border-color: #FECACA;" onclick="openLeaveClanModal('${clan.id}', '${m.id}', '${clan.name}')">
              <i class="fas fa-sign-out-alt"></i> Leave Clan
            </button>
          ` : ''}
        </div>
      </div>
    `;
  }).join('');
}

/* -------------------------------------------------------------------------- */
/* 10. RECRUITMENT SKILL / ROLE MANAGER MODAL (LEADER & CO-LEADER)            */
/* -------------------------------------------------------------------------- */
const PRESET_HACKATHON_ROLES = [
  "Frontend Developer (React/HTML)",
  "Backend Developer (Node/Python)",
  "AI/ML & GenAI Specialist",
  "UI/UX Figma Designer",
  "Pitch Deck & Finance Lead",
  "Cyber Security Analyst",
  "Mobile App Developer (Flutter)",
  "Data Scientist / Analytics",
  "Content & Marketing Strategist"
];

function openManageRecruitmentModal(clanId) {
  const clan = StorageService.getClanById(clanId);
  if (!clan) return;

  const modal = document.getElementById("manage-recruitment-modal");
  document.getElementById("rec-mgr-clan-id").value = clan.id;
  document.getElementById("rec-mgr-toggle").checked = clan.isOpenForRecruitment;

  recruitmentRolesList = [...(clan.recruitmentRoles || [])];
  renderRecruitmentTags();
  renderPresetRolePills();

  modal.classList.add("active");
}

function closeManageRecruitmentModal() {
  const modal = document.getElementById("manage-recruitment-modal");
  if (modal) modal.classList.remove("active");
}

function renderPresetRolePills() {
  const container = document.getElementById("preset-roles-container");
  if (!container) return;

  container.innerHTML = PRESET_HACKATHON_ROLES.map(role => {
    const isSelected = recruitmentRolesList.includes(role);
    return `
      <span class="preset-role-pill ${isSelected ? 'selected' : ''}" onclick="togglePresetRole('${role}')">
        ${isSelected ? '✓ ' : '+ '}${role}
      </span>
    `;
  }).join('');
}

function togglePresetRole(role) {
  if (recruitmentRolesList.includes(role)) {
    recruitmentRolesList = recruitmentRolesList.filter(r => r !== role);
  } else {
    recruitmentRolesList.push(role);
  }
  renderRecruitmentTags();
  renderPresetRolePills();
}

function renderRecruitmentTags() {
  const container = document.getElementById("rec-mgr-tags-container");
  if (!container) return;

  container.innerHTML = `
    ${recruitmentRolesList.map((tag, idx) => `
      <span class="tag-chip tag-chip-orange">
        ${tag}
        <span class="tag-chip-remove" onclick="removeRecruitmentRole(${idx})">&times;</span>
      </span>
    `).join('')}
    <input type="text" class="tag-input-field" id="rec-mgr-tag-input" placeholder="Type custom role & press Enter..." onkeydown="handleRecruitmentTagKeydown(event)">
  `;
}

function handleRecruitmentTagKeydown(event) {
  if (event.key === "Enter" || event.key === ",") {
    event.preventDefault();
    const val = event.target.value.trim().replace(/,/g, '');
    if (val && !recruitmentRolesList.includes(val)) {
      recruitmentRolesList.push(val);
      renderRecruitmentTags();
      renderPresetRolePills();
      setTimeout(() => document.getElementById("rec-mgr-tag-input").focus(), 50);
    }
  }
}

function removeRecruitmentRole(index) {
  recruitmentRolesList.splice(index, 1);
  renderRecruitmentTags();
  renderPresetRolePills();
}

function handleSaveRecruitmentSubmit(event) {
  event.preventDefault();
  const clanId = document.getElementById("rec-mgr-clan-id").value;
  const isOpen = document.getElementById("rec-mgr-toggle").checked;
  const user = StorageService.getUser();

  const result = StorageService.updateClanRecruitment(clanId, isOpen, recruitmentRolesList, user.email);
  closeManageRecruitmentModal();

  if (result.success) {
    showToast("Recruitment Updated! 🎯", result.message, isOpen ? "success" : "info");
    openClanDetailModal(clanId, 'overview');
    renderClans();
  }
}

/* -------------------------------------------------------------------------- */
/* 11. LEAVE CLAN WITH REASON MODAL                                           */
/* -------------------------------------------------------------------------- */
function openLeaveClanModal(clanId, memberId, clanName) {
  const modal = document.getElementById("leave-clan-modal");
  document.getElementById("leave-clan-target-id").value = clanId;
  document.getElementById("leave-clan-member-id").value = memberId;
  document.getElementById("leave-clan-name-text").textContent = clanName;
  document.getElementById("leave-clan-reason-input").value = "";
  modal.classList.add("active");
}

function closeLeaveClanModal() {
  const modal = document.getElementById("leave-clan-modal");
  if (modal) modal.classList.remove("active");
}

function handleConfirmLeaveClanSubmit(event) {
  event.preventDefault();
  const clanId = document.getElementById("leave-clan-target-id").value;
  const memberId = document.getElementById("leave-clan-member-id").value;
  const reason = document.getElementById("leave-clan-reason-input").value.trim();

  if (!reason) {
    showToast("Reason Required", "Please provide a brief reason for leaving the clan.", "warning");
    return;
  }

  const result = StorageService.leaveClan(clanId, memberId, reason);
  closeLeaveClanModal();
  closeClanDetailModal();
  renderClans();
  renderUserProfileNav();

  if (result.success) {
    showToast("Left Clan", result.message, "info");
  }
}

/* -------------------------------------------------------------------------- */
/* 12. IN-CLAN CHAT TAB                                                       */
/* -------------------------------------------------------------------------- */
function renderClanChatTab(clan, user, canManage) {
  const chatTabContent = document.getElementById("clan-tab-content-chat");
  const hasAccess = StorageService.hasChatAccess(clan, user.email);

  if (!hasAccess) {
    chatTabContent.innerHTML = `
      <div class="chat-container">
        <div class="chat-locked-box">
          <div class="chat-lock-icon"><i class="fas fa-lock"></i></div>
          <h3 style="font-size: 1.15rem; font-weight: 800; color: var(--text-dark-primary); margin-bottom: 6px;">
            In-Clan Chat is Private
          </h3>
          <p style="color: var(--text-dark-secondary); font-size: 0.88rem; max-width: 420px; margin-bottom: 18px;">
            This channel is reserved for clan members and approved guests. Would you like to request chat access to discuss joining?
          </p>
          <button class="btn btn-primary" onclick="handleSendChatAccessRequest('${clan.id}')">
            <i class="fas fa-key"></i> Request Chat Access from Leader
          </button>
        </div>
      </div>
    `;
    return;
  }

  const messages = clan.chatMessages || [];
  const chatRequests = clan.chatRequests || [];

  let chatRequestsBanner = '';
  if (canManage && chatRequests.length > 0) {
    chatRequestsBanner = `
      <div style="background: #EEF2FF; border-bottom: 1px solid #C7D2FE; padding: 10px 14px;">
        <span style="font-size: 0.8rem; font-weight: 800; color: #4338CA; display: block; margin-bottom: 6px;">
          🔔 Chat Access Inquiries (${chatRequests.length}):
        </span>
        ${chatRequests.map(r => `
          <div style="display: flex; align-items: center; justify-content: space-between; background: #FFFFFF; padding: 6px 10px; border-radius: 8px; margin-bottom: 4px;">
            <span style="font-size: 0.78rem;"><strong>${r.applicantName}</strong> (${r.degree}): "${r.message}"</span>
            <button class="btn btn-primary btn-sm" style="padding: 3px 8px; font-size: 0.72rem;" onclick="handleApproveChatAccess('${clan.id}', '${r.applicantEmail}')">
              Approve Chat
            </button>
          </div>
        `).join('')}
      </div>
    `;
  }

  chatTabContent.innerHTML = `
    <div class="chat-container">
      ${chatRequestsBanner}
      <div class="chat-messages-box" id="clan-chat-messages">
        ${messages.length === 0 ? `<div style="text-align: center; color: var(--text-dark-muted); padding: 30px 0;">No messages yet. Start the conversation!</div>` :
          messages.map(msg => `
            <div class="chat-bubble-row">
              <img src="${msg.senderAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}" class="chat-avatar" alt="Sender">
              <div class="chat-bubble">
                <div class="chat-sender-header">
                  <span class="chat-sender-name">${msg.senderName}</span>
                  <span class="chat-time">${msg.timestamp}</span>
                </div>
                <p class="chat-text">${msg.text}</p>
              </div>
            </div>
          `).join('')
        }
      </div>
      <form class="chat-input-bar" onsubmit="handleSendChatMessage(event)">
        <input type="text" id="clan-chat-input" placeholder="Type a message to your clan teammates..." required>
        <button type="submit" class="btn btn-primary btn-sm">
          <i class="fas fa-paper-plane"></i> Send
        </button>
      </form>
    </div>
  `;

  const messagesBox = document.getElementById("clan-chat-messages");
  if (messagesBox) messagesBox.scrollTop = messagesBox.scrollHeight;
}

function handleSendChatAccessRequest(clanId) {
  const user = StorageService.getUser();
  const applicantInfo = {
    applicantName: user.name,
    applicantEmail: user.email,
    degree: user.degree,
    branch: user.branch,
    message: "Hi! I would like to chat regarding joining your clan."
  };

  const result = StorageService.requestChatAccess(clanId, applicantInfo);
  if (result.success) {
    showToast("Inquiry Sent", result.message, "success");
  } else {
    showToast("Alert", result.message, "info");
  }
}

function handleApproveChatAccess(clanId, applicantEmail) {
  const user = StorageService.getUser();
  const clan = StorageService.getClanById(clanId);
  const member = clan.members.find(m => m.email.toLowerCase() === user.email.toLowerCase());
  const role = member ? member.role : "Leader";

  const result = StorageService.approveChatAccess(clanId, applicantEmail, role);
  if (result.success) {
    showToast("Chat Access Approved", result.message, "success");
    openClanDetailModal(clanId, 'chat');
  }
}

function handleSendChatMessage(event) {
  event.preventDefault();
  const input = document.getElementById("clan-chat-input");
  const text = input.value.trim();
  if (!text || !currentViewingClanId) return;

  const user = StorageService.getUser();
  const result = StorageService.sendClanChatMessage(currentViewingClanId, text, user);

  if (result.success) {
    input.value = "";
    const updatedClan = StorageService.getClanById(currentViewingClanId);
    renderClanChatTab(updatedClan, user, true);
  } else {
    showToast("Chat Error", result.message, "warning");
  }
}

function renderClanTrophiesTab(clan, canManage) {
  const trophiesGrid = document.getElementById("clan-trophies-grid");
  const trophies = clan.trophies || [];

  const addTrophyBtn = document.getElementById("add-trophy-btn-container");
  if (addTrophyBtn) addTrophyBtn.style.display = canManage ? "block" : "none";

  if (trophies.length === 0) {
    trophiesGrid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; color: var(--text-dark-muted); padding: 24px 0;">
        <i class="fas fa-trophy" style="font-size: 2rem; margin-bottom: 6px; opacity: 0.4;"></i>
        <p style="font-size: 0.86rem;">No trophies listed yet.</p>
      </div>
    `;
  } else {
    trophiesGrid.innerHTML = trophies.map(tr => `
      <div class="trophy-card">
        <div>
          <div class="trophy-icon">${tr.icon || '🏆'}</div>
          <h4 class="trophy-title">${tr.title}</h4>
        </div>
        <div class="trophy-meta">${tr.category} &bull; ${tr.year}</div>
      </div>
    `).join('');
  }
}

function renderClanRequestsTab(clan, isLeader, isCoLeader) {
  const requestsContainer = document.getElementById("clan-detail-requests-list");
  const pendingRequests = clan.joinRequests || [];

  if (pendingRequests.length === 0) {
    requestsContainer.innerHTML = `
      <div style="text-align: center; padding: 30px 16px; color: var(--text-dark-muted);">
        <p style="font-size: 0.9rem; font-weight: 600;">No pending join requests.</p>
      </div>
    `;
  } else {
    requestsContainer.innerHTML = `
      <div style="font-size: 0.78rem; color: #059669; background: #ECFDF5; padding: 6px 12px; border-radius: 8px; margin-bottom: 12px; font-weight: 600;">
        <i class="fas fa-info-circle"></i> Either Leader OR Co-Leader approval admits the student.
      </div>
      ${pendingRequests.map(req => `
        <div style="background: #FFFFFF; border: 1px solid var(--border-light); border-radius: 14px; padding: 14px; margin-bottom: 10px;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
            <h4 style="font-size: 0.95rem; font-weight: 800;">${req.applicantName}</h4>
            <span style="font-size: 0.76rem; color: var(--text-dark-muted);">${req.degree} &bull; ${req.branch}</span>
          </div>
          <p style="font-size: 0.84rem; color: var(--text-dark-secondary); margin-bottom: 10px;">"${req.message}"</p>
          <div style="display: flex; align-items: center; justify-content: flex-end; gap: 8px;">
            <button class="btn btn-outline btn-sm" onclick="handleRejectRequest('${clan.id}', '${req.id}')">Reject</button>
            <button class="btn btn-primary btn-sm" onclick="handleApproveRequest('${clan.id}', '${req.id}', '${isLeader ? 'Leader' : 'Co-Leader'}')">Approve</button>
          </div>
        </div>
      `).join('')}
    `;
  }
}

/* -------------------------------------------------------------------------- */
/* 13. EDIT CLAN                                                              */
/* -------------------------------------------------------------------------- */
let editClanTags = [];

function openEditClanModal() {
  if (!currentViewingClanId) return;
  const clan = StorageService.getClanById(currentViewingClanId);
  const user = StorageService.getUser();

  const member = clan.members.find(m => m.email.toLowerCase() === user.email.toLowerCase());
  if (!member || (member.role !== "Leader" && member.role !== "Co-Leader")) {
    showToast("Access Denied", "Only Leader or Co-Leader can edit Clan details!", "danger");
    return;
  }

  const modal = document.getElementById("edit-clan-modal");
  document.getElementById("edit-clan-id").value = clan.id;
  document.getElementById("edit-clan-name").value = clan.name;
  document.getElementById("edit-clan-tagline").value = clan.tagline;
  document.getElementById("edit-clan-category").value = clan.category;
  document.getElementById("edit-clan-desc").value = clan.description;
  document.getElementById("edit-clan-logo-url").value = clan.logoUrl || "";
  document.getElementById("edit-clan-banner-url").value = clan.bannerUrl || "";
  document.getElementById("edit-clan-recruitment-toggle").checked = clan.isOpenForRecruitment;
  document.getElementById("edit-clan-roles").value = (clan.recruitmentRoles || []).join(", ");

  const socials = clan.socials || {};
  document.getElementById("edit-clan-discord").value = socials.discord || "";
  document.getElementById("edit-clan-github").value = socials.github || "";
  document.getElementById("edit-clan-linkedin").value = socials.linkedin || "";
  document.getElementById("edit-clan-website").value = socials.website || "";

  editClanTags = [...clan.techStack];
  renderEditClanTags();
  modal.classList.add("active");
}

function closeEditClanModal() {
  const modal = document.getElementById("edit-clan-modal");
  if (modal) modal.classList.remove("active");
}

function renderEditClanTags() {
  const container = document.getElementById("edit-clan-tech-container");
  if (!container) return;

  container.innerHTML = `
    ${editClanTags.map((tag, idx) => `
      <span class="tag-chip">
        ${tag}
        <span class="tag-chip-remove" onclick="removeEditClanTag(${idx})">&times;</span>
      </span>
    `).join('')}
    <input type="text" class="tag-input-field" id="edit-clan-tag-input" placeholder="Add tech & press Enter..." onkeydown="handleEditClanTagKeydown(event)">
  `;
}

function handleEditClanTagKeydown(event) {
  if (event.key === "Enter" || event.key === ",") {
    event.preventDefault();
    const val = event.target.value.trim().replace(/,/g, '');
    if (val && !editClanTags.includes(val)) {
      editClanTags.push(val);
      renderEditClanTags();
      setTimeout(() => document.getElementById("edit-clan-tag-input").focus(), 50);
    }
  }
}

function removeEditClanTag(index) {
  editClanTags.splice(index, 1);
  renderEditClanTags();
}

function handleEditClanSubmit(event) {
  event.preventDefault();
  const clanId = document.getElementById("edit-clan-id").value;
  const user = StorageService.getUser();

  const updatedData = {
    name: document.getElementById("edit-clan-name").value.trim(),
    tagline: document.getElementById("edit-clan-tagline").value.trim(),
    category: document.getElementById("edit-clan-category").value,
    description: document.getElementById("edit-clan-desc").value.trim(),
    logoUrl: document.getElementById("edit-clan-logo-url").value.trim(),
    bannerUrl: document.getElementById("edit-clan-banner-url").value.trim(),
    techStack: editClanTags.length > 0 ? editClanTags : ["HTML5", "CSS3", "JavaScript"],
    isOpenForRecruitment: document.getElementById("edit-clan-recruitment-toggle").checked,
    recruitmentRoles: document.getElementById("edit-clan-roles").value.split(",").map(r => r.trim()).filter(Boolean),
    socials: {
      discord: document.getElementById("edit-clan-discord").value.trim(),
      github: document.getElementById("edit-clan-github").value.trim(),
      linkedin: document.getElementById("edit-clan-linkedin").value.trim(),
      website: document.getElementById("edit-clan-website").value.trim()
    }
  };

  const result = StorageService.editClan(clanId, updatedData, user.email);
  if (result.success) {
    closeEditClanModal();
    openClanDetailModal(clanId);
    renderClans();
    showToast("Clan Updated", result.message, "success");
  }
}

/* -------------------------------------------------------------------------- */
/* 14. ADD TROPHY / HACKATHON WIN                                             */
/* -------------------------------------------------------------------------- */
function openAddTrophyModal() {
  document.getElementById("add-trophy-modal").classList.add("active");
}

function closeAddTrophyModal() {
  document.getElementById("add-trophy-modal").classList.remove("active");
}

function handleAddTrophySubmit(event) {
  event.preventDefault();
  if (!currentViewingClanId) return;

  const user = StorageService.getUser();
  const trophyData = {
    title: document.getElementById("trophy-title-input").value.trim(),
    category: document.getElementById("trophy-category-input").value,
    year: document.getElementById("trophy-year-input").value.trim(),
    icon: document.getElementById("trophy-icon-input").value || "🏆"
  };

  const result = StorageService.addClanTrophy(currentViewingClanId, trophyData, user.email);
  closeAddTrophyModal();

  if (result.success) {
    const updatedClan = StorageService.getClanById(currentViewingClanId);
    renderClanTrophiesTab(updatedClan, true);
    renderClans();
    showToast("Trophy Added! 🏆", `${trophyData.title} was added to clan cabinet.`, "success");
  }
}

/* -------------------------------------------------------------------------- */
/* 15. JOIN REQUESTS (1-CLAN LIMIT VERIFIED)                                  */
/* -------------------------------------------------------------------------- */
function openJoinRequestModal(clanId, roleToApply = null) {
  const user = StorageService.getUser();

  const currentClan = StorageService.getUserCurrentClan(user.email);
  if (currentClan) {
    showToast("1-Clan Limit", `You are already part of "${currentClan.name}". Leave it first to join another clan!`, "warning");
    return;
  }

  const clan = StorageService.getClanById(clanId);
  if (!clan) return;

  const modal = document.getElementById("join-request-modal");
  document.getElementById("join-target-clan-name").textContent = clan.name;
  document.getElementById("join-target-clan-id").value = clan.id;
  document.getElementById("join-applicant-name").value = user.name;
  document.getElementById("join-applicant-email").value = user.email;
  document.getElementById("join-applicant-branch").value = `${user.degree || 'Student'} - ${user.branch}`;
  document.getElementById("join-message").value = roleToApply ?
    `Hi ${clan.name}! I would love to join your clan for the '${roleToApply}' position.` :
    `Hi ${clan.name}! I'm enthusiastic about collaborating on upcoming hackathons with you.`;

  modal.classList.add("active");
}

function closeJoinRequestModal() {
  document.getElementById("join-request-modal").classList.remove("active");
}

function handleJoinRequestSubmit(event) {
  event.preventDefault();
  const clanId = document.getElementById("join-target-clan-id").value;
  const user = StorageService.getUser();
  const message = document.getElementById("join-message").value.trim();

  const applicantInfo = {
    applicantName: user.name,
    applicantEmail: user.email,
    degree: user.degree,
    branch: user.branch,
    skills: user.skills,
    message: message
  };

  const result = StorageService.requestToJoinClan(clanId, applicantInfo);
  closeJoinRequestModal();
  renderClans();

  if (result.success) {
    showToast("Request Sent! 🚀", result.message, "success");
  } else {
    showToast("Request Alert", result.message, "warning");
  }
}

function handleApproveRequest(clanId, requestId, approverRole) {
  const result = StorageService.approveJoinRequest(clanId, requestId, approverRole);
  if (result.success) {
    showToast("Member Admitted! 🎉", result.message, "success");
    openClanDetailModal(clanId, 'requests');
    renderClans();
    renderUserProfileNav();
  } else {
    showToast("Approval Failed", result.message, "warning");
  }
}

function handleRejectRequest(clanId, requestId) {
  const result = StorageService.rejectJoinRequest(clanId, requestId);
  if (result.success) {
    showToast("Request Rejected", result.message, "info");
    openClanDetailModal(clanId, 'requests');
    renderClans();
  }
}

/* -------------------------------------------------------------------------- */
/* 16. DUAL-APPROVAL MEMBER REMOVAL                                           */
/* -------------------------------------------------------------------------- */
function triggerRemoveMemberPrompt(clanId, memberId, memberName, voterRole) {
  const modal = document.getElementById("dual-approval-modal");
  document.getElementById("remove-member-clan-id").value = clanId;
  document.getElementById("remove-member-id").value = memberId;
  document.getElementById("remove-member-target-name").textContent = memberName;

  const clan = StorageService.getClanById(clanId);
  const existingVote = clan.removalVotes && clan.removalVotes[memberId];

  const statusText = document.getElementById("removal-vote-status-text");
  if (existingVote) {
    statusText.innerHTML = `Leader Vote: ${existingVote.leaderApproved ? 'Approved' : 'Pending'} | Co-Leader Vote: ${existingVote.coLeaderApproved ? 'Approved' : 'Pending'}`;
  } else {
    statusText.textContent = "Status: 0/2 Votes";
  }

  modal.classList.add("active");
}

function closeDualApprovalModal() {
  document.getElementById("dual-approval-modal").classList.remove("active");
}

function submitRemovalVote(voterRole) {
  const clanId = document.getElementById("remove-member-clan-id").value;
  const memberId = document.getElementById("remove-member-id").value;

  const result = StorageService.voteToRemoveMember(clanId, memberId, voterRole);
  closeDualApprovalModal();
  openClanDetailModal(clanId, 'roster');
  renderClans();

  if (result.fullyRemoved) {
    showToast("Member Removed", result.message, "danger");
  } else {
    showToast("Vote Recorded (1/2)", result.message, "warning");
  }
}

/* -------------------------------------------------------------------------- */
/* 17. ADMIN ADD HACKATHON                                                    */
/* -------------------------------------------------------------------------- */
function openAdminEventModal() {
  document.getElementById("admin-event-modal").classList.add("active");
}

function closeAdminEventModal() {
  document.getElementById("admin-event-modal").classList.remove("active");
}

function handleCreateEventSubmit(event) {
  event.preventDefault();

  const newComp = {
    id: "comp-" + Date.now(),
    title: document.getElementById("event-title-input").value.trim(),
    organization: document.getElementById("event-org-input").value.trim(),
    status: "Registration Open",
    badgeClass: "badge-orange",
    deadline: "Upcoming",
    prizePool: document.getElementById("event-prize-input").value.trim() || "₹1,00,000 Total",
    teamSize: document.getElementById("event-teamsize-input").value.trim() || "3 - 6 Members",
    description: document.getElementById("event-desc-input").value.trim() || "Exciting hackathon opportunity for campus innovators.",
    link: document.getElementById("event-link-input").value.trim() || "#"
  };

  StorageService.addCompetition(newComp);
  closeAdminEventModal();
  renderCompetitions();
  showToast("Hackathon Published! 🏆", `${newComp.title} has been added.`, "success");
}

/* -------------------------------------------------------------------------- */
/* 18. NOTIFICATIONS DRAWER                                                   */
/* -------------------------------------------------------------------------- */
function toggleNotificationsDrawer() {
  const drawer = document.getElementById("notifications-dropdown");
  if (!drawer) return;

  const isVisible = drawer.style.display === "block";
  if (isVisible) {
    drawer.style.display = "none";
  } else {
    renderNotificationsList();
    drawer.style.display = "block";
    StorageService.markAllNotificationsRead();
    renderUserProfileNav();
  }
}

function renderNotificationsList() {
  const listContainer = document.getElementById("notifs-list-container");
  if (!listContainer) return;

  const notifs = StorageService.getNotifications();
  if (notifs.length === 0) {
    listContainer.innerHTML = `<p style="text-align: center; color: var(--text-dark-muted); padding: 18px 0;">No notifications.</p>`;
    return;
  }

  listContainer.innerHTML = notifs.map(n => `
    <div style="padding: 10px 14px; border-bottom: 1px solid var(--border-light); ${!n.isRead ? 'background: #FAF5FF;' : ''}">
      <div style="font-weight: 700; font-size: 0.82rem; color: var(--text-dark-primary);">${n.title}</div>
      <div style="font-size: 0.76rem; color: var(--text-dark-secondary);">${n.message}</div>
      <div style="font-size: 0.68rem; color: var(--text-dark-muted); margin-top: 2px;">${n.time}</div>
    </div>
  `).join('');
}

document.addEventListener("click", (e) => {
  const drawer = document.getElementById("notifications-dropdown");
  const notifBtn = document.getElementById("nav-notif-btn");
  if (drawer && drawer.style.display === "block" && !drawer.contains(e.target) && !notifBtn.contains(e.target)) {
    drawer.style.display = "none";
  }
});

/* -------------------------------------------------------------------------- */
/* 19. TOAST & NAVIGATION EVENTS                                              */
/* -------------------------------------------------------------------------- */
function showToast(title, message, type = "info") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = "toast";

  const iconMap = { success: "✅", warning: "⚠️", danger: "❌", info: "💡" };

  toast.innerHTML = `
    <span class="toast-icon">${iconMap[type] || '💡'}</span>
    <div class="toast-content">
      <div class="toast-title">${title}</div>
      <div class="toast-msg">${message}</div>
    </div>
  `;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(100%)";
    toast.style.transition = "all 0.3s ease";
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function setupEventListeners() {
  document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      document.querySelectorAll(".nav-link").forEach(l => l.classList.remove("active"));
      link.classList.add("active");

      const tab = link.getAttribute("data-tab");
      activeTab = tab;

      const sectionTitle = document.getElementById("clans-section-title");
      if (tab === "my-clans") {
        sectionTitle.innerHTML = `<i class="fas fa-shield-alt" style="color: var(--primary-purple);"></i> My <span class="highlight">Clans</span>`;
      } else if (tab === "recruitment") {
        sectionTitle.innerHTML = `<i class="fas fa-bullhorn" style="color: var(--primary-orange);"></i> Open For <span style="color: var(--primary-orange);">Recruitment</span>`;
      } else if (tab === "competitions") {
        window.scrollTo({ top: document.getElementById("competitions-section").offsetTop - 80, behavior: "smooth" });
        return;
      } else {
        sectionTitle.innerHTML = `Recommended Clans <span class="highlight">For You</span> 👏`;
      }

      renderClans();
    });
  });

  document.querySelectorAll(".filter-pill").forEach(pill => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".filter-pill").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      currentActiveFilter = pill.getAttribute("data-filter");
      renderClans();
    });
  });

  const searchInput = document.getElementById("nav-search-input");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderClans();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
      e.preventDefault();
      if (searchInput) searchInput.focus();
    }
  });
}
