import { developerProfile } from "./developerProfile.js";
import { projects } from "./projects.js";
import { skills } from "./skills.js";
import { codingStats } from "./codingStats.js";
import { socialLinks } from "./socialLinks.js";
import { resumeConfig } from "./resume.js";

// Centralized portfolio data for MATHANKUMAR K
export const portfolio = {
  name: developerProfile.name,
  shortName: developerProfile.shortName,
  role: developerProfile.role,
  focus: developerProfile.focus.join(" • "),
  status: developerProfile.status,
  location: "INDIA",
  email: socialLinks.email,
  links: {
    github: socialLinks.github,
    linkedin: socialLinks.linkedin,
    leetcode: socialLinks.leetcode,
    resume: resumeConfig.url,
  },
  education: {
    degree: `B.Tech, ${developerProfile.education.degree}`,
    institution: `${developerProfile.education.college}, ${developerProfile.education.location}`,
    graduation: developerProfile.education.graduation,
    cgpa: developerProfile.education.cgpa,
  },
  coding: codingStats,
  projects,
  skills,
  achievements: [
    {
      title: "First Prize — Kalikrate'25 Business Pitch",
      description:
        "Presented Smart Agric Care Crew at KPR Institute of Engineering and Technology.",
    },
    {
      title: "First Prize — Euphoria'26 Club Hackathon",
      description:
        "Developed an AI-powered Cybersecurity in Healthcare solution.",
    },
    {
      title: "Second Prize — College-Level Hackathon",
      description: "Developed a 24/7 Regional College Chatbot.",
    },
    {
      title: `${codingStats.problemsSolved} LeetCode Problems Solved`,
      description:
        "Consistent Data Structures and Algorithms practice on LeetCode.",
    },
  ],
  dockItems: [
    { id: "about", label: "About", icon: "/navbar-icons/about.svg", window: "about" },
    { id: "projects", label: "Projects", icon: "/navbar-icons/projects.svg", window: "projects" },
    { id: "skills", label: "Skills", icon: "/navbar-icons/skills.svg", window: "skills" },
    { id: "achievements", label: "Achievements", icon: "/navbar-icons/achievements.svg", window: "achievements" },
    { id: "certificates", label: "Certificates", icon: "/navbar-icons/certificates.svg", window: "certificates" },
    { id: "github", label: "GitHub", icon: "/navbar-icons/github.svg", external: true, url: socialLinks.github },
    { id: "leetcode", label: "LeetCode", icon: "/navbar-icons/leetcode.svg", external: true, url: socialLinks.leetcode },
    { id: "resume", label: "Resume", icon: "/navbar-icons/resume.svg", window: "resume" },
    { id: "contact", label: "Contact", icon: "/navbar-icons/contact.svg", window: "contact" },
    { id: "cli", label: "Terminal", icon: "/navbar-icons/terminal.svg", window: "cli" },
  ],
};
