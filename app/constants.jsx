// Portfolio Application Constants
// This file contains all configuration data, animation variants, and static data

import { Home, Code, Users, Award, GitBranch, HardHat, Trophy, Plane, Sword, Star, UsersRound } from 'lucide-react';

// --- Page Navigation Constants ---
export const PAGES = {
  HOME: 'Home',
  PROJECTS: 'Projects',
  EXPERIENCE: 'Experience',
  ACHIEVEMENTS: 'Achievements',
};

// --- Animation Constants ---
export const BOUNCE_TRANSITION = {
  type: "spring",
  stiffness: 150, // Higher stiffness for a quicker snap
  damping: 8,     // Lower damping for a noticeable bounce
  mass: 0.5,
};

// Container for staggered elements
export const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1, // Stagger items by 100ms
    },
  },
};

// Item for staggered elements
export const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 100, damping: 15 }
  },
};

// --- Navigation Data ---
export const navItems = [
  { id: PAGES.HOME, name: 'Home', icon: Home, route: 0 },
  { id: PAGES.PROJECTS, name: 'Projects', icon: Code, route: 1 },
  { id: PAGES.EXPERIENCE, name: 'Experience', icon: Users, route: 2 },
  { id: PAGES.ACHIEVEMENTS, name: 'Achievements', icon: Award, route: 3 },
];

// --- Projects Data ---
export const projectsData = [
  // 🌟 PROFESSIONAL PROJECTS
    {
    id: 1,
    title: "ABA Ingress Optimization – Button vs Banner A/B Test",
    type: "Professional",
    tech: ["Java", "JavaScript", "WebLab"],
    result: "2.9M+",
    impact: "Monthly customer interactions achieved in first month post-launch",
    details: {
      problem: "Existing banner-based ingress on the Amazon Business Analytics page led to low engagement and poor feature discoverability.",
      solution: "Implemented a WebLab-driven A/B test replacing the banner with a concise button, integrated safe dial-ups, localization, and end-to-end rollout checks.",
      techDive: "Developed feature toggling using WebLab, authored technical design document, and coordinated ramp-up and metrics review for MCM launch."
    },
    image: "/yobutton.png"
  },
  {
    id: 2,
    title: "Bulk POS Invoice Download Feature – AB YO Page (PoC)",
    type: "Professional",
    tech: ["Java", "S3", "DynamoDB", "Step Functions"],
    result: "Reduced download clicks from 7 → 2",
    impact: "Enabled seamless bulk POS invoice downloads for high-volume AB customers",
    details: {
      problem: "Customers had to download POS invoices one-by-one, making reconciliation slow and inefficient.",
      solution: "Built a bulk invoice download flow integrated with S3, Step Functions, and Beejak services to parallelize document retrieval.",
      techDive: "Led creation and reviews of HLD documents with AB teams and senior SDEs to finalize PoC design."
    },
    image: "https://www.procol.ai/wp-content/uploads/2025/01/invoice-generator-feature-image-min-2.png"
  },
  {
    id: 3,
    title: "Datapath Logging via Sushi – Infrastructure-as-Code",
    type: "Professional",
    tech: ["Sushi", "Kinesis", "Lambda", "S3", "Glue", "Athena"],
    result: "↓ 4.12 GB data fetched, ↓ 11 min query time",
    impact: "Improved query speed and cost-efficiency for AB datapath logs",
    details: {
      problem: "Unorganized log storage in S3 slowed Athena queries, making debugging inefficient.",
      solution: "Redesigned logging architecture using Kinesis stream as sink and time-based directories in S3 for structured data retrieval.",
      techDive: "Deployed IaC solution for Sushi integration; led design review and implemented final architecture."
    },
    image: "https://images.unsplash.com/photo-1669865015890-4dbd855de0f7?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=3560"
  },
  {
    id: 4,
    title: "Commerce Experiment on AB YO Page – Right Rail Widget (PoC)",
    type: "Professional",
    tech: ["Java", "JavaScript", "WebLab"],
    result: "Gamma deployment successful",
    impact: "Enabled personalized product recommendations for business customers",
    details: {
      problem: "YO page lacked personalized product suggestions despite high traffic (1.4B+ annual hits).",
      solution: "Developed second right-rail widget to show dynamic recommendations based on purchase history.",
      techDive: "Created design document aligned with P13N team and implemented widget integration alongside existing setup."
    },
    image: "/ab.png"
  },
  {
    id: 5,
    title: "LPT to CDK Migration PoC – YAOrdersDataService",
    type: "Professional",
    tech: ["AWS CDK", "SAM ToolKit", "LPT"],
    result: "Migrated one package successfully",
    impact: "Enabled evaluation of CDK-based automation for future pipeline migration",
    details: {
      problem: "Existing LPT-managed pipeline was manual, region-limited, and difficult to maintain.",
      solution: "Tested CDK migration approaches using cdk-migrate and CfnInclude for safe infrastructure replication.",
      techDive: "Executed migration testing via SAM ToolKit and personal AWS account, ensuring zero data loss."
    },
    image: "https://images.squarespace-cdn.com/content/v1/60cfd646701da4034512a1c5/ca3d678a-cbfc-4c9c-bc79-9d3be9fb907e/AWS-Cloud.png?format=2500w"
  },
  {
    id: 6,
    title: "Salesforce CDSE Internal Website",
    type: "Professional",
    tech: ["React", "Python/FastAPI", "Typescript"],
    result: "3x",
    impact: "Developer productivity improvement",
    details: {
      problem: "Fragmented operational tools slowed daily database management.",
      solution: "Designed and developed a centralized internal platform integrating Alert Analysis, Health Check Tool, DBOps Copilot, and Change Tracker.",
      techDive: "Built modular architecture and real-time alert monitoring using FastAPI backend with PostgreSQL.",
    },
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Salesforce.com_logo.svg/2880px-Salesforce.com_logo.svg.png",
  },
  {
    id: 7,
    title: "Salesforce Operational Tools Suite",
    type: "Professional",
    tech: ["Python", "FastAPI", "MCP Server", "React", "Slack", "Docker", "Kubernetes"],
    result: "Critical",
    impact: "Improved observability & operational efficiency",
    details: {
      problem: "Operational analysis across multiple databases lacked central insight.",
      solution: "Enhanced Health Check Tool, Hedwig, SDBLens, and Knowledge Graph for unified data visualization.",
      techDive: "Integrated knowledge graph search layer and API endpoints for faster operational debugging.",
    },
    image: "https://erp.today/wp-content/uploads/2023/06/PXL_20230629_121303976-1-2048x1152.jpg",
  },

  // 💻 PERSONAL PROJECTS
  {
    id: 8,
    title: "HealthFirst – AI Medical Assistant",
    type: "Personal",
    tech: ["React", "Node.js","Express", "Google AI Studio", "Google Teachable Machine", "MongoDB"],
    result: "Full-stack",
    impact: "End-to-end healthcare solution",
    details: {
      problem: "Lack of integrated platform for healthcare booking, chatbot, and diagnosis tools.",
      solution: "Built assistant with appointment booking, ratings, chatbots for healthcare & hygiene, and disease detection via X-ray/ECG.",
      techDive: "Integrated ML models via TensorFlow backend and served via FastAPI routes with a responsive React frontend.",
    },
    image: "/healthfirst.png",
  },
  {
    id: 9,
    title: "HomeAgain – Pet Adoption Platform",
    type: "Personal",
    tech: ["React", "HTML", "CSS"],
    result: "Community",
    impact: "Enabled pet adoption & NGO support",
    details: {
      problem: "NGOs lacked digital tools for pet adoption and donation tracking.",
      solution: "Developed an intuitive platform connecting donors, NGOs, and pet lovers with tracking and post-sharing features.",
      techDive: "Built REST APIs for donation management and dynamic post feeds using React state management.",
    },
    image: "https://www.thinkrightme.com/wp-content/uploads/2022/03/Untitled-design-31-1110x662-1-1024x611.png",
  },
  {
    id: 10,
    title: "YogaMaster – AI Yoga Pose Detector",
    type: "Personal",
    tech: ["TensorFlow", "Keras", "React"],
    result: "Pose Accuracy 93%",
    impact: "AI-assisted health guidance",
    details: {
      problem: "Lack of affordable and personalized yoga pose correction tools.",
      solution: "Developed AI-based posture detection model to guide users in real-time.",
      techDive: "Used OpenPose with TensorFlow and deployed a React-based web app for live feedback.",
    },
    image: "https://images.unsplash.com/photo-1534096210335-a3b961613bb5?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=3540",
  },
  {
    id: 11,
    title: "Zenify – Mental Wellness Android App",
    type: "Personal",
    tech: ["Kotlin", "Firebase", "RecyclerView"],
    result: "NITJ Team Hackathon",
    impact: "Runner Ups",
    details: {
      problem: "Mental wellness apps lacked community engagement features.",
      solution: "Developed Android app offering meditation, music, and community sharing.",
      techDive: "Integrated Firebase for authentication and media streaming; used RecyclerView for interactive UI cards.",
    },
    image: "https://images.unsplash.com/photo-1604480132736-44c188fe4d20?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=3690",
  },
  {
    id: 12,
    title: "Discord Character Chatbot",
    type: "Personal",
    tech: ["Python", "Discord API", "NLP"],
    result: "Conversational",
    impact: "AI-based character mimicry",
    details: {
      problem: "No existing Discord bot simulated fictional character personalities accurately.",
      solution: "Built a Python chatbot that mimics Harry Potter’s tone and language patterns.",
      techDive: "Trained model on Kaggle dataset and deployed on Replit using Discord API integration.",
    },
    image: "https://images.unsplash.com/photo-1614680376739-414d95ff43df?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=3200",
  },
  {
    id: 13,
    title: "Audio to Text Converter",
    type: "Personal",
    tech: ["Python", "SpeechRecognition", "Hugging Face"],
    result: "Real-time",
    impact: "Improved accessibility",
    details: {
      problem: "Need for an easy speech-to-text solution deployable in browsers.",
      solution: "Built a Python-based audio transcription tool supporting real-time conversion.",
      techDive: "Used Hugging Face pipeline for STT and deployed interactive demo with live mic input.",
    },
    image: "https://plus.unsplash.com/premium_photo-1680392933691-ddb5a59a2a5f?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2500",
  },
];


// --- Skills Data ---
export const skillsData = [
  { name: "Frontend", icon: Home, color: "#BFDBFE", details: ["React", "TypeScript", "Next.js", "Tailwind CSS", "JSP"] },
  { name: "Backend", icon: Code, color: "#A7F3D0", details: ["Python/FastAPI", "Node.js/Express", "Java"] },
  { name: "Cloud & Ops", icon: Users, color: "#D1FAE5", details: ["AWS [CDK & LPT]", "Docker", "Kubernetes"] },
  { name: "Databases", icon: Award, color: "#FECACA", details: ["PostgreSQL", "MongoDB", "SDB"] },
  { name: "Tools", icon: GitBranch, color: "#E0C3F0", details: ["Git", "Figma", "VS Code"] },
];

// --- Experience Data ---
export const experienceData = [
    {
    title: "Software Development Engineer 1 / AMTS ",
    company: "Salesforce",
    years: "June 2025 - Present",
    metrics: [
      "Tech Stack - Python, Java, SDB, PostgresSQL, Docker, Kubernetes",
      "Working on critical tools like Health Check Tool, Hedwig, SDBLens and Knowledge Graph needed for operational functions."
    ],
    icon: <HardHat className="w-7 h-7 text-blue-500" />
  },
  {
    title: "Software Development Engineer Intern",
    company: "Amazon",
    years: "January 2025 - June 2025",
    metrics: [
      "Tech Stack: Java, JavaScript, Java Server Pages, Typescript, CDK, LPT, AWS (S3, Kinesis, Glue, Lambda etc.)",
      "Delivered key improvements to Amazon Business’ Your Orders page, driving customer impact through otimized ingress for order report access, increasing 2.5 million customer interactions per month.",
      "Led the design and development of bulk invoice download feature, using S3, DynamoDB, Step Function, and Beejak services.",
      "Worked on end to end delivery of Infrastructure as a Code task of Datapath Logging via Sushi, reducing the data fetched by 4.12 GB and time consumed by more than 11 minutes.",
      "Performed Commerce Experiment of adding second right rail widget on Your Orders Page and LPT to CDK Migration."
    ],
    icon: <HardHat className="w-7 h-7 text-blue-500" />
  },
  {
    title: "Software Development Engineer Intern",
    company: "Salesforce",
    years: "May 2024 - July 2024",
    metrics: [
      "Designed and developed the flagship internal website for the CDSE team, significantly improving developer productivity and streamlining daily database operations.",
      "Contributed to critical operational tools including Alert Analysis, Health Check Tool, DBOps Copilot, and Change Tracker",
    ],
    icon: <GitBranch className="w-7 h-7 text-blue-500" />
  },
];

// --- Achievements Data ---
export const achievementsData = [
  {
    type: "Hackathon",
    title: "Google Girl Hackathon",
    desc: "Ranked third among over 37,000 participants nationwide, securing a cash prize.",
    icon: <Trophy className="w-8 h-8 text-blue-500" />,
    image: "https://placehold.co/128x128/FFD700/000000?text=HACKATHON"
  },
  {
    type: "Scholarship",
    title: "Women Engineering Scholar, supported by Google",
    desc: "Selected among top 250 women engineers from over 30, 000 applicants all over the nation, received cash scholarship and attended Bootcamp in IIIT Hyderabad.",
    icon: <Award className="w-8 h-8 text-blue-500" />,
    image: "https://placehold.co/128x128/4285F4/FFFFFF?text=GOOGLE"
  },
  {
    type: "Conference",
    title: "Perspektywy Women in Tech Summit",
    desc: "Awarded with Sponsored entry ticket for the summit in Warsaw",
    icon: <Plane className="w-8 h-8 text-blue-500" />,
    image: "https://placehold.co/128x128/8B5CF6/FFFFFF?text=SUMMIT"
  },
  {
    type: "Skill Mastery",
    title: "Knight at Leetcode",
    desc: "Highest rating of 1939, reflecting proficiency in Data Structures & Algorithms",
    icon: <Sword className="w-8 h-8 text-blue-500" />,
    image: "https://placehold.co/128x128/FFA116/000000?text=LEETCODE"
  },
 {
    type: "Skill Mastery",
    title: "4 - Star Coder on Codechef",
    desc: "Highest rating of 1812",
    icon: <Star className="w-8 h-8 text-blue-500" />,
    image: "https://placehold.co/128x128/8B4513/FFFFFF?text=CODECHEF"
  },
    {
    type: "Skill Mastery",
    title: "Codechef NITJ Chapter",
    desc: "Problem Setter, then led as President. Organised 6 successful college contests and collaborated with AlgoUniversity,with 250+ registrations.",
    icon: <Users className="w-8 h-8 text-blue-500" />,
    image: "https://placehold.co/128x128/EC4899/FFFFFF?text=LEADERSHIP"
  },
{
    type: "Skill Mastery",
    title: "NITJ CSE Alumni Cell",
    desc: "Head of Organisation and Connections Team. Fostered alumni connections and coordinated impactful networking events",
    icon: <UsersRound className="w-8 h-8 text-blue-500" />,
    image: "https://placehold.co/128x128/06B6D4/FFFFFF?text=ALUMNI"
  },
];

// --- Contact Links ---
export const contactLinks = [
//   { text: 'GitHub', href: '#' },
  { text: 'LinkedIn', href: 'https://www.linkedin.com/in/bhavya-sharma2002/' },
  { text: 'Resume', href: 'https://drive.google.com/file/d/1oQ9IJia7tYLXMnfxy4emBs2bJVUTztaK/view?usp=sharing' },
];

// --- Filter Options ---
export const typeFilters = ['All', 'Professional', 'Personal'];
export const techFilters = ['All', 'Frontend', 'Backend', 'DevOps / Cloud', 'Data', 'AI/ML'];

