import { skills } from "./skills.js";
import { projects } from "./projects.js";
import { codingStats } from "./codingStats.js";
import { socialLinks } from "./socialLinks.js";

export const developerProfile = {
  name: "MATHANKUMAR K",
  shortName: "MATHAN",
  role: "Aspiring AI Engineer & Software Developer",
  focus: [
    "Artificial Intelligence",
    "Full Stack Development",
    "Agentic AI",
    "Real-World Software Solutions",
  ],
  interests: [
    "Artificial Intelligence",
    "Full Stack Development",
    "Agentic AI",
    "Retrieval-Augmented Generation",
    "Mobile Application Development",
    "Data Analytics",
    "Real-world problem solving",
  ],
  education: {
    degree: "Artificial Intelligence and Data Science",
    college: "Kongu Engineering College",
    location: "Erode, Tamil Nadu, India",
    graduation: 2028,
    cgpa: "7.57/10",
  },
  skills,
  projects: projects.map((p) => p.name),
  coding: {
    platform: codingStats.platform,
    problemsSolved: codingStats.problemsSolved,
    focus: codingStats.focus,
  },
  links: socialLinks,
  status: "Open to Internships and Collaborations",
};

export default developerProfile;
