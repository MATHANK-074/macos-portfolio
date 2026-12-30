import { developerProfile } from "./developerProfile.js";
import { codingStats } from "./codingStats.js";
import { socialLinks } from "./socialLinks.js";
import { skills } from "./skills.js";

export const recruiterProfile = {
  opportunityStatus: "Seeking Internship Opportunities",
  careerObjective:
    "Seeking a software development internship to build reliable, real-world applications.",
  summary:
    "Artificial Intelligence and Data Science undergraduate with hands-on experience building full-stack applications, retrieval-based AI systems and mobile solutions. Interested in software engineering, applied artificial intelligence and developing reliable applications that solve real-world problems.",
  preferredRoles: [
    "Software Developer Intern",
    "AI/ML Intern",
    "Backend Developer Intern",
    "Full Stack Developer Intern",
  ],
  featuredProjectIds: ["krishiguard", "aevora", "leavesphere"],
  competencyGroups: [
    {
      label: "Programming",
      items: ["Java", "Python", "C", "JavaScript", "SQL"],
    },
    {
      label: "Frontend & Mobile",
      items: ["React.js", ...skills.mobile],
    },
    {
      label: "Backend & Databases",
      items: ["Node.js", "Express.js", "MongoDB", "SQLite"],
    },
    {
      label: "Artificial Intelligence",
      items: ["Machine Learning", "RAG", "Agentic AI", "Computer Vision"],
    },
    {
      label: "Tools & Deployment",
      items: ["Git", "GitHub", "Codex", "MCP Servers", ...skills.deployment],
    },
  ],
};

export function buildCandidateSummary() {
  return [
    developerProfile.name,
    "",
    developerProfile.role,
    "",
    `Education: ${developerProfile.education.degree}`,
    `Institution: ${developerProfile.education.college}`,
    `Expected Graduation: ${developerProfile.education.graduation}`,
    `CGPA: ${developerProfile.education.cgpa}`,
    "",
    `LeetCode: ${codingStats.problemsSolved} problems solved`,
    "",
    "Interested in software development and AI internship opportunities.",
    "",
    `Portfolio: ${socialLinks.portfolio}`,
    `GitHub: ${socialLinks.github}`,
    `LinkedIn: ${socialLinks.linkedin}`,
  ].join("\n");
}

export default recruiterProfile;
