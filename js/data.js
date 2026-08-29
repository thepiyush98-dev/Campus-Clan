/**
 * ============================================================================
 * CAMPUS CLAN - SEED DATA (data.js)
 * ============================================================================
 * Is file me initial demo data hai:
 * - Current Student Profile
 * - Multi-disciplinary Clans (with Clan Socials & Trophies)
 * - Upcoming Competitions
 * - Nexus Knights Team & Developers Info
 * ============================================================================
 */

const INITIAL_DATA = {
  // 1. ABOUT US & DEVELOPERS DATA (NEXUS KNIGHTS TEAM)
  aboutProject: {
    title: "About Campus Clan",
    description: "We are Nexus Knights, a team of first-year students working together to develop the Student Management and Recruitment Web Application for college hackathons and multidisciplinary innovation.",
    creators: [
      {
        name: "Piyush Maurya",
        education: "B.Tech AI & DS, Geeks of Gurukul",
        role: "HTML, CSS, UI/UX Designing",
        bio: "Crafted the visual design system, UI components, animations, and frontend responsive layout.",
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=160&auto=format&fit=crop&q=80",
        socials: { linkedin: "https://linkedin.com", github: "https://github.com" }
      },
      {
        name: "Aloukik Sharma",
        education: "B.Tech AI & DS, Geeks of Gurukul",
        role: "Javascript Development, Research & Project Design",
        bio: "Engineered core application logic, matchmaking algorithms, and project architecture.",
        avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=160&auto=format&fit=crop&q=80",
        socials: { linkedin: "https://linkedin.com", github: "https://github.com" }
      },
      {
        name: "Aakash Wankhade",
        education: "B.Tech CSE",
        role: "Server-side Development & System Management",
        bio: "Handled data structures, state persistence, and system architecture planning.",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=160&auto=format&fit=crop&q=80",
        socials: { linkedin: "https://linkedin.com" }
      }
    ]
  },

  // 2. CURRENT LOGGED-IN STUDENT PROFILE
  currentUser: {
    id: "user-101",
    name: "Piyush Maurya",
    headline: "B.Tech AI & DS | UI/UX Designer & Frontend Developer",
    email: "piyush.dev@campus.edu",
    college: "Geeks of Gurukul",
    degree: "B.Tech / B.E",
    branch: "Artificial Intelligence & Data Science",
    year: "1st Year",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80",
    coverBanner: "linear-gradient(135deg, #1E1B4B 0%, #312E81 50%, #4338CA 100%)",
    skills: ["HTML5", "CSS3", "JavaScript", "UI/UX Design", "Figma", "Python", "Tailwind CSS"],
    bio: "First-year AI & DS student passionate about crafting pixel-perfect web experiences, user-centric interfaces, and collaborating on high-impact college hackathons.",
    // Flexible socials: Student can leave any field empty
    socials: {
      linkedin: "https://linkedin.com",
      github: "https://github.com",
      portfolio: "",
      twitter: "",
      instagram: ""
    },
    achievements: [
      { title: "Smart India Hackathon 2026 Participant", desc: "Building AI Student Management & Recruitment Platform", icon: "🚀" }
    ],
    createdClans: ["clan-nexus-knight"],
    joinedClans: ["clan-nexus-knight"]
  },

  // 3. CLANS LIST (Including Clan Social Handles & Trophies)
  clans: [
    {
      id: "clan-nexus-knight",
      name: "NEXUS KNIGHT",
      tagline: "Innovating at the edge of AI, Web platforms & Student Collaboration.",
      category: "AI/ML",
      description: "We are Nexus Knights, a team of first-year students working together to develop the Student Management and Recruitment Web Application for college hackathons and multi-disciplinary projects.",
      techStack: ["HTML5", "CSS3", "JavaScript", "Python", "UI/UX Design", "AI/ML"],
      initials: "NK",
      isFeatured: false,
      isOpenForRecruitment: true,
      recruitmentRoles: ["Backend Specialist", "Pitch Deck Specialist (BBA/B.Com)", "Data Analyst"],
      activeProjectsCount: 2,
      themeColor: "#6366F1",
      themeGradient: "linear-gradient(135deg, #1E1B4B 0%, #4338CA 100%)",
      
      // Clan Social Handles (Managed by Leader / Co-Leader)
      socials: {
        github: "https://github.com",
        discord: "https://discord.gg",
        linkedin: "https://linkedin.com",
        website: "https://campusclan.dev"
      },

      trophies: [
        { id: "tr-1", title: "Campus Innovation Sprint 2026", category: "College League", year: "2026", icon: "🏆", badgeColor: "#F59E0B" }
      ],

      members: [
        {
          id: "mem-1",
          name: "Piyush Maurya",
          email: "piyush.dev@campus.edu",
          role: "Leader",
          degree: "B.Tech",
          branch: "AI & Data Science (Geeks of Gurukul)",
          skills: ["HTML", "CSS", "UI/UX Design"],
          avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80",
          headline: "HTML, CSS & UI/UX Designer",
          socials: { linkedin: "https://linkedin.com", github: "https://github.com" }
        },
        {
          id: "mem-2",
          name: "Aloukik Sharma",
          email: "aloukik.s@campus.edu",
          role: "Co-Leader",
          degree: "B.Tech",
          branch: "AI & Data Science (Geeks of Gurukul)",
          skills: ["JavaScript", "Research", "Project Design"],
          avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=120&auto=format&fit=crop&q=80",
          headline: "JS Developer & Research Lead",
          socials: { linkedin: "https://linkedin.com", github: "https://github.com" }
        },
        {
          id: "mem-3",
          name: "Aakash Wankhade",
          email: "aakash.w@campus.edu",
          role: "Member",
          degree: "B.Tech",
          branch: "Computer Science & Engineering",
          skills: ["Server-side", "System Management", "Databases"],
          avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
          headline: "Server-side & Systems Dev",
          socials: { linkedin: "https://linkedin.com" }
        }
      ],

      chatMessages: [
        {
          id: "msg-1",
          senderName: "Piyush Maurya",
          senderRole: "Leader",
          senderAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80",
          text: "Welcome to Nexus Knights! The new simplified UI and recruitment workflows are ready.",
          timestamp: "Just now"
        }
      ],
      joinRequests: [],
      removalVotes: {}
    },

    {
      id: "clan-fintech-titans",
      name: "FinTech Titans",
      tagline: "Merging Financial Analytics, Business Pitches & Web Applications.",
      category: "FinTech",
      description: "A collaborative clan bridging B.Com, BBA and Tech coders to create algorithmic budgeting tools and national fintech pitches.",
      techStack: ["Financial Modeling", "React", "Python", "Power BI", "Pitching"],
      initials: "FT",
      isFeatured: false,
      isOpenForRecruitment: true,
      recruitmentRoles: ["Full Stack Dev", "Business Analyst (BBA/B.Com)"],
      activeProjectsCount: 2,
      themeColor: "#059669",
      themeGradient: "linear-gradient(135deg, #047857 0%, #10B981 100%)",
      socials: { linkedin: "https://linkedin.com" },
      trophies: [
        { id: "tr-2", title: "National FinTech Ideathon 2025 - Winner", category: "National", year: "2025", icon: "🏆", badgeColor: "#10B981" }
      ],
      members: [
        {
          id: "ft-1",
          name: "Aditi Singhania",
          email: "aditi.s@campus.edu",
          role: "Leader",
          degree: "B.Com",
          branch: "Financial Analytics",
          skills: ["Finance", "Pitching"],
          avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
          headline: "Finance & Strategy Lead",
          socials: { linkedin: "https://linkedin.com" }
        },
        {
          id: "ft-2",
          name: "Rajat Kapoor",
          email: "rajat.k@campus.edu",
          role: "Co-Leader",
          degree: "BCA",
          branch: "Computer Applications",
          skills: ["React", "Node.js"],
          avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80",
          headline: "Full-Stack Developer",
          socials: { linkedin: "https://linkedin.com" }
        },
        {
          id: "ft-3",
          name: "Mehul Saxena",
          email: "mehul.s@campus.edu",
          role: "Member",
          degree: "BBA",
          branch: "Marketing & Strategy",
          skills: ["Presentation", "Market Research"],
          avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=120&auto=format&fit=crop&q=80",
          headline: "Pitch & Marketing Specialist",
          socials: { linkedin: "https://linkedin.com" }
        }
      ],
      chatMessages: [],
      joinRequests: [],
      removalVotes: {}
    },

    {
      id: "clan-vogue-ui",
      name: "Vogue UI Studio",
      tagline: "Where design thinking meets clean frontend architecture.",
      category: "UI/UX",
      description: "Uniting designers and frontend developers to create award-winning UI/UX prototypes and interactive applications.",
      techStack: ["Figma", "UI/UX Design", "Next.js", "Tailwind CSS", "Animations"],
      initials: "VU",
      isFeatured: false,
      isOpenForRecruitment: true,
      recruitmentRoles: ["Motion Animator", "Frontend Tailwind Developer"],
      activeProjectsCount: 2,
      themeColor: "#E11D48",
      themeGradient: "linear-gradient(135deg, #BE123C 0%, #FB7185 100%)",
      socials: { website: "https://dribbble.com" },
      trophies: [
        { id: "tr-3", title: "Best UI/UX Design Trophy - DesignThon 2025", category: "National", year: "2025", icon: "🎨", badgeColor: "#FB7185" }
      ],
      members: [
        {
          id: "vu-1",
          name: "Tanvi Saxena",
          email: "tanvi.s@campus.edu",
          role: "Leader",
          degree: "B.Des",
          branch: "Product Design",
          skills: ["Figma", "UI/UX", "User Research"],
          avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&auto=format&fit=crop&q=80",
          headline: "UI/UX & Product Designer",
          socials: { linkedin: "https://linkedin.com" }
        },
        {
          id: "vu-2",
          name: "Karan Johar",
          email: "karan.j@campus.edu",
          role: "Co-Leader",
          degree: "B.Tech",
          branch: "Information Technology",
          skills: ["Next.js", "React", "Animations"],
          avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=120&auto=format&fit=crop&q=80",
          headline: "Frontend & Animation Dev",
          socials: { linkedin: "https://linkedin.com" }
        },
        {
          id: "vu-3",
          name: "Ishita Rao",
          email: "ishita.r@campus.edu",
          role: "Member",
          degree: "BBA",
          branch: "Design Management",
          skills: ["Design Thinking", "Copywriting"],
          avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=120&auto=format&fit=crop&q=80",
          headline: "UX Researcher",
          socials: { linkedin: "https://linkedin.com" }
        }
      ],
      chatMessages: [],
      joinRequests: [],
      removalVotes: {}
    },

    {
      id: "clan-codecraft",
      name: "CodeCraft",
      tagline: "Scalable cloud architectures and full-stack web platforms.",
      category: "Web Dev",
      description: "Dedicated to rapid prototyping, full-stack microservices, and crafting lightning-fast web applications.",
      techStack: ["React", "Node.js", "TypeScript", "Next.js", "MongoDB"],
      initials: "CC",
      isFeatured: false,
      isOpenForRecruitment: true,
      recruitmentRoles: ["Backend Node.js Dev", "TypeScript Dev"],
      activeProjectsCount: 2,
      themeColor: "#4F46E5",
      themeGradient: "linear-gradient(135deg, #4338CA 0%, #6366F1 100%)",
      socials: { github: "https://github.com" },
      trophies: [],
      members: [
        {
          id: "cc-1",
          name: "Siddharth Sen",
          email: "siddharth@campus.edu",
          role: "Leader",
          degree: "B.Tech",
          branch: "CSE",
          skills: ["Node.js", "MongoDB"],
          avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=120&auto=format&fit=crop&q=80",
          headline: "Backend Architect",
          socials: { linkedin: "https://linkedin.com" }
        },
        {
          id: "cc-2",
          name: "Riya Sharma",
          email: "riya.s@campus.edu",
          role: "Co-Leader",
          degree: "B.Sc",
          branch: "Computer Science",
          skills: ["React", "TypeScript"],
          avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80",
          headline: "Frontend Dev",
          socials: { linkedin: "https://linkedin.com" }
        },
        {
          id: "cc-3",
          name: "Harsh Patel",
          email: "harsh.p@campus.edu",
          role: "Member",
          degree: "BCA",
          branch: "Software Dev",
          skills: ["CSS", "Next.js"],
          avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=120&auto=format&fit=crop&q=80",
          headline: "Web Developer",
          socials: { linkedin: "https://linkedin.com" }
        }
      ],
      chatMessages: [],
      joinRequests: [],
      removalVotes: {}
    },

    {
      id: "clan-cybershield",
      name: "CyberShield Ops",
      tagline: "Defending networks & auditing smart contracts against zero-day exploits.",
      category: "Cyber Security",
      description: "Ethical hackers and security researchers focused on CTF challenges, web penetration testing, and security compliance.",
      techStack: ["Network Security", "Ethical Hacking", "Python", "Linux", "Cryptography"],
      initials: "CS",
      isFeatured: false,
      isOpenForRecruitment: true,
      recruitmentRoles: ["Penetration Tester", "Python Tool Dev"],
      activeProjectsCount: 1,
      themeColor: "#DC2626",
      themeGradient: "linear-gradient(135deg, #991B1B 0%, #EF4444 100%)",
      socials: { github: "https://github.com", discord: "https://discord.gg" },
      trophies: [
        { id: "tr-4", title: "Inter-College CTF 1st Rank", category: "National", year: "2025", icon: "🛡️", badgeColor: "#DC2626" }
      ],
      members: [
        {
          id: "cs-1",
          name: "Vikram Malhotra",
          email: "vikram.m@campus.edu",
          role: "Leader",
          degree: "B.Tech",
          branch: "Cyber Security",
          skills: ["Penetration Testing", "Linux"],
          avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80",
          headline: "Cyber Sec Lead",
          socials: { linkedin: "https://linkedin.com" }
        },
        {
          id: "cs-2",
          name: "Sneha Reddy",
          email: "sneha.r@campus.edu",
          role: "Co-Leader",
          degree: "BCA",
          branch: "Cloud Security",
          skills: ["Cryptography", "Python"],
          avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
          headline: "Cryptanalyst",
          socials: { linkedin: "https://linkedin.com" }
        },
        {
          id: "cs-3",
          name: "Aman Verma",
          email: "aman.v@campus.edu",
          role: "Member",
          degree: "B.Sc",
          branch: "Information Technology",
          skills: ["Wireshark", "Bash"],
          avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=120&auto=format&fit=crop&q=80",
          headline: "Network Analyst",
          socials: { linkedin: "https://linkedin.com" }
        }
      ],
      chatMessages: [],
      joinRequests: [],
      removalVotes: {}
    },

    {
      id: "clan-data-wizards",
      name: "DataWizards Lab",
      tagline: "Uncovering deep intelligence with Predictive Analytics & GenAI.",
      category: "Data Science",
      description: "Data scientists, statisticians, and visualizers transforming complex datasets into predictive machine learning pipelines.",
      techStack: ["Python", "Pandas", "PyTorch", "Tableau", "SQL", "Scikit-Learn"],
      initials: "DW",
      isFeatured: false,
      isOpenForRecruitment: true,
      recruitmentRoles: ["ML Engineer", "Data Visualizer (Tableau/Power BI)"],
      activeProjectsCount: 3,
      themeColor: "#2563EB",
      themeGradient: "linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)",
      socials: { github: "https://github.com" },
      trophies: [
        { id: "tr-5", title: "Kaggle Campus Sprint Winner", category: "National", year: "2026", icon: "📊", badgeColor: "#3B82F6" }
      ],
      members: [
        {
          id: "dw-1",
          name: "Arjun Mehta",
          email: "arjun.m@campus.edu",
          role: "Leader",
          degree: "B.Tech",
          branch: "AI & Data Science",
          skills: ["PyTorch", "Data Modeling"],
          avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=120&auto=format&fit=crop&q=80",
          headline: "Lead Data Scientist",
          socials: { linkedin: "https://linkedin.com" }
        },
        {
          id: "dw-2",
          name: "Divya Nair",
          email: "divya.n@campus.edu",
          role: "Co-Leader",
          degree: "B.Sc",
          branch: "Statistics & Math",
          skills: ["Tableau", "Statistical Modeling"],
          avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80",
          headline: "Statistician",
          socials: { linkedin: "https://linkedin.com" }
        },
        {
          id: "dw-3",
          name: "Rohit Bansal",
          email: "rohit.b@campus.edu",
          role: "Member",
          degree: "BBA",
          branch: "Business Analytics",
          skills: ["Power BI", "Market Analysis"],
          avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=120&auto=format&fit=crop&q=80",
          headline: "Analytics Lead",
          socials: { linkedin: "https://linkedin.com" }
        }
      ],
      chatMessages: [],
      joinRequests: [],
      removalVotes: {}
    },

    {
      id: "clan-appverse",
      name: "AppVerse Mobile",
      tagline: "Cross-platform mobile apps with buttery smooth animations.",
      category: "App Dev",
      description: "Building production-grade iOS & Android applications using Flutter, React Native, and Firebase backend.",
      techStack: ["Flutter", "Dart", "React Native", "Firebase", "REST APIs"],
      initials: "AV",
      isFeatured: false,
      isOpenForRecruitment: true,
      recruitmentRoles: ["Flutter Dev", "UI/UX Mobile Designer"],
      activeProjectsCount: 2,
      themeColor: "#0D9488",
      themeGradient: "linear-gradient(135deg, #0F766E 0%, #14B8A6 100%)",
      socials: { github: "https://github.com" },
      trophies: [],
      members: [
        {
          id: "av-1",
          name: "Ananya Roy",
          email: "ananya.r@campus.edu",
          role: "Leader",
          degree: "BCA",
          branch: "Mobile App Dev",
          skills: ["Flutter", "Dart"],
          avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&auto=format&fit=crop&q=80",
          headline: "Mobile Lead",
          socials: { linkedin: "https://linkedin.com" }
        },
        {
          id: "av-2",
          name: "Sameer Joshi",
          email: "sameer.j@campus.edu",
          role: "Co-Leader",
          degree: "B.Tech",
          branch: "IT",
          skills: ["React Native", "Firebase"],
          avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=120&auto=format&fit=crop&q=80",
          headline: "App Architect",
          socials: { linkedin: "https://linkedin.com" }
        },
        {
          id: "av-3",
          name: "Pooja Mishra",
          email: "pooja.m@campus.edu",
          role: "Member",
          degree: "B.Des",
          branch: "UI/UX",
          skills: ["Mobile UI", "Figma"],
          avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=120&auto=format&fit=crop&q=80",
          headline: "Mobile UI Designer",
          socials: { linkedin: "https://linkedin.com" }
        }
      ],
      chatMessages: [],
      joinRequests: [],
      removalVotes: {}
    },

    {
      id: "clan-blockchain-forge",
      name: "BlockChain Forge",
      tagline: "Decentralized protocols, smart contracts & Web3 innovation.",
      category: "Blockchain",
      description: "Pioneering decentralized finance, zero-knowledge proofs, and secure dApps for next-gen blockchain hackathons.",
      techStack: ["Solidity", "Ethereum", "Web3.js", "Rust", "Hardhat"],
      initials: "BF",
      isFeatured: false,
      isOpenForRecruitment: true,
      recruitmentRoles: ["Smart Contract Auditor", "Rust / Solana Dev"],
      activeProjectsCount: 1,
      themeColor: "#7C3AED",
      themeGradient: "linear-gradient(135deg, #6D28D9 0%, #8B5CF6 100%)",
      socials: { github: "https://github.com", discord: "https://discord.gg" },
      trophies: [
        { id: "tr-6", title: "ETH India Hackathon Finalist", category: "National", year: "2025", icon: "⛓️", badgeColor: "#8B5CF6" }
      ],
      members: [
        {
          id: "bf-1",
          name: "Kabir Khan",
          email: "kabir.k@campus.edu",
          role: "Leader",
          degree: "B.Tech",
          branch: "Computer Science",
          skills: ["Solidity", "Smart Contracts"],
          avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
          headline: "Web3 Architect",
          socials: { linkedin: "https://linkedin.com" }
        },
        {
          id: "bf-2",
          name: "Simran Kaur",
          email: "simran.k@campus.edu",
          role: "Co-Leader",
          degree: "B.Sc",
          branch: "Mathematics & CS",
          skills: ["Rust", "ZK-Proofs"],
          avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80",
          headline: "Cryptography Dev",
          socials: { linkedin: "https://linkedin.com" }
        },
        {
          id: "bf-3",
          name: "Deepak Choudhary",
          email: "deepak.c@campus.edu",
          role: "Member",
          degree: "B.Com",
          branch: "Finance & Fintech",
          skills: ["Tokenomics", "DeFi Modeling"],
          avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=120&auto=format&fit=crop&q=80",
          headline: "Tokenomics Analyst",
          socials: { linkedin: "https://linkedin.com" }
        }
      ],
      chatMessages: [],
      joinRequests: [],
      removalVotes: {}
    }
  ],

  // 4. UPCOMING COMPETITIONS / HACKATHONS
  competitions: [
    {
      id: "comp-1",
      title: "Smart India Hackathon 2026",
      organization: "Ministry of Education & AICTE",
      status: "Registration Open",
      badgeClass: "badge-purple",
      category: "National Level",
      deadline: "October 15, 2026",
      prizePool: "₹1,00,000 / Problem Statement",
      teamSize: "6 Members (Multidisciplinary)",
      description: "World's biggest open innovation hackathon solving real-world government and institutional problem statements.",
      tags: ["AI/ML", "Smart Education", "Agriculture", "FinTech", "CyberSec"],
      link: "https://sih.gov.in"
    },
    {
      id: "comp-2",
      title: "Hack2Skill National Sprint 2026",
      organization: "Hack2Skill Network",
      status: "Registration Open",
      badgeClass: "badge-orange",
      category: "Open Innovation",
      deadline: "November 5, 2026",
      prizePool: "₹2,50,000 Total Prize",
      teamSize: "3 - 5 Members",
      description: "48-hour continuous national hackathon targeting Generative AI, Next-Gen Fintech, and Web3 solutions.",
      tags: ["FinTech", "Web3", "GenAI", "Cloud"],
      link: "https://hack2skill.com"
    },
    {
      id: "comp-3",
      title: "Campus League Ideathon 2026",
      organization: "Campus Clan Network",
      status: "Coming Soon",
      badgeClass: "badge-slate",
      category: "Inter-University",
      deadline: "December 1, 2026",
      prizePool: "₹75,000 Total Prize",
      teamSize: "3 - 4 Members",
      description: "Annual multi-department software sprint uniting talent from B.Tech, BCA, BBA, B.Com, and Design.",
      tags: ["Web Dev", "UI/UX Design", "Business Pitch"],
      link: "#"
    }
  ]
};
