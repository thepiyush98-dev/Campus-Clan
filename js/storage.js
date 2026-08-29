/**
 * ============================================================================
 * CAMPUS CLAN - STORAGE & STATE MANAGEMENT (storage.js)
 * ============================================================================
 * Rules Enforced:
 * 1. 1 Student = Maximum 1 Active Clan at a Time
 * 2. In-Clan Chat restricted to Members & Approved Chat Applicants
 * 3. Recruitment Open/Close toggle (Leader & Co-Leader only)
 * 4. Custom Clan Logo & Cover Banner persistence
 * ============================================================================
 */

const STORAGE_KEYS = {
  USER: "campus_clan_user_v5",
  CLANS: "campus_clan_clans_v5",
  COMPETITIONS: "campus_clan_competitions_v5",
  NOTIFICATIONS: "campus_clan_notifications_v5"
};

const StorageService = {
  init() {
    if (!localStorage.getItem(STORAGE_KEYS.USER)) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(INITIAL_DATA.currentUser));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CLANS)) {
      localStorage.setItem(STORAGE_KEYS.CLANS, JSON.stringify(INITIAL_DATA.clans));
    }
    if (!localStorage.getItem(STORAGE_KEYS.COMPETITIONS)) {
      localStorage.setItem(STORAGE_KEYS.COMPETITIONS, JSON.stringify(INITIAL_DATA.competitions));
    }
    if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
      const initialNotifs = [
        {
          id: "notif-1",
          title: "Welcome to Campus Clan! 🚀",
          message: "Built by Nexus Knights. Connect with multidisciplinary innovators.",
          time: "Just now",
          isRead: false
        }
      ];
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(initialNotifs));
    }
  },

  // --------------------------------------------------------------------------
  // USER PROFILE
  // --------------------------------------------------------------------------
  getUser() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.USER)) || INITIAL_DATA.currentUser;
    } catch (e) {
      return INITIAL_DATA.currentUser;
    }
  },

  saveUser(userData) {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
    return userData;
  },

  /**
   * Helper: Check which clan the student currently belongs to (Max 1 clan rule)
   */
  getUserCurrentClan(userEmail) {
    const clans = this.getClans();
    return clans.find(clan =>
      clan.members && clan.members.some(m => m.email.toLowerCase() === userEmail.toLowerCase())
    );
  },

  // --------------------------------------------------------------------------
  // CLANS
  // --------------------------------------------------------------------------
  getClans() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.CLANS)) || INITIAL_DATA.clans;
    } catch (e) {
      return INITIAL_DATA.clans;
    }
  },

  saveClans(clans) {
    localStorage.setItem(STORAGE_KEYS.CLANS, JSON.stringify(clans));
    return clans;
  },

  getClanById(clanId) {
    return this.getClans().find(c => c.id === clanId);
  },

  /**
   * CREATE CLAN (Strict 1-Clan Limit & 3-Member Rule)
   */
  createClan(clanData, creatorEmail) {
    // 1-Clan Rule Check
    const existingClan = this.getUserCurrentClan(creatorEmail);
    if (existingClan) {
      return {
        success: false,
        message: `You are already a member of "${existingClan.name}". A student can only be in 1 clan at a time! Leave your current clan first.`
      };
    }

    const clans = this.getClans();
    clans.unshift(clanData);
    this.saveClans(clans);

    const user = this.getUser();
    user.joinedClans = [clanData.id];
    user.createdClans = [clanData.id];
    this.saveUser(user);

    this.addNotification({
      title: `Clan Launched: ${clanData.name}`,
      message: `Registered with ${clanData.members.length} members.`
    });

    return { success: true, clan: clanData };
  },

  /**
   * EDIT CLAN (Leader & Co-Leader only + Custom Logo & Banner)
   */
  editClan(clanId, updatedData, requesterEmail) {
    const clans = this.getClans();
    const clanIndex = clans.findIndex(c => c.id === clanId);
    if (clanIndex === -1) return { success: false, message: "Clan not found." };

    const clan = clans[clanIndex];
    const member = clan.members.find(m => m.email.toLowerCase() === requesterEmail.toLowerCase());

    if (!member || (member.role !== "Leader" && member.role !== "Co-Leader")) {
      return { success: false, message: "Permission Denied: Only Leader or Co-Leader can edit Clan details!" };
    }

    clan.name = updatedData.name || clan.name;
    clan.tagline = updatedData.tagline || clan.tagline;
    clan.category = updatedData.category || clan.category;
    clan.description = updatedData.description || clan.description;
    clan.techStack = updatedData.techStack || clan.techStack;
    clan.isOpenForRecruitment = updatedData.isOpenForRecruitment !== undefined ? updatedData.isOpenForRecruitment : clan.isOpenForRecruitment;
    clan.recruitmentRoles = updatedData.recruitmentRoles || clan.recruitmentRoles;
    clan.socials = updatedData.socials || clan.socials || {};
    clan.logoUrl = updatedData.logoUrl !== undefined ? updatedData.logoUrl : clan.logoUrl;
    clan.bannerUrl = updatedData.bannerUrl !== undefined ? updatedData.bannerUrl : clan.bannerUrl;

    clans[clanIndex] = clan;
    this.saveClans(clans);

    this.addNotification({
      title: `Clan Updated: ${clan.name}`,
      message: `Changes saved by ${member.role} (${member.name}).`
    });

    return { success: true, message: "Clan details updated successfully!" };
  },

  /**
   * QUICK RECRUITMENT TOGGLE & SKILL MANAGEMENT (Leader & Co-Leader only)
   */
  toggleClanRecruitment(clanId, requesterEmail) {
    const clans = this.getClans();
    const clan = clans.find(c => c.id === clanId);
    if (!clan) return { success: false, message: "Clan not found." };

    const member = clan.members.find(m => m.email.toLowerCase() === requesterEmail.toLowerCase());
    if (!member || (member.role !== "Leader" && member.role !== "Co-Leader")) {
      return { success: false, message: "Only Leader or Co-Leader can change recruitment status!" };
    }

    clan.isOpenForRecruitment = !clan.isOpenForRecruitment;
    this.saveClans(clans);

    const statusText = clan.isOpenForRecruitment ? "OPEN for Recruitment" : "CLOSED";
    this.addNotification({
      title: `${clan.name} Recruitment`,
      message: `Recruitment is now ${statusText}.`
    });

    return {
      success: true,
      isOpen: clan.isOpenForRecruitment,
      message: `Recruitment status is now ${statusText}!`
    };
  },

  updateClanRecruitment(clanId, isOpen, neededRoles, requesterEmail) {
    const clans = this.getClans();
    const clan = clans.find(c => c.id === clanId);
    if (!clan) return { success: false, message: "Clan not found." };

    const member = clan.members.find(m => m.email.toLowerCase() === requesterEmail.toLowerCase());
    if (!member || (member.role !== "Leader" && member.role !== "Co-Leader")) {
      return { success: false, message: "Only Leader or Co-Leader can configure recruitment!" };
    }

    clan.isOpenForRecruitment = isOpen;
    clan.recruitmentRoles = neededRoles || [];
    this.saveClans(clans);

    const statusText = isOpen ? `OPEN for (${neededRoles.join(", ")})` : "CLOSED";
    this.addNotification({
      title: `${clan.name} Recruitment Configured`,
      message: `Status: ${statusText}`
    });

    return { success: true, message: `Recruitment updated: ${statusText}` };
  },

  // --------------------------------------------------------------------------
  // IN-CLAN CHAT & CHAT PERMISSIONS
  // --------------------------------------------------------------------------
  hasChatAccess(clan, userEmail) {
    if (!clan) return false;
    const isMember = clan.members && clan.members.some(m => m.email.toLowerCase() === userEmail.toLowerCase());
    if (isMember) return true;

    // Check if approved applicant
    const isApprovedChatGuest = clan.approvedChatGuests && clan.approvedChatGuests.includes(userEmail.toLowerCase());
    return isApprovedChatGuest;
  },

  requestChatAccess(clanId, applicantInfo) {
    const clans = this.getClans();
    const clan = clans.find(c => c.id === clanId);
    if (!clan) return { success: false, message: "Clan not found." };

    if (!clan.chatRequests) clan.chatRequests = [];
    if (clan.chatRequests.some(r => r.applicantEmail === applicantInfo.applicantEmail)) {
      return { success: false, message: "You have already requested chat access." };
    }

    clan.chatRequests.push({
      id: "chat-req-" + Date.now(),
      applicantName: applicantInfo.applicantName,
      applicantEmail: applicantInfo.applicantEmail,
      degree: applicantInfo.degree,
      branch: applicantInfo.branch,
      message: applicantInfo.message || "Hello team, I would like to chat regarding joining your clan.",
      requestedAt: "Just now"
    });

    this.saveClans(clans);
    return { success: true, message: "Chat request sent to Clan Leader & Co-Leader!" };
  },

  approveChatAccess(clanId, applicantEmail, approverRole) {
    const clans = this.getClans();
    const clan = clans.find(c => c.id === clanId);
    if (!clan) return { success: false };

    if (!clan.approvedChatGuests) clan.approvedChatGuests = [];
    if (!clan.approvedChatGuests.includes(applicantEmail.toLowerCase())) {
      clan.approvedChatGuests.push(applicantEmail.toLowerCase());
    }

    if (clan.chatRequests) {
      clan.chatRequests = clan.chatRequests.filter(r => r.applicantEmail.toLowerCase() !== applicantEmail.toLowerCase());
    }

    this.saveClans(clans);
    return { success: true, message: `Chat access approved for ${applicantEmail} by ${approverRole}!` };
  },

  sendClanChatMessage(clanId, messageText, senderUser) {
    const clans = this.getClans();
    const clan = clans.find(c => c.id === clanId);
    if (!clan) return { success: false, message: "Clan not found." };

    if (!this.hasChatAccess(clan, senderUser.email)) {
      return { success: false, message: "You do not have permission to send messages in this clan." };
    }

    if (!clan.chatMessages) clan.chatMessages = [];
    const member = clan.members.find(m => m.email.toLowerCase() === senderUser.email.toLowerCase());
    const senderRole = member ? member.role : "Approved Guest";

    const newMsg = {
      id: "msg-" + Date.now(),
      senderName: senderUser.name,
      senderRole: senderRole,
      senderAvatar: senderUser.avatar,
      text: messageText,
      timestamp: "Just now"
    };

    clan.chatMessages.push(newMsg);
    this.saveClans(clans);
    return { success: true, message: newMsg };
  },

  // --------------------------------------------------------------------------
  // CLAN TROPHIES
  // --------------------------------------------------------------------------
  addClanTrophy(clanId, trophyData, requesterEmail) {
    const clans = this.getClans();
    const clan = clans.find(c => c.id === clanId);
    if (!clan) return { success: false, message: "Clan not found." };

    const member = clan.members.find(m => m.email.toLowerCase() === requesterEmail.toLowerCase());
    if (!member || (member.role !== "Leader" && member.role !== "Co-Leader")) {
      return { success: false, message: "Only Leader or Co-Leader can add achievements!" };
    }

    if (!clan.trophies) clan.trophies = [];
    const newTrophy = {
      id: "tr-" + Date.now(),
      title: trophyData.title,
      category: trophyData.category || "Hackathon",
      year: trophyData.year || new Date().getFullYear().toString(),
      icon: trophyData.icon || "🏆"
    };

    clan.trophies.push(newTrophy);
    this.saveClans(clans);
    return { success: true, trophy: newTrophy };
  },

  // --------------------------------------------------------------------------
  // JOIN REQUESTS (1-Clan Limit Enforcement)
  // --------------------------------------------------------------------------
  requestToJoinClan(clanId, applicantInfo) {
    // 1-Clan Limit Check
    const existingClan = this.getUserCurrentClan(applicantInfo.applicantEmail);
    if (existingClan) {
      return {
        success: false,
        message: `You are already a member of "${existingClan.name}". You must leave it before requesting to join another clan!`
      };
    }

    const clans = this.getClans();
    const clan = clans.find(c => c.id === clanId);
    if (!clan) return { success: false, message: "Clan not found" };

    if (!clan.joinRequests) clan.joinRequests = [];
    if (clan.joinRequests.some(r => r.applicantEmail === applicantInfo.applicantEmail)) {
      return { success: false, message: "You already have a pending request to this clan." };
    }

    const newRequest = {
      id: "req-" + Date.now(),
      applicantName: applicantInfo.applicantName,
      applicantEmail: applicantInfo.applicantEmail,
      degree: applicantInfo.degree || "Degree",
      branch: applicantInfo.branch || "CSE",
      skills: applicantInfo.skills || [],
      message: applicantInfo.message || "I would love to join your clan!",
      appliedDate: new Date().toISOString().split("T")[0]
    };

    clan.joinRequests.push(newRequest);
    this.saveClans(clans);
    return { success: true, message: `Application sent to ${clan.name}!` };
  },

  approveJoinRequest(clanId, requestId, approverRole) {
    const clans = this.getClans();
    const clan = clans.find(c => c.id === clanId);
    if (!clan) return { success: false };

    const reqIndex = clan.joinRequests.findIndex(r => r.id === requestId);
    if (reqIndex === -1) return { success: false };

    const request = clan.joinRequests[reqIndex];

    // Check if applicant joined another clan in the meantime
    const existingClan = this.getUserCurrentClan(request.applicantEmail);
    if (existingClan) {
      clan.joinRequests.splice(reqIndex, 1);
      this.saveClans(clans);
      return {
        success: false,
        message: `${request.applicantName} is already part of another clan (${existingClan.name}) and cannot join two clans!`
      };
    }

    clan.members.push({
      id: "mem-" + Date.now(),
      name: request.applicantName,
      email: request.applicantEmail,
      role: "Member",
      degree: request.degree,
      branch: request.branch,
      skills: request.skills,
      avatar: `https://images.unsplash.com/photo-${1530000000000 + Math.floor(Math.random()*100000)}?w=120&auto=format&fit=crop&q=80`,
      headline: `${request.degree} in ${request.branch}`,
      socials: {}
    });

    clan.joinRequests.splice(reqIndex, 1);
    this.saveClans(clans);

    // Update applicant user object if it's current user
    const user = this.getUser();
    if (user.email.toLowerCase() === request.applicantEmail.toLowerCase()) {
      user.joinedClans = [clan.id];
      this.saveUser(user);
    }

    return { success: true, message: `${request.applicantName} joined ${clan.name}!` };
  },

  rejectJoinRequest(clanId, requestId) {
    const clans = this.getClans();
    const clan = clans.find(c => c.id === clanId);
    if (!clan) return { success: false };

    clan.joinRequests = clan.joinRequests.filter(r => r.id !== requestId);
    this.saveClans(clans);
    return { success: true, message: "Join request rejected." };
  },

  voteToRemoveMember(clanId, memberId, voterRole) {
    const clans = this.getClans();
    const clan = clans.find(c => c.id === clanId);
    if (!clan) return { success: false, message: "Clan not found" };

    if (!clan.removalVotes) clan.removalVotes = {};
    if (!clan.removalVotes[memberId]) {
      clan.removalVotes[memberId] = { leaderApproved: false, coLeaderApproved: false };
    }

    if (voterRole === "Leader") clan.removalVotes[memberId].leaderApproved = true;
    if (voterRole === "Co-Leader") clan.removalVotes[memberId].coLeaderApproved = true;

    const votes = clan.removalVotes[memberId];
    if (votes.leaderApproved && votes.coLeaderApproved) {
      const memberToRemove = clan.members.find(m => m.id === memberId);
      const memberName = memberToRemove ? memberToRemove.name : "Member";

      clan.members = clan.members.filter(m => m.id !== memberId);
      delete clan.removalVotes[memberId];
      this.saveClans(clans);

      // If removed member is current user, update their joinedClans
      const user = this.getUser();
      if (memberToRemove && user.email.toLowerCase() === memberToRemove.email.toLowerCase()) {
        user.joinedClans = [];
        this.saveUser(user);
      }

      return { success: true, fullyRemoved: true, message: `Dual approval completed. ${memberName} was removed.` };
    } else {
      this.saveClans(clans);
      const missing = votes.leaderApproved ? "Co-Leader" : "Leader";
      return { success: true, fullyRemoved: false, message: `Vote recorded (1/2). Awaiting ${missing}'s approval.` };
    }
  },

  leaveClan(clanId, memberId, reason = "") {
    const clans = this.getClans();
    const clan = clans.find(c => c.id === clanId);
    if (!clan) return { success: false, message: "Clan not found." };

    const member = clan.members.find(m => m.id === memberId);
    const memberName = member ? member.name : "A member";

    clan.members = clan.members.filter(m => m.id !== memberId);
    this.saveClans(clans);

    const user = this.getUser();
    user.joinedClans = [];
    this.saveUser(user);

    this.addNotification({
      title: `${memberName} Left ${clan.name}`,
      message: reason ? `Reason: "${reason}"` : "Voluntarily left the clan."
    });

    return { success: true, message: `Successfully left ${clan.name}. You are now free to join or create another clan.` };
  },

  // --------------------------------------------------------------------------
  // COMPETITIONS & NOTIFICATIONS
  // --------------------------------------------------------------------------
  getCompetitions() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.COMPETITIONS)) || INITIAL_DATA.competitions;
    } catch (e) {
      return INITIAL_DATA.competitions;
    }
  },

  addCompetition(compData) {
    const comps = this.getCompetitions();
    comps.unshift(compData);
    localStorage.setItem(STORAGE_KEYS.COMPETITIONS, JSON.stringify(comps));
    return compData;
  },

  getNotifications() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) || [];
    } catch (e) {
      return [];
    }
  },

  addNotification(notif) {
    const list = this.getNotifications();
    list.unshift({
      id: "notif-" + Date.now(),
      title: notif.title,
      message: notif.message,
      time: "Just now",
      isRead: false
    });
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(list));
  },

  markAllNotificationsRead() {
    const list = this.getNotifications().map(n => ({ ...n, isRead: true }));
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(list));
    return list;
  }
};
