import { CapabilityGroup } from '../../types/portfolio';

export type DisciplineKey = keyof CapabilityGroup;

export interface DisciplineMeta {
  key: DisciplineKey;
  index: string;
  label: string;
  summary: string;
  deliverable: string;
  stackLabel: string;
}

export type PreviewKind = 'layout' | 'app' | 'motion' | 'backend' | 'code' | 'ai' | 'ship';

export interface LinkedProof {
  title: string;
  label: string;
  url: string;
}

export interface LayoutBlueprint {
  heading: string;
  subline: string;
  navLabels: [string, string, string];
  primaryCta: string;
  cards: [string, string, string];
}

export interface FlowStage {
  label: string;
  title: string;
  detail: string;
  snippet: string;
}

export interface CodePattern {
  label: string;
  complexity: string;
  summary: string;
  snippet: string;
}

export interface CapabilitySpec {
  description: string;
  deliverable: string;
  tools: string;
  highlights: [string, string, string];
  proof: LinkedProof;
  previewKind: PreviewKind;
  previewTitle: string;
  layoutBlueprint?: LayoutBlueprint;
  flowStages?: FlowStage[];
  codePatterns?: CodePattern[];
  shipCompare?: {
    beforeTitle: string;
    beforePoints: [string, string];
    afterTitle: string;
    afterPoints: [string, string];
  };
}

export const DISCIPLINES: DisciplineMeta[] = [
  {
    key: 'design',
    index: '01',
    label: 'Website Creator',
    summary:
      'Modern, responsive websites—personal portfolios, high-converting landing pages, multi-page business sites, and crisp UI/UX redesigns.',
    deliverable: 'Portfolios, Landing Pages & Business Sites',
    stackLabel: 'Next.js · React · Figma · SEO',
  },
  {
    key: 'development',
    index: '02',
    label: 'App & Full-Stack',
    summary:
      'Cross-platform Flutter mobile apps like KAMPUS alongside full-stack web backends built with React, Next.js, FastAPI, PostgreSQL & C++/Java.',
    deliverable: 'Flutter Mobile Apps & Full-Stack Web Apps',
    stackLabel: 'Flutter · Dart · React · FastAPI · SQL',
  },
  {
    key: 'aiWorkflows',
    index: '03',
    label: 'AI & ML Builds',
    summary:
      'Intelligent applications like RakshaNet AI and conversational chatbots combining Python ML pipelines with responsive web interfaces.',
    deliverable: 'AI-Powered Apps & Rapid Prototypes',
    stackLabel: 'Python · Scikit-Learn · Vibe Coding',
  },
  {
    key: 'craft',
    index: '04',
    label: 'CS Core & Craft',
    summary:
      'Grounded in Data Structures & Algorithms, Clean Architecture, auth & payments, SEO-aware markup, and reliable production deployments.',
    deliverable: 'Fast, Clean & Scalable Production Code',
    stackLabel: 'DSA · LeetCode · Clean Arch · Vercel',
  },
];

export const CAPABILITY_SPECS: Record<string, CapabilitySpec> = {
  'Portfolio Websites': {
    description:
      'Personal sites crafted to present your projects, journey, and downloadable resume cleanly to recruiters, founders, and clients.',
    deliverable: 'Interactive Personal Portfolio',
    tools: 'Next.js · React · TypeScript · Tailwind',
    highlights: [
      'Story-driven hero, case studies & direct live project links',
      'Instant PDF resume download & zero-friction contact flow',
      'Balanced typography & smooth motion across phone to desktop',
    ],
    proof: {
      title: 'Personal Portfolio',
      label: 'krishna-portfolio-one-tau.vercel.app',
      url: 'https://krishna-portfolio-one-tau.vercel.app/',
    },
    previewKind: 'layout',
    previewTitle: 'Portfolio Layout Blueprint',
    layoutBlueprint: {
      heading: 'Name & Role Hero',
      subline: 'Selected work, story & resume',
      navLabels: ['About', 'Projects', 'Contact'],
      primaryCta: 'Resume PDF',
      cards: ['Case Deck', 'Journey', 'Contact'],
    },
  },
  'Landing Pages': {
    description:
      'Focused single-page experiences structured around a clear value proposition, visual product proof, and one unmistakable call to action.',
    deliverable: 'Product Launch & Conversion Page',
    tools: 'React · Next.js · Motion · SEO',
    highlights: [
      'Above-the-fold visual hierarchy with one clear action',
      'Fast asset loading, crisp scroll reveals & mobile CTA comfort',
      'Built for campus apps, startups, events & client launches',
    ],
    proof: {
      title: 'KAMPUS Live Showcase',
      label: 'kampus-xi.vercel.app',
      url: 'https://kampus-xi.vercel.app',
    },
    previewKind: 'layout',
    previewTitle: 'Landing Page Funnel',
    layoutBlueprint: {
      heading: 'Single Core Hook',
      subline: 'Proof, features & instant signup',
      navLabels: ['Features', 'Preview', 'FAQ'],
      primaryCta: 'Get Started',
      cards: ['Feature Grid', 'Live Demo', 'CTA Strip'],
    },
  },
  'Business Websites': {
    description:
      'Multi-page websites for restaurants, clinics, stores, and growing brands—combining editorial visuals with real booking, catalog, or ordering flows.',
    deliverable: 'Multi-Page Business Platform',
    tools: 'React · Next.js · Tailwind · Responsive UI',
    highlights: [
      'Structured navigation for menus, services, booking & cart',
      'Domain-authentic color palette and luxury typographic polish',
      'Ready for real customers on mobile, tablet & widescreen',
    ],
    proof: {
      title: 'ÉLÉGANCE Restaurant',
      label: 'elegance-restaurant-swart.vercel.app',
      url: 'https://elegance-restaurant-swart.vercel.app/',
    },
    previewKind: 'layout',
    previewTitle: 'Business Site Structure',
    layoutBlueprint: {
      heading: 'Brand & Hero Visual',
      subline: 'Menu, booking & online ordering',
      navLabels: ['Menu', 'Reserve', 'Order'],
      primaryCta: 'Book Table',
      cards: ['Catalog', 'Booking', 'Reviews'],
    },
  },
  'Website Redesigns': {
    description:
      'Upgrading dated, cluttered websites into sharp, readable, mobile-ready products with cleaner hierarchy and faster navigation.',
    deliverable: 'Before-to-After UI Transformation',
    tools: 'Figma · Tailwind CSS · Next.js · Accessibility',
    highlights: [
      'Removes visual clutter, weak contrast & broken mobile spacing',
      'Establishes clear spacing rhythm & consistent button hierarchy',
      'Preserves working business content while elevating brand trust',
    ],
    proof: {
      title: 'MediSlot Smart Portal',
      label: 'medi-slot-zeta.vercel.app',
      url: 'https://medi-slot-zeta.vercel.app/',
    },
    previewKind: 'ship',
    previewTitle: 'Redesign Comparison',
    shipCompare: {
      beforeTitle: 'Legacy Layout',
      beforePoints: [
        'Dense text walls with inconsistent card spacing',
        'Unclear primary button & cramped mobile header',
      ],
      afterTitle: 'Redesigned System',
      afterPoints: [
        'Clean grid, balanced type scale & AA contrast',
        'Single-line nav, obvious CTA & smooth mobile flow',
      ],
    },
  },
  'Modern UI/UX & Figma': {
    description:
      'Wireframes, spacing tokens, typographic hierarchies, and interactive component systems planned carefully before production code begins.',
    deliverable: 'UI System & Interactive Prototype',
    tools: 'Figma · Design Tokens · Wireframes · UX Flows',
    highlights: [
      'Grid discipline across 4-col mobile, 8-col tablet & 12-col desktop',
      'Reusable button, card, form & navigation states with clear focus',
      'Task-first user flows tested for effortless navigation',
    ],
    proof: {
      title: 'KALAKRITI Marketplace',
      label: 'kalakriti-marketplace.vercel.app',
      url: 'https://kalakriti-marketplace.vercel.app/',
    },
    previewKind: 'layout',
    previewTitle: 'Design System & Grid',
    layoutBlueprint: {
      heading: 'Tokenized Type Scale',
      subline: '4 / 8 / 12-column responsive grid',
      navLabels: ['Tokens', 'Frames', 'Flows'],
      primaryCta: 'Inspect UI',
      cards: ['Spacing', 'Contrast', 'States'],
    },
  },
  'React & Next.js': {
    description:
      'Type-safe React and Next.js web applications built with modular components, smooth route transitions, and snappy interactive state.',
    deliverable: 'Production React / Next.js App',
    tools: 'React · Next.js · TypeScript · Motion',
    highlights: [
      'Reusable component architecture with strict TypeScript types',
      'GPU-composited animations tuned for snappy & editorial feel',
      'Clean state handling across filters, modals & live views',
    ],
    proof: {
      title: 'KALAKRITI Marketplace',
      label: 'kalakriti-marketplace.vercel.app',
      url: 'https://kalakriti-marketplace.vercel.app/',
    },
    previewKind: 'motion',
    previewTitle: 'Component & Motion Lab',
  },
  'Flutter & Dart (Mobile App)': {
    description:
      'Cross-platform mobile apps engineered with Flutter, Dart, and Riverpod—powering smooth native experiences like the KAMPUS Student Super App.',
    deliverable: 'Cross-Platform Android & Web App',
    tools: 'Flutter · Dart · Riverpod · GetIt · Dio',
    highlights: [
      'Modular feature folders separating UI, logic & API services',
      'Offline-friendly state caching and crisp 60fps scrolling',
      'Digital Student ID, AI Copilot, Study Hub & Marketplace in one app',
    ],
    proof: {
      title: 'KAMPUS Super App',
      label: 'kampus-xi.vercel.app',
      url: 'https://kampus-xi.vercel.app',
    },
    previewKind: 'app',
    previewTitle: 'KAMPUS Screen Flow',
    flowStages: [
      {
        label: 'Student ID',
        title: 'Digital Campus Identity',
        detail: 'QR-verified student pass, department info & instant campus profile.',
        snippet: 'Riverpod AsyncValue → StudentProfileCard',
      },
      {
        label: 'Study Hub',
        title: 'Notes, PYQs & Search',
        detail: 'Organized subject libraries with quick downloads and exam snapshots.',
        snippet: 'Dio REST Client → StudyRepositoryImpl',
      },
      {
        label: 'AI Copilot',
        title: 'Guided Study Assistant',
        detail: 'Doubt solving, quick flashcards & structured revision quizzes.',
        snippet: 'PromptService → StreamedMessageView',
      },
      {
        label: 'Market',
        title: 'Campus Community',
        detail: 'Clubs, events, placements & peer-to-peer student listings.',
        snippet: 'FeedNotifier → CampusListingGrid',
      },
    ],
  },
  'HTML5 · CSS3 · Tailwind': {
    description:
      'Semantic markup and Tailwind utility systems engineered for pixel-accurate responsiveness, clean accessibility, and lightweight CSS bundles.',
    deliverable: 'Responsive UI & Layout System',
    tools: 'HTML5 · CSS3 · Tailwind v4 · Flexbox/Grid',
    highlights: [
      'Semantic landmarks, keyboard focus rings & readable contrast',
      'Consistent breakpoints from compact 360px phones to 1440px screens',
      'Custom typography pairing & subtle paper/editorial textures',
    ],
    proof: {
      title: 'MediSlot Clinic Booking',
      label: 'medislot.warpkit.online',
      url: 'https://medislot.warpkit.online/',
    },
    previewKind: 'layout',
    previewTitle: 'Responsive Breakpoint Check',
    layoutBlueprint: {
      heading: 'Fluid Utility Grid',
      subline: 'Semantic HTML + Tailwind CSS v4',
      navLabels: ['Mobile', 'Tablet', 'Desktop'],
      primaryCta: 'Flex / Grid',
      cards: ['Header', 'Content', 'Footer'],
    },
  },
  'Node.js · FastAPI · SQL': {
    description:
      'Clean REST APIs, request validation, authentication endpoints, and relational SQL queries powering multi-user web and mobile applications.',
    deliverable: 'REST API & Backend Services',
    tools: 'FastAPI · Node.js · Express · REST · SQL',
    highlights: [
      'Typed Pydantic/TypeScript schemas for safe request validation',
      'Role-based access control for students, doctors & admins',
      'Predictable JSON contracts & clear error handling',
    ],
    proof: {
      title: 'MediSlot Clinic API',
      label: 'medislot.warpkit.online',
      url: 'https://medislot.warpkit.online/',
    },
    previewKind: 'backend',
    previewTitle: 'API Request Lifecycle',
    flowStages: [
      {
        label: 'Request',
        title: 'POST /api/appointments',
        detail: 'Client sends doctorId, slotTime & visitMode over JSON.',
        snippet: '{ "doctorId": "dr_08", "slot": "10:30" }',
      },
      {
        label: 'Validate',
        title: 'Schema & Auth Check',
        detail: 'Verifies JWT bearer token and validates slot format.',
        snippet: 'verify_jwt(token) && validate_slot(body)',
      },
      {
        label: 'Query',
        title: 'Transactional SQL Write',
        detail: 'Prevents double booking and inserts confirmed record.',
        snippet: 'INSERT INTO bookings ... ON CONFLICT DO NOTHING',
      },
      {
        label: 'Response',
        title: '201 Created Payload',
        detail: 'Returns booking reference so UI updates instantly.',
        snippet: '{ "status": "booked", "ref": "MS-2041" }',
      },
    ],
  },
  'PostgreSQL · SQLAlchemy · Alembic': {
    description:
      'Normalized relational database modeling, ORM relationships, and version-controlled Alembic migrations built for real production data.',
    deliverable: 'Relational Schema & Migrations',
    tools: 'PostgreSQL · SQLAlchemy · Alembic · SQLite',
    highlights: [
      'Foreign keys, indexes & constraints keeping data consistent',
      'Versioned migrations so schema changes roll forward safely',
      'Supports multi-vendor catalogs, orders, bookings & profiles',
    ],
    proof: {
      title: 'KALAKRITI Database Layer',
      label: 'kalakriti-marketplace.vercel.app',
      url: 'https://kalakriti-marketplace.vercel.app/',
    },
    previewKind: 'backend',
    previewTitle: 'Database Schema Flow',
    flowStages: [
      {
        label: 'Models',
        title: 'SQLAlchemy ORM Entities',
        detail: 'Defines Users, Artisans, Products, Orders & OrderItems.',
        snippet: 'Order -> relationship("OrderItem", cascade="all")',
      },
      {
        label: 'Migrate',
        title: 'Alembic Revisions',
        detail: 'Generates reviewable, repeatable schema upgrade scripts.',
        snippet: 'alembic upgrade head',
      },
      {
        label: 'Index',
        title: 'Fast Filtered Lookups',
        detail: 'Indexes category, craft region & status for snappy search.',
        snippet: 'CREATE INDEX idx_products_craft ON products(craft);',
      },
      {
        label: 'Integrity',
        title: 'ACID Order Transactions',
        detail: 'Commits payment status and stock update atomically.',
        snippet: 'with session.begin(): update_order_and_stock()',
      },
    ],
  },
  'C · C++ · Java · Python': {
    description:
      'Core programming fluency across systems languages, OOP architecture in Java, competitive C++, and rapid Python backend/ML scripting.',
    deliverable: 'Clean Core Logic & Scripts',
    tools: 'C · C++ · Java · Python',
    highlights: [
      'C++ & Java powering daily DSA, OOP & academic engineering',
      'Python driving FastAPI backends, automation & ML notebooks',
      'Focus on readable code, edge cases & predictable complexity',
    ],
    proof: {
      title: 'GitHub Code Repositories',
      label: 'github.com/krishnakumargg123456-cyber',
      url: 'https://github.com/krishnakumargg123456-cyber',
    },
    previewKind: 'code',
    previewTitle: 'Language Focus Switcher',
    codePatterns: [
      {
        label: 'C++',
        complexity: 'DSA & Speed',
        summary: 'Used for STL containers, graph traversals & low-overhead problem solving.',
        snippet: 'vector<int> dp(n + 1, 0);\nfor (int i = 1; i <= n; ++i)\n  dp[i] = max(dp[i-1], a[i-1]);',
      },
      {
        label: 'Java',
        complexity: 'OOP & Core CS',
        summary: 'Structured classes, interfaces & collections for modular engineering.',
        snippet: 'Map<String, Integer> freq = new HashMap<>();\nfor (String k : items)\n  freq.merge(k, 1, Integer::sum);',
      },
      {
        label: 'Python',
        complexity: 'APIs & ML',
        summary: 'FastAPI routes, Pandas preprocessing & Scikit-Learn experiments.',
        snippet: 'def predict_risk(row: dict) -> float:\n  return float(model.predict_proba([row])[0][1])',
      },
    ],
  },
  'AI-Powered Web & App Builds': {
    description:
      'Turning practical AI models and APIs into clean, trustworthy user-facing applications like RakshaNet AI and conversational web tools.',
    deliverable: 'Full-Stack AI Web Product',
    tools: 'FastAPI · Python · React · AI APIs',
    highlights: [
      'Pairs model outputs with clear human-readable explanations',
      'Responsive interfaces for live risk maps, prompts & results',
      'Built for real-world utility over flashy demos',
    ],
    proof: {
      title: 'RakshaNet AI Case',
      label: 'github.com/krishnakumargg123456-cyber',
      url: 'https://github.com/krishnakumargg123456-cyber',
    },
    previewKind: 'ai',
    previewTitle: 'AI Product Pipeline',
    flowStages: [
      {
        label: 'Input',
        title: 'User Prompt or Sensor Feed',
        detail: 'Collects clean structured input, location or chat message.',
        snippet: 'rainfall, slope, district_id',
      },
      {
        label: 'Infer',
        title: 'Model & Rules Layer',
        detail: 'Runs ML risk scoring or LLM response with guardrails.',
        snippet: 'score_risk() + explain_factors()',
      },
      {
        label: 'Format',
        title: 'Structured Action Output',
        detail: 'Turns raw predictions into prioritized alerts & UI cards.',
        snippet: 'priority, shelter_match, next_step',
      },
      {
        label: 'Deliver',
        title: 'Responsive Live UI',
        detail: 'Renders clear guidance across maps, lists & mobile views.',
        snippet: 'Leaflet heatmap + multilingual log',
      },
    ],
  },
  'Machine Learning (Python)': {
    description:
      'Applied Python ML foundations—from problem framing and baseline classification/regression models to evaluation and API deployment.',
    deliverable: 'Trained ML Workflow & Notebook',
    tools: 'Python · Scikit-Learn · Evaluation · FastAPI',
    highlights: [
      'Structured train/test splitting to avoid data leakage',
      'Clear metric tracking across precision, recall & baseline fit',
      'Exported models ready to serve behind FastAPI endpoints',
    ],
    proof: {
      title: 'RakshaNet AI Prediction',
      label: 'github.com/krishnakumargg123456-cyber',
      url: 'https://github.com/krishnakumargg123456-cyber',
    },
    previewKind: 'ai',
    previewTitle: 'ML Training Loop',
    flowStages: [
      {
        label: 'Clean',
        title: 'Preprocess & Handle Missing Data',
        detail: 'Standardize units, impute gaps & remove duplicate entries.',
        snippet: 'df.dropna() / SimpleImputer()',
      },
      {
        label: 'Features',
        title: 'Feature Engineering',
        detail: 'Create meaningful ratios, lags & encoded categorical columns.',
        snippet: 'ColumnTransformer + StandardScaler',
      },
      {
        label: 'Train',
        title: 'Fit & Tune Estimators',
        detail: 'Compare baseline models using cross-validation splits.',
        snippet: 'cross_val_score(clf, X_train, y_train)',
      },
      {
        label: 'Evaluate',
        title: 'Validate on Unseen Data',
        detail: 'Inspect confusion matrix and serve the chosen pipeline.',
        snippet: 'classification_report(y_test, preds)',
      },
    ],
  },
  'NumPy · Pandas · Scikit-Learn': {
    description:
      'Vectorized array math, tabular data wrangling, exploratory checks, and reusable Scikit-Learn preprocessing pipelines.',
    deliverable: 'Data Analysis & Feature Pipeline',
    tools: 'NumPy · Pandas · Scikit-Learn · Jupyter',
    highlights: [
      'Fast grouped aggregations, merges & outlier inspection',
      'Vectorized NumPy computations for clean numerical logic',
      'Repeatable Scikit-Learn Pipeline objects for reliable inference',
    ],
    proof: {
      title: 'ML & Analytics Work',
      label: 'github.com/krishnakumargg123456-cyber',
      url: 'https://github.com/krishnakumargg123456-cyber',
    },
    previewKind: 'code',
    previewTitle: 'Data Stack Snippets',
    codePatterns: [
      {
        label: 'NumPy',
        complexity: 'Vectorized Math',
        summary: 'Normalize numeric arrays without slow Python loops.',
        snippet: 'z = (arr - arr.mean()) / arr.std()',
      },
      {
        label: 'Pandas',
        complexity: 'Tabular Wrangling',
        summary: 'Group, filter & summarize real-world CSV datasets cleanly.',
        snippet: 'df.groupby("region")["risk"].mean().sort_values()',
      },
      {
        label: 'Sklearn',
        complexity: 'Pipeline',
        summary: 'Chain scaler and estimator cleanly to prevent leakage.',
        snippet: 'make_pipeline(StandardScaler(), LogisticRegression())',
      },
    ],
  },
  'Vibe Coding & Rapid Prototypes': {
    description:
      'Turning rough ideas directly into working browser prototypes—tight feedback loops, clear UX direction, and fast real-device iteration.',
    deliverable: 'Interactive Working Prototype',
    tools: 'React · TypeScript · Tailwind · Rapid Iteration',
    highlights: [
      'Moves from concept to clickable UI in hours instead of weeks',
      'Refines typography, spacing & motion directly in the real browser',
      'Follows up with clean modular code ready to deploy live',
    ],
    proof: {
      title: 'Live Projects Showcase',
      label: 'elegance-restaurant-swart.vercel.app',
      url: 'https://elegance-restaurant-swart.vercel.app/',
    },
    previewKind: 'ai',
    previewTitle: 'Rapid Build Loop',
    flowStages: [
      {
        label: 'Intent',
        title: 'Define Core Problem',
        detail: 'Clarify audience, primary screen & single main goal.',
        snippet: 'Who uses this + what action matters?',
      },
      {
        label: 'Draft',
        title: 'Build Real UI Early',
        detail: 'Create clickable layout with authentic copy & real links.',
        snippet: 'Components + responsive grid',
      },
      {
        label: 'Refine',
        title: 'Polish Contrast & Flow',
        detail: 'Fix spacing, mobile wrap, edge cases & micro-interactions.',
        snippet: 'Audit desktop + mobile + states',
      },
      {
        label: 'Ship',
        title: 'Deploy & Verify Live',
        detail: 'Type-check, build cleanly & publish working URL on Vercel.',
        snippet: 'tsc --noEmit && npm run build',
      },
    ],
  },
  'Zustand · JWT · Razorpay': {
    description:
      'Practical full-stack e-commerce wiring: lightweight Zustand client stores, secure JWT session auth, and Razorpay checkout flows.',
    deliverable: 'Auth, Cart & Payment Flow',
    tools: 'Zustand · JWT · Razorpay · REST APIs',
    highlights: [
      'Persistent cart & wishlist state with clean selector updates',
      'Protected routes & token-verified user/admin API requests',
      'Verified order creation & payment signature confirmation',
    ],
    proof: {
      title: 'KALAKRITI Checkout',
      label: 'kalakriti-marketplace.vercel.app',
      url: 'https://kalakriti-marketplace.vercel.app/',
    },
    previewKind: 'backend',
    previewTitle: 'Commerce Flow Check',
    flowStages: [
      {
        label: 'Cart',
        title: 'Zustand Store Sync',
        detail: 'Updates quantities, totals & wishlist without prop drilling.',
        snippet: 'useCartStore((s) => s.addItem(product))',
      },
      {
        label: 'Auth',
        title: 'JWT Session Guard',
        detail: 'Attaches signed bearer token to protected checkout calls.',
        snippet: 'Authorization: Bearer <signed-jwt>',
      },
      {
        label: 'Pay',
        title: 'Razorpay Order Session',
        detail: 'Opens checkout with server-generated order ID & amount.',
        snippet: 'rzp = new Razorpay({ order_id, key })',
      },
      {
        label: 'Verify',
        title: 'Signature Confirmation',
        detail: 'Backend checks HMAC signature before marking order paid.',
        snippet: 'verify_payment_signature(order_id, sig)',
      },
    ],
  },
  'DSA & LeetCode Problem Solving': {
    description:
      'Consistent algorithmic problem solving in C++ and Java—building intuition around time/space trade-offs, trees, graphs & dynamic programming.',
    deliverable: 'Optimal Algorithmic Solutions',
    tools: 'C++ · Java · LeetCode · Complexity Analysis',
    highlights: [
      'Pattern-based practice across arrays, sliding window, DP & graphs',
      'Careful edge-case thinking before jumping into implementation',
      'Direct carryover into cleaner backend & state performance',
    ],
    proof: {
      title: 'LeetCode Profile',
      label: 'leetcode.com/u/KRISHNAKUMARGUPTA',
      url: 'https://leetcode.com/u/KRISHNAKUMARGUPTA/',
    },
    previewKind: 'code',
    previewTitle: 'Core DSA Patterns',
    codePatterns: [
      {
        label: 'Window',
        complexity: 'O(n) time · O(1) space',
        summary: 'Maintain a valid subarray range without nested loops.',
        snippet: 'while (sum > k) sum -= a[left++];\nbest = max(best, right - left + 1);',
      },
      {
        label: 'Binary',
        complexity: 'O(log n) time · O(1) space',
        summary: 'Halve monotonic search spaces safely with overflow-free mid.',
        snippet: 'int mid = lo + (hi - lo) / 2;\nif (ok(mid)) hi = mid; else lo = mid + 1;',
      },
      {
        label: 'BFS',
        complexity: 'O(V + E) time',
        summary: 'Shortest unweighted paths using level-by-level queue traversal.',
        snippet: 'q.push(src); vis[src] = true;\n// expand neighbors layer by layer',
      },
    ],
  },
  'Clean Architecture & Riverpod': {
    description:
      'Layering mobile and web apps cleanly into presentation, domain, and data layers so features grow without turning into tangled code.',
    deliverable: 'Modular App Architecture',
    tools: 'Clean Architecture · Riverpod · GetIt · TypeScript',
    highlights: [
      'UI widgets stay focused on rendering & user interaction only',
      'Business rules remain independent of API or framework changes',
      'Dependency injection makes modules easy to swap and test',
    ],
    proof: {
      title: 'KAMPUS Architecture',
      label: 'github.com/krishnakumargg123456-cyber/kampus',
      url: 'https://github.com/krishnakumargg123456-cyber/kampus',
    },
    previewKind: 'app',
    previewTitle: 'Layer Dependency Flow',
    flowStages: [
      {
        label: 'UI',
        title: 'Presentation Layer',
        detail: 'Screens & Riverpod Notifiers render typed async states.',
        snippet: 'ref.watch(studyListProvider)',
      },
      {
        label: 'Domain',
        title: 'Entities & Use Cases',
        detail: 'Pure business logic decoupled from HTTP or local storage.',
        snippet: 'GetNotesUseCase.execute(subjectId)',
      },
      {
        label: 'Data',
        title: 'Repositories & DTOs',
        detail: 'Maps API JSON & local cache into clean domain objects.',
        snippet: 'NoteModel.fromJson(res).toEntity()',
      },
      {
        label: 'DI',
        title: 'GetIt Wiring',
        detail: 'Centralized service registration keeps modules testable.',
        snippet: 'sl.registerLazySingleton<NoteRepo>(...)',
      },
    ],
  },
  'SEO Aware & Fast Performance': {
    description:
      'Semantic headings, OpenGraph share cards, clean meta descriptions, optimized images, and lightweight bundles ready to rank and share.',
    deliverable: 'Fast, Search-Ready Web Build',
    tools: 'Meta / OG Tags · Semantic HTML · Asset Optimization',
    highlights: [
      'Synced title, description & OpenGraph tags for clean link previews',
      'Responsive images, lazy loading & zero unnecessary heavy scripts',
      'Clean document outline with single H1 & accessible contrast',
    ],
    proof: {
      title: 'Live Portfolio Build',
      label: 'krishna-portfolio-one-tau.vercel.app',
      url: 'https://krishna-portfolio-one-tau.vercel.app/',
    },
    previewKind: 'ship',
    previewTitle: 'SEO & Speed Audit',
    shipCompare: {
      beforeTitle: 'Unoptimized Page',
      beforePoints: [
        'Missing OG tags, generic title & oversized raw assets',
        'Weak heading order & layout shift on slow networks',
      ],
      afterTitle: 'Production Ready',
      afterPoints: [
        'Rich social card meta, clean H1–H3 & semantic landmarks',
        'Lean bundled build, crisp aspect ratios & fast load',
      ],
    },
  },
  'Git · GitHub · Vercel': {
    description:
      'Disciplined branching, clear commit history, type-checked builds, and seamless live deployments hosted reliably on Vercel.',
    deliverable: 'Automated Release Workflow',
    tools: 'Git · GitHub · Vercel · CI Build Checks',
    highlights: [
      'Clean repository structure & shareable README case studies',
      'Pre-deploy TypeScript & production build verification',
      'Instant preview links for every feature pushed to GitHub',
    ],
    proof: {
      title: 'GitHub Profile',
      label: 'github.com/krishnakumargg123456-cyber',
      url: 'https://github.com/krishnakumargg123456-cyber',
    },
    previewKind: 'ship',
    previewTitle: 'Release Workflow Check',
    shipCompare: {
      beforeTitle: 'Manual Drops',
      beforePoints: [
        'Untested edits & missing rollback history',
        'Broken links or type mismatches after upload',
      ],
      afterTitle: 'Git -> Vercel Flow',
      afterPoints: [
        'Branch commit -> tsc check -> production Vite build',
        'Verified HTTPS preview URL & one-click rollback',
      ],
    },
  },
};
