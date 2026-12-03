export const siteContent = {
  brand: {
    name: 'Newzlify',
    tagline: 'Opportunities Worth Your Time',
  },
  navLinks: [
    { label: 'Why Newzlify', href: '#benefits' },
    { label: 'Feed Preview', href: '#workspace' },
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#adoption' },
    { label: 'FAQ', href: '#faq' },
  ],
  hero: {
    headlineSans: 'Find opportunities ',
    headlineItalicDark: 'worth ',
    headlineItalicViolet: 'your time',
    supportingCopy:
      'Curated hackathons, internships, scholarships\nand competitions matched to your profile',
    scrollIndicator: 'SCROLL DOWN',
  },
  benefits: {
    headingSans: 'Why builders ',
    headingItalic: 'choose',
    headingRest: ' Newzlify',
    cards: [
      {
        id: 'matching',
        title: 'Profile Match Scoring',
        description:
          'Every hackathon, internship, and fellowship is scored from 0–100% against your skills and location.',
        icon: 'Layers',
        badge: 'Matching',
      },
      {
        id: 'verified',
        title: 'Verified Deadlines & Rewards',
        description:
          'Clear prize pools, monthly stipends, team sizes, and countdowns—zero expired links or guesswork.',
        icon: 'Users',
        badge: 'Clarity',
      },
      {
        id: 'unified',
        title: 'One Curated Feed',
        description:
          'Filter by Remote, In-person, or Hybrid across hackathons and internships without tab overload.',
        icon: 'Terminal',
        badge: 'Focus',
      },
    ],
  },
  workspace: {
    headingSans: 'One curated feed',
    headingItalicPrefix: 'for every ',
    headingItalic: 'opportunity',
    supporting:
      'Sign in to browse live hackathons, paid internships, featured picks, and deadline countdowns in one focused workspace.',
    sidebarItems: [
      { name: 'Explore All', active: true },
      { name: 'Featured Picks' },
      { name: 'Hackathons' },
      { name: 'Internships' },
      { name: 'Closing Soon' },
      { name: 'Saved List' },
    ],
    columns: [
      {
        id: 'hackathons',
        title: 'Hackathons',
        count: 2,
        color: 'border-l-indigo-500',
        tasks: [
          {
            id: 'opp-1',
            title: 'Build for Karachi: 48-Hour Civic Tech Hackathon',
            tag: '94% Match',
            tagColor: 'bg-indigo-100 text-indigo-700',
            due: '17 days left',
            assignee: 'KT',
            priority: 'PKR 500k pool',
          },
          {
            id: 'opp-2',
            title: 'Global AI Agents Build Sprint',
            tag: '89% Match',
            tagColor: 'bg-purple-100 text-purple-700',
            due: '12 days left',
            assignee: 'OB',
            priority: 'USD 10k prizes',
          },
        ],
      },
      {
        id: 'internships',
        title: 'Internships',
        count: 2,
        color: 'border-l-emerald-400',
        tasks: [
          {
            id: 'opp-3',
            title: 'Frontend Developer Intern — Remote',
            tag: '91% Match',
            tagColor: 'bg-emerald-100 text-emerald-700',
            due: '25 days left',
            assignee: 'OL',
            priority: 'PKR 60k/mo',
          },
          {
            id: 'opp-4',
            title: 'Full-Stack Engineering Intern',
            tag: '87% Match',
            tagColor: 'bg-sky-100 text-sky-700',
            due: '19 days left',
            assignee: 'SN',
            priority: 'PKR 75k/mo',
          },
        ],
      },
      {
        id: 'featured',
        title: 'Featured',
        count: 1,
        color: 'border-l-amber-400',
        tasks: [
          {
            id: 'opp-5',
            title: 'National Startup Pitch Challenge',
            tag: 'Featured',
            tagColor: 'bg-amber-100 text-amber-800',
            due: '33 days left',
            assignee: 'FC',
            priority: 'Seed Grant',
          },
        ],
      },
      {
        id: 'closing-soon',
        title: 'Closing Soon',
        count: 1,
        color: 'border-l-rose-400',
        tasks: [
          {
            id: 'opp-6',
            title: 'STEM Merit Undergraduate Scholarship',
            tag: 'Closing Soon',
            tagColor: 'bg-pink-100 text-pink-700',
            due: '6 days left',
            assignee: 'NF',
            priority: 'Full Tuition',
          },
        ],
      },
    ],
  },
  features: {
    headingSans: 'A closer ',
    headingItalic: 'look',
    headingRest: ' at Newzlify',
    featured: {
      title: 'Match & Fit Intelligence',
      description:
        'See exactly why each opportunity fits your background, with instant match scores, team size specs, and verified apply links.',
      badge: 'Core Feed',
      gradient: 'gradient-card-pink-lavender',
    },
    grid: [
      {
        id: 'featured',
        title: 'Featured Picks',
        description:
          'Spotlighted hackathons and roles curated for high impact, strong stipends, and open eligibility.',
        gradient: 'gradient-card-sky-cyan',
        stat: 'Curated',
        statLabel: 'Hand-picked active listings',
      },
      {
        id: 'filters',
        title: 'Precision Filtering',
        description:
          'Filter simultaneously by Remote, In-person, Hybrid, category, status, and minimum match score.',
        gradient: 'gradient-card-soft-pink',
        stat: '5+ Filters',
        statLabel: 'Mode, status, category & score',
      },
      {
        id: 'deadlines',
        title: 'Deadline Countdowns',
        description:
          'Sort by closing soon to prioritize urgent hackathons and internships before applications lock.',
        gradient: 'gradient-card-sky-cyan',
        stat: 'Live',
        statLabel: 'Real-time days-left tracking',
      },
      {
        id: 'sessions',
        title: 'Secure Member Access',
        description:
          'Protected JWT + httpOnly refresh sessions with multi-device sign-out keep your account safe.',
        gradient: 'gradient-card-lilac-violet',
        stat: '1-Click',
        statLabel: 'Session & device control',
      },
    ],
  },
  adoption: {
    headingSans: 'How builders ',
    headingItalic: 'use',
    headingRest: ' Newzlify',
    subtitle:
      'Create an account once to unlock the live feed and go from browsing to applying in minutes.',
    steps: [
      {
        num: '01',
        title: 'Create your free account',
        description:
          'Sign up with your name and email. Authentication is required to access the live opportunities and hackathons portal.',
      },
      {
        num: '02',
        title: 'Browse matched listings',
        description:
          'Explore active opportunities and hackathons ranked by match score, newest additions, or closing deadline.',
      },
      {
        num: '03',
        title: 'Filter by mode & category',
        description:
          'Narrow results to Remote internships, In-person city hackathons, featured picks, or 80%+ profile matches.',
      },
      {
        num: '04',
        title: 'Inspect fit & apply',
        description:
          'Review why each listing fits, bookmark favorites for later, and jump directly to official application portals.',
      },
    ],
  },
  pricing: {
    headingSans: 'Simple ',
    headingItalic: 'access',
    headingRest: ' for every builder.',
    subtitle:
      'Sign up free to explore every active hackathon and opportunity. Upgrade only when you want extra perks.',
    discountBadge: 'Save 20% yearly',
    plans: [
      {
        id: 'explorer',
        name: 'Explorer',
        priceMonthly: 0,
        priceYearly: 0,
        period: '/ month',
        description: 'For students and developers discovering opportunities.',
        popular: false,
        buttonText: 'Create Free Account',
        buttonVariant: 'outline',
        features: [
          'Full access to Opportunities & Hackathons',
          'Featured Picks & Overview insights',
          'Search, filter, sort & pagination',
          'Why-it-fits match breakdown',
          'Bookmark listings in your session',
        ],
      },
      {
        id: 'builder-pro',
        name: 'Builder Pro',
        priceMonthly: 9,
        priceYearly: 7,
        period: '/ month',
        description: 'For active applicants tracking multiple deadlines.',
        popular: true,
        buttonText: 'Sign Up & Get Started',
        buttonVariant: 'primary',
        badge: 'Most Popular',
        features: [
          'Everything in Explorer',
          'Priority 90%+ match notifications',
          'Weekly closing-soon deadline digest',
          'Multi-device secure session control',
          'Early access to featured cohorts',
          'Dedicated applicant support',
        ],
      },
      {
        id: 'campus',
        name: 'Campus & Clubs',
        priceMonthly: 29,
        priceYearly: 23,
        period: '/ org / month',
        description: 'For student societies, bootcamps, and incubators.',
        popular: false,
        buttonText: 'Register Organization',
        buttonVariant: 'outline',
        features: [
          'Curated hackathon & event spotlights',
          'Shared club opportunity boards',
          'Custom city & region focus feeds',
          'Verified organizer badges',
          'Priority listing review',
          'Dedicated onboarding contact',
        ],
      },
    ],
  },
  testimonials: {
    headingSans: 'Builders that moved ',
    headingItalic: 'faster',
    subtitle:
      'Students, engineers, and founders using Newzlify to land hackathons and internships.',
    items: [
      {
        id: 't-1',
        quote:
          'I used to find out about hackathons after registration closed. Newzlify surfaced a civic tech hackathon in Karachi two weeks early with exact team requirements.',
        author: 'Ayesha Siddiqui',
        role: 'CS Undergrad & Hackathon Finalist',
        avatarInitial: 'AS',
        avatarColor: 'bg-violet-100 text-violet-700',
      },
      {
        id: 't-2',
        quote:
          'Filtering strictly for Remote paid internships with an 80%+ match score saved hours of scrolling through irrelevant job boards.',
        author: 'Hamza Tariq',
        role: 'Frontend Intern, Orbit Labs',
        avatarInitial: 'HT',
        avatarColor: 'bg-sky-100 text-sky-700',
      },
      {
        id: 't-3',
        quote:
          'Having Featured Picks, deadlines, and the Why-It-Fits summary side by side makes deciding where to apply effortless.',
        author: 'Zainab Raza',
        role: 'Full-Stack Builder & Fellow',
        avatarInitial: 'ZR',
        avatarColor: 'bg-purple-100 text-purple-700',
      },
    ],
  },
  faq: {
    headingSans: 'Still have ',
    headingItalic: 'unanswered',
    headingRest: ' questions?',
    subtitle:
      'Everything you need to know about Newzlify, member accounts, and how listings work.',
    items: [
      {
        question: 'What is Newzlify and what can I find here?',
        answer:
          'Newzlify is a curated discovery platform for hackathons, paid internships, scholarships, competitions, and fellowships—organized with match scores, location modes, rewards, and live deadlines.',
      },
      {
        question: 'Why do I need to sign in or create an account?',
        answer:
          'Creating a free Newzlify account unlocks the live Explore portal, personalized match insights, saved bookmarks, and secure multi-device session management.',
      },
      {
        question: 'Is Newzlify free for students and builders?',
        answer:
          'Yes. The Explorer plan is completely free and gives you full access to active opportunities, hackathons, featured picks, search, filters, and detail views.',
      },
      {
        question: 'How are opportunities and hackathons filtered?',
        answer:
          'You can filter by status (Active, Upcoming, Closed), mode (Remote, In person, Hybrid), category, Featured status, minimum match score, and keyword search across title, organization, city, and fit notes.',
      },
      {
        question: 'How does Newzlify keep my account secure?',
        answer:
          'Authentication uses short-lived in-memory JWT access tokens paired with httpOnly refresh cookies, automatic token rotation, brute-force lockout protection, and one-click sign-out across all devices.',
      },
    ],
  },
  cta: {
    headingSans: 'Start finding',
    headingItalicPrefix: 'opportunities ',
    headingItalic: 'worth',
    headingRest: ' your time',
    supporting:
      'Sign in or create your free Newzlify account to unlock live hackathons, internships, and curated featured picks.',
    primaryButton: 'Create Free Account',
    secondaryButton: 'Sign In to Explore',
  },
  footer: {
    contactBar: {
      left: 'Have a question or listing to share?',
      email: 'hello@newzlify.com',
    },
    tagline:
      'Curated hackathons, internships, scholarships, and competitions matched to ambitious builders.',
    columns: [
      {
        title: 'Discover',
        links: [
          { label: 'Explore Feed', to: '/explore' },
          { label: 'Why Newzlify', href: '#benefits' },
          { label: 'Feed Preview', href: '#workspace' },
          { label: 'Platform Features', href: '#features' },
        ],
      },
      {
        title: 'Account',
        links: [
          { label: 'Sign In', to: '/login' },
          { label: 'Create Account', to: '/register' },
          { label: 'How It Works', href: '#adoption' },
          { label: 'Membership', href: '#pricing' },
        ],
      },
      {
        title: 'Resources',
        links: [
          { label: 'FAQ', href: '#faq' },
          { label: 'About', to: '/about' },
          { label: 'Contact', to: '/contact' },
        ],
      },
    ],
    copyright: '© 2026 Newzlify. All rights reserved.',
  },
};
