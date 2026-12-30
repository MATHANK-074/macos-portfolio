import { codingStats } from "./codingStats.js";
import { socialLinks } from "./socialLinks.js";

export const achievements = [
  {
    id: "leetcode-milestone",
    title: `${codingStats.problemsSolved} LeetCode Problems Solved`,
    category: "Coding Milestone",
    description:
      "Solved 300+ problems on LeetCode, strengthening data structures, algorithms and problem-solving skills.",
    date: null,
    verificationUrl: socialLinks.leetcode,
    certificateUrl: null,
    status: "verified",
  },
  {
    id: "crop-care-crew-first-prize",
    title: "First Prize — Crop Care Crew Project Presentation",
    category: "Project Award",
    description:
      "Won First Prize for presenting the Smart Agric Care Crew / Crop Care Crew agriculture solution at KPR Institute of Engineering and Technology.",
    date: null,
    verificationUrl: null,
    certificateUrl: null,
    status: "verified",
  },
  {
    id: "euphoria-healthcare-hackathon",
    title: "EUPHORIA'26 Hackathon — Healthcare Cybersecurity",
    category: "Hackathon Award",
    description:
      "Secured Second Prize at EUPHORIA'26, a 48-hour hackathon, for developing an AI-powered Cybersecurity in Healthcare solution.",
    date: "2026",
    verificationUrl: null,
    certificateUrl: null,
    status: "verified",
  },
  {
    id: "sih-internal-selection",
    title: "Smart India Hackathon — Institutional Internal Selection",
    category: "Hackathon Milestone",
    description:
      "Selected through the institutional internal hackathon process (11th of 1,100 teams, Hardware category) at Kongu Engineering College.",
    date: null,
    verificationUrl: null,
    certificateUrl: null,
    status: "verified",
  },
  {
    id: "github-student-developer-pack",
    title: "GitHub Student Developer Pack",
    category: "Developer Recognition",
    description:
      "Verified student developer access to GitHub educational resources and developer benefits.",
    date: null,
    verificationUrl: socialLinks.github,
    certificateUrl: null,
    status: "verified",
  },
];

export default achievements;
