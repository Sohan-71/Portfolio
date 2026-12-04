/**
 * Content model for Sohan's cinematic single-page portfolio.
 * All copy and links live here; components stay presentational.
 *
 * TODOs mark the few placeholders that still need real data.
 */

export const site = {
  name: "Sohan Bhattacharya",
  shortName: "Sohan.",
  firstName: "Sohan",

  hero: {
    name: "Sohan Bhattacharya",
    greeting: "Hello, I'm",
    eyebrow: "Hi, I'm Sohan.",
    intro:
      "Computer Science undergrad focusing on DSA, core fundamentals, and practical builds—currently learning things by building them, breaking them, and repeating the process.",
    primaryCta: { label: "View my work", target: "#projects" },
    secondaryCta: { label: "Let's connect", target: "#contact" },
  },

  about: {
    title: ["Backend minded.", "AI curious."],
    description:
      "I'm a CSE student focused on backend engineering and applied AI — the parts of software that hold a product together: APIs, data models, and the logic behind them. I care less about demos that impress for a minute and more about systems that keep working.",
    concepts: [
      {
        id: "learn",
        title: "Learn",
        note: "Fundamentals first — then everything else gets easier.",
        items: ["DSA", "System Design", "Backend Engineering", "AI / ML"],
      },
      {
        id: "build",
        title: "Build",
        note: "Working software, not slides.",
        items: ["Projects", "Hackathons", "APIs"],
      },
      {
        id: "explore",
        title: "Explore",
        note: "Following hard problems into unfamiliar territory.",
        items: ["Applied AI", "Automation", "Open Source", "Better UI / UX"],
      },
    ],
  },

  projects: {
    heading: "Projects",
    subheading: "Selected builds, experiments, and hackathon work.",
    items: [
      {
        id: "cognitive-care",
        index: "01",
        name: "Cognitive Care Platform",
        tagline:
          "AI-assisted cognitive gaming and memory support for elderly dementia patients.",
        description:
          "An AI-driven platform focused on personalized cognitive care and caregiver support.",
        image: "/images/cognitive-care.jpg" as string | null,
        technologies: ["React Native", "FastAPI", "PostgreSQL", "AI"],
        problem:
          "Dementia care is mostly reactive — families get little help with daily cognitive engagement, reminders, or tracking how a loved one is really doing.",
        solution:
          "A platform combining adaptive cognitive games with caregiver tooling: daily reminders, progress insights, and offline-first design so it works on modest devices and patchy connections.",
        featuresLabel: "What I learned",
        features: [
          "Adaptive cognitive games tuned per patient",
          "Daily reminders and caregiver progress insights",
          "Offline-first design for modest devices",
        ],
        status: "In progress",
        // TODO: add real links when available (nulls render as disabled)
        github: null as string | null,
        live: null as string | null,
      },
      {
        id: "ingres-ai-chatbot",
        index: "02",
        name: "INGRES AI Chatbot",
        tagline:
          "AI-driven chatbot for INGRES (India Ground Water Resource Estimation System).",
        description:
          "A Telegram assistant for groundwater data, combining retrieval-augmented answers over FAQs with structured queries and generated charts.",
        image: "/images/ingres-ai-chatbot.jpg" as string | null,
        technologies: [
          "Python",
          "FastAPI",
          "MongoDB",
          "LangChain",
          "FAISS",
          "Gemini",
          "Telegram Bot",
        ],
        problem:
          "INGRES data is rich but hard to reach: state and district groundwater figures sit in structured tables, while the questions people actually ask arrive in plain language on chat.",
        solution:
          "A conversational assistant that answers groundwater questions in Telegram. It blends retrieval-augmented answers for FAQs with lookups against structured INGRES data, and can render the numbers as charts instead of walls of text.",
        featuresLabel: "Architecture",
        features: [
          "FastAPI backend serving the webhook endpoint and REST APIs",
          "Telegram bot supporting polling and webhook modes",
          "RAG for FAQs using FAISS embeddings",
          "MongoDB (local or Atlas) for structured groundwater data",
          "PNG chart visualization module",
          "Gemini LLM integration via LangChain",
        ],
        status: null as string | null,
        github: null as string | null,
        live: null as string | null,
      },
    ],
  },

  skills: {
    heading: "Skills",
    subheading: "Languages, frameworks, and tools I build with.",
    center: "SOHAN",
    nodes: [
      {
        id: "java",
        label: "Java",
        x: 18,
        y: 22,
        note: "First language — where programming stopped being scary.",
      },
      {
        id: "cpp",
        label: "C++",
        x: 40,
        y: 12,
        note: "For Data Structure Algorithms and Competitive Programming.",
      },
      {
        id: "python",
        label: "Python",
        x: 63,
        y: 18,
        note: "Backend experiments and AI work.",
      },
      {
        id: "js",
        label: "JavaScript",
        x: 84,
        y: 28,
        note: "The language of the web I'm learning to build for.",
      },
      {
        id: "reactnative",
        label: "React Native",
        x: 82,
        y: 76,
        note: "Taking interfaces to phones — still early days.",
      },
      {
        id: "nextjs",
        label: "Next.js",
        x: 62,
        y: 86,
        note: "This very site runs on it.",
      },
      {
        id: "node",
        label: "Node.js",
        x: 38,
        y: 88,
        note: "JavaScript outside the browser, for tools and servers.",
      },
      {
        id: "apis",
        label: "APIs",
        x: 14,
        y: 78,
        note: "The connective tissue between everything I build.",
      },
      {
        id: "git",
        label: "Git",
        x: 8,
        y: 52,
        note: "Version control — the safety net for all my breaking things.",
      },
      {
        id: "aiml",
        label: "AI / ML",
        x: 24,
        y: 38,
        note: "Curiosity about how machines learn, and what they can help with.",
      },
      {
        id: "sql",
        label: "SQL",
        x: 72,
        y: 40,
        note: "Databases: where app state goes to become permanent.",
      },
      {
        id: "fastapi",
        label: "FastAPI",
        x: 46,
        y: 46,
        note: "Python APIs that stay typed, small, and quick to ship.",
      },
      {
        id: "mongodb",
        label: "MongoDB",
        x: 56,
        y: 64,
        note: "Used for storing data.",
      },
      {
        id: "langchain",
        label: "LangChain",
        x: 32,
        y: 56,
        note: "Wiring the model, prompts, and tools into one pipeline.",
      },
      {
        id: "faiss",
        label: "FAISS",
        x: 18,
        y: 60,
        note: "Vector search that keeps FAQ answers grounded in sources.",
      },
      {
        id: "gemini",
        label: "Gemini API",
        x: 44,
        y: 30,
        note: "The model behind the chatbot's replies.",
      },
    ],
  },

  profiles: {
    heading: "Profiles",
    subheading:
      "Coding platforms, problem-solving logs, and developer accounts.",
    items: [
      {
        id: "leetcode",
        name: "LeetCode",
        handle: "@Sohan_404",
        focus: "DSA & problem solving · 100+ solved",
        href: "https://leetcode.com/u/Sohan_404/",
      },
      {
        id: "gfg",
        name: "GeeksforGeeks",
        handle: "@sohanbaaou",
        focus: "Practice logs & written solutions",
        href: "https://www.geeksforgeeks.org/profile/sohanbaaou/",
      },
      {
        id: "github",
        name: "GitHub",
        handle: "@Sohan-71",
        focus: "Projects, experiments, and source code",
        href: "https://github.com/Sohan-71",
      },
      {
        id: "linkedin",
        name: "LinkedIn",
        handle: "Sohan Bhattacharya",
        focus: "Experience, hackathons & updates",
        href: "https://www.linkedin.com/in/sohan-bhattacharya-b97748338/",
      },
    ],
  },

  /**
   * Certificates. To add one, append an object to `items`; `href: null`
   * hides the "View certificate" link until you have a URL for it.
   */
  certifications: {
    heading: "Certifications",
    subheading: "Courses and programs I've completed.",
    items: [
      {
        id: "aws-generative-ai-essentials",
        title: "AWS Generative AI Essentials",
        issuer: "Coursera / AWS",
        date: "2026",
        href: "/certificates/aws-generative-ai-essentials.pdf",
      },
      {
        id: "nptel-programming-in-java",
        title: "Programming in Java",
        issuer: "NPTEL",
        date: "2026",
        href: "/certificates/nptel-programming-in-java.pdf",
      },
      {
        id: "google-cloud-intro-gen-ai-studio",
        title: "Introduction to Generative AI Studio",
        issuer: "Google Cloud",
        date: "2026",
        href: "/certificates/google-cloud-intro-gen-ai-studio.pdf",
      },
    ],
  },

  contact: {
    heading: "Contact",
    title: "Let's build something.",
    description: "Have an idea, project, or interesting problem?",
    email: "sohanb2701@gmail.com",
    github: "https://github.com/Sohan-71",
    linkedin: "https://www.linkedin.com/in/sohan-bhattacharya-b97748338/",
  },
} as const;
