import { projects } from "./projects.js";
import { resumeConfig } from "./resume.js";
import { developerProfile } from "./developerProfile.js";
import { codingStats } from "./codingStats.js";
import { skills } from "./skills.js";
import { achievements } from "./achievements.js";
import { socialLinks } from "./socialLinks.js";
import { certificateIssuers, certificates } from "./certificates.js";
import { APP_CONFIG } from "../config/appConfig.js";

export const SIDEBAR_ITEMS = [
  { id: "recents", label: "Recents", group: "Favorites", virtual: true },
  { id: "portfolio", label: "Portfolio", group: "Favorites" },
  { id: "projects", label: "Projects", group: "Folders" },
  { id: "documents", label: "Documents", group: "Folders" },
  { id: "certificates", label: "Certificates", group: "Folders" },
  { id: "achievements", label: "Achievements", group: "Folders" },
  { id: "education", label: "Education", group: "Folders" },
  { id: "downloads", label: "Downloads", group: "Collections", virtual: true },
];

export const DEFAULT_RECENT_IDS = [
  "resume-current",
  "doc-developer-profile",
  "edu-academic-profile",
  "doc-notes-md",
];

/**
 * Validates that a URL is either a safe relative public asset path or an HTTPS URL,
 * blocking directory traversal and local filesystem paths.
 */
export function isSafePublicAssetUrl(url) {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.includes("..") || /^[a-zA-Z]:[\\/]/.test(trimmed) || trimmed.startsWith("//")) {
    return false;
  }
  if (trimmed.startsWith("/")) {
    return (
      trimmed.startsWith("/documents/") ||
      trimmed.startsWith("/certificates/") ||
      trimmed.startsWith("/images/") ||
      trimmed.startsWith("/icons/")
    );
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function buildDeveloperProfileMarkdown() {
  const skillLines = Object.entries(skills)
    .map(([category, list]) => `- **${category}**: ${list.join(", ")}`)
    .join("\n");

  return [
    `# ${developerProfile.name}`,
    `**${developerProfile.role}**`,
    `Status: ${developerProfile.status}`,
    "",
    "## Education",
    `- ${developerProfile.education.degree}`,
    `- ${developerProfile.education.college}, ${developerProfile.education.location}`,
    `- Expected Graduation: ${developerProfile.education.graduation} | CGPA: ${developerProfile.education.cgpa}`,
    "",
    "## Coding Practice",
    `- ${codingStats.platform}: ${codingStats.problemsSolved} problems solved (${codingStats.focus})`,
    "",
    "## Technical Capabilities",
    skillLines,
    "",
    "## Verified Links",
    `- GitHub: ${socialLinks.github}`,
    `- LinkedIn: ${socialLinks.linkedin}`,
    `- LeetCode: ${socialLinks.leetcode}`,
    `- Portfolio: ${socialLinks.portfolio}`,
    `- Email: ${socialLinks.email}`,
  ].join("\n");
}

function buildAcademicProfileMarkdown() {
  const edu = developerProfile.education;
  return [
    "# Academic Profile",
    "",
    `- **Student**: ${developerProfile.name}`,
    `- **Degree**: B.Tech in ${edu.degree}`,
    `- **Institution**: ${edu.college}`,
    `- **Location**: ${edu.location}`,
    `- **Expected Graduation**: ${edu.graduation}`,
    `- **CGPA**: ${edu.cgpa}`,
    "",
    "## Core Focus Areas",
    ...developerProfile.interests.map((item) => `- ${item}`),
  ].join("\n");
}

function buildProjectOverviewMarkdown(project) {
  const lines = [
    `# ${project.name}`,
    project.subtitle ? `*${project.subtitle}*` : null,
    project.tagline ? `**${project.tagline}**` : null,
    "",
    project.description,
    "",
    "## Metadata",
    `- **Category**: ${project.category}`,
    project.platform ? `- **Platform**: ${project.platform}` : null,
    project.visibility ? `- **Visibility**: ${project.visibility}` : null,
    `- **Status**: ${project.status}`,
    project.requiresAuth ? `- **Access**: ${project.authNote || "Microsoft authentication required"}` : null,
    "",
    ...(project.features?.length
      ? ["## Key Features", ...project.features.map((f) => `- ${f}`), ""]
      : []),
    ...(project.dataset
      ? [
          "## Dataset",
          `- ${project.dataset.note}`,
          `- ${project.dataset.members} members, ${project.dataset.workoutRecords.toLocaleString()} workout records, ${project.dataset.exercises} exercises, ${project.dataset.muscleGroups} muscle groups`,
          "",
        ]
      : []),
    "## Technologies",
    project.technologies.map((tech) => `- ${tech}`).join("\n"),
  ];
  return lines.filter((l) => l !== null).join("\n");
}

function buildFilesystem() {
  const nodes = {};
  const addNode = (node) => {
    if (nodes[node.id]) {
      throw new Error(`Duplicate Finder node ID: ${node.id}`);
    }
    nodes[node.id] = node;
  };

  // Root & top-level folders
  addNode({
    id: "portfolio",
    name: "Portfolio",
    type: "folder",
    parentId: null,
    kindLabel: "Folder",
    description: `${APP_CONFIG.fullName} public portfolio directory`,
    downloadable: false,
    previewable: false,
    tags: ["root", "portfolio"],
  });

  addNode({
    id: "projects",
    name: "Projects",
    type: "folder",
    parentId: "portfolio",
    kindLabel: "Folder",
    description: "Verified software and AI projects",
    downloadable: false,
    previewable: false,
    tags: ["projects", "repositories"],
    openAppId: "projects",
  });

  addNode({
    id: "documents",
    name: "Documents",
    type: "folder",
    parentId: "portfolio",
    kindLabel: "Folder",
    description: "Resume, notes, and developer profile",
    downloadable: false,
    previewable: false,
    tags: ["documents", "resume", "cv"],
  });

  addNode({
    id: "certificates",
    name: "Certificates",
    type: "folder",
    parentId: "portfolio",
    kindLabel: "Folder",
    description: "Verified digital credentials and original certificates",
    emptyMessage: "No public certificates available.",
    downloadable: false,
    previewable: false,
    tags: ["certificates", "credentials", "oracle", "hcl", "hcltech"],
  });

  addNode({
    id: "achievements",
    name: "Achievements",
    type: "folder",
    parentId: "portfolio",
    kindLabel: "Folder",
    description: "Hackathons, project awards, and coding milestones",
    downloadable: false,
    previewable: false,
    tags: ["achievements", "awards"],
    openAppId: "achievements",
  });

  addNode({
    id: "education",
    name: "Education",
    type: "folder",
    parentId: "portfolio",
    kindLabel: "Folder",
    description: "Academic background and focus areas",
    downloadable: false,
    previewable: false,
    tags: ["education", "college", "kongu"],
    openAppId: "story",
  });

  // Dynamic project folders & files (never expose private repo URLs)
  for (const project of projects) {
    const folderId = `proj-${project.id}`;
    addNode({
      id: folderId,
      name: project.name,
      type: "folder",
      parentId: "projects",
      kindLabel: "Project Folder",
      description: project.subtitle || project.description,
      downloadable: false,
      previewable: false,
      tags: [project.name, project.subtitle || "", ...project.technologies].filter(Boolean),
      openAppId: "projects",
    });

    addNode({
      id: `${folderId}-overview`,
      name: "Overview.md",
      type: "virtual-doc",
      parentId: folderId,
      mimeType: "text/markdown",
      sourceType: "virtual-data",
      kindLabel: "Markdown Document",
      description: `${project.name} — ${project.subtitle || "Project Overview"}`,
      content: buildProjectOverviewMarkdown(project),
      downloadable: false,
      previewable: true,
      tags: [project.name, "overview", ...project.technologies],
      openAppId: "projects",
    });

    if (project.visibility !== "private" && project.githubUrl && isSafePublicAssetUrl(project.githubUrl)) {
      addNode({
        id: `${folderId}-github`,
        name: "GitHub Repository.url",
        type: "external-link",
        parentId: folderId,
        mimeType: "text/uri-list",
        sourceType: "external-link",
        kindLabel: "GitHub Link",
        assetUrl: project.githubUrl,
        description: `Public source repository for ${project.name}`,
        downloadable: false,
        previewable: true,
        tags: [project.name, "github", "repository"],
      });
    }

    if (project.liveUrl && isSafePublicAssetUrl(project.liveUrl)) {
      addNode({
        id: `${folderId}-live`,
        name: "Live Demo.url",
        type: "external-link",
        parentId: folderId,
        mimeType: "text/uri-list",
        sourceType: "external-link",
        kindLabel: "Web Link",
        assetUrl: project.liveUrl,
        description: `Live deployment for ${project.name}`,
        downloadable: false,
        previewable: true,
        tags: [project.name, "live", "demo"],
      });
    }

    if (project.reportUrl && isSafePublicAssetUrl(project.reportUrl)) {
      addNode({
        id: `${folderId}-report`,
        name: "Power BI Report.url",
        type: "external-link",
        parentId: folderId,
        mimeType: "text/uri-list",
        sourceType: "external-link",
        kindLabel: "Analytics Report",
        assetUrl: project.reportUrl,
        description: project.requiresAuth
          ? "Power BI Service report (organization sign-in required)"
          : `Analytics report for ${project.name}`,
        downloadable: false,
        previewable: true,
        tags: [project.name, "power bi", "report"],
      });
    }
  }

  // Approved Documents
  addNode({
    id: "resume-current",
    name: resumeConfig.filename,
    type: "file",
    parentId: "documents",
    mimeType: "application/pdf",
    sourceType: "public-asset",
    kindLabel: "PDF Document",
    assetUrl: resumeConfig.url,
    rawPath: resumeConfig.path,
    sizeBytes: 80864,
    description: "Current software development resume",
    downloadable: true,
    previewable: true,
    tags: ["resume", "cv", "pdf", "education", "skills"],
    openAppId: "resume",
  });

  addNode({
    id: "doc-notes-md",
    name: "Notes.md",
    type: "file",
    parentId: "documents",
    mimeType: "text/markdown",
    sourceType: "public-asset",
    kindLabel: "Markdown Document",
    assetUrl: "/documents/Notes.md",
    rawPath: "/documents/Notes.md",
    sizeBytes: 1646,
    description: "Portfolio developer notes",
    downloadable: true,
    previewable: true,
    tags: ["notes", "markdown", "bio"],
    openAppId: "note",
  });

  addNode({
    id: "doc-developer-profile",
    name: "Developer Profile.md",
    type: "virtual-doc",
    parentId: "documents",
    mimeType: "text/markdown",
    sourceType: "virtual-data",
    kindLabel: "Profile Document",
    description: "Centralized summary of skills, education, and verified links",
    content: buildDeveloperProfileMarkdown(),
    downloadable: false,
    previewable: true,
    tags: ["profile", "skills", "bio", "links"],
    openAppId: "recruiter-hub",
  });

  // Dynamic Certificate Issuer Folders & Records (Oracle, NASSCOM, extensible for future issuers)
  for (const issuer of certificateIssuers) {
    const issuerFolderId = `cert-issuer-${issuer.id}`;
    addNode({
      id: issuerFolderId,
      name: issuer.folderName || issuer.name,
      type: "folder",
      parentId: "certificates",
      kindLabel: `${issuer.name} Folder`,
      brandKey: issuer.brandKey,
      description: issuer.description,
      emptyMessage: issuer.emptyMessage,
      downloadable: false,
      previewable: false,
      tags: ["certificates", issuer.name, issuer.folderName || ""].filter(Boolean),
    });
  }

  for (const cert of certificates) {
    const parentId = `cert-issuer-${cert.issuerId}`;
    if (!nodes[parentId]) continue;
    const issuer = certificateIssuers.find((i) => i.id === cert.issuerId);

    if (cert.sourceType === "external-credential") {
      if (!cert.credentialUrl || !isSafePublicAssetUrl(cert.credentialUrl)) continue;
      addNode({
        id: `cert-${cert.id}`,
        name: cert.title,
        type: "external-credential",
        parentId,
        sourceType: "external-credential",
        mimeType: "text/x-credential",
        kindLabel: cert.classification || "Digital Credential",
        issuer: cert.issuer,
        issuerId: cert.issuerId,
        brandKey: issuer?.brandKey || null,
        programName: cert.programName || null,
        classification: cert.classification || "Digital Credential",
        issueDate: cert.issueDate || null,
        issueDateLabel: cert.issueDateLabel || cert.issueDate || null,
        expirationDate: cert.expirationDate || null,
        expirationLabel: cert.expirationLabel || null,
        assetUrl: cert.credentialUrl,
        credentialUrl: cert.credentialUrl,
        badgeImageUrl: cert.badgeImageUrl || null,
        skills: cert.skills || [],
        verified: Boolean(cert.verified),
        description: cert.description,
        downloadable: false,
        previewable: cert.previewable !== false,
        tags: [
          "certificate",
          "credential",
          cert.title,
          cert.issuer,
          cert.classification || "",
          ...(cert.skills || []),
        ].filter(Boolean),
      });
    } else if (cert.sourceType === "public-asset") {
      if (!cert.assetUrl || !isSafePublicAssetUrl(cert.assetUrl)) continue;
      const lowerUrl = cert.assetUrl.toLowerCase();
      const inferredMime = lowerUrl.endsWith(".pdf")
        ? "application/pdf"
        : lowerUrl.endsWith(".png")
          ? "image/png"
          : lowerUrl.endsWith(".webp")
            ? "image/webp"
            : "image/jpeg";

      addNode({
        id: `cert-${cert.id}`,
        name: cert.title,
        type: "file",
        parentId,
        sourceType: "public-asset",
        mimeType: cert.mimeType || inferredMime,
        kindLabel: cert.classification || "Certificate",
        issuer: cert.issuer,
        issuerId: cert.issuerId,
        brandKey: issuer?.brandKey || null,
        programName: cert.programName || null,
        classification: cert.classification || "Certificate",
        issueDate: cert.issueDate || null,
        issueDateLabel: cert.issueDateLabel || cert.issueDate || null,
        expirationDate: cert.expirationDate || null,
        expirationLabel: cert.expirationLabel || null,
        assetUrl: cert.assetUrl,
        credentialUrl:
          cert.credentialUrl && isSafePublicAssetUrl(cert.credentialUrl)
            ? cert.credentialUrl
            : null,
        sizeBytes: typeof cert.sizeBytes === "number" ? cert.sizeBytes : undefined,
        skills: cert.skills || [],
        verified: Boolean(cert.verified),
        description: cert.description,
        downloadable: cert.downloadable !== false,
        previewable: cert.previewable !== false,
        tags: [
          "certificate",
          cert.title,
          cert.issuer,
          cert.programName || "",
          cert.classification || "",
          ...(cert.skills || []),
        ].filter(Boolean),
      });
    }
  }

  // Achievements
  for (const ach of achievements) {
    const contentLines = [
      `# ${ach.title}`,
      `**Category**: ${ach.category}`,
      ach.date ? `**Year**: ${ach.date}` : null,
      "",
      ach.description,
      ach.verificationUrl ? `\nVerification: ${ach.verificationUrl}` : null,
    ].filter((l) => l !== null);

    addNode({
      id: `ach-${ach.id}`,
      name: `${ach.title}.md`,
      type: "virtual-doc",
      parentId: "achievements",
      mimeType: "text/markdown",
      sourceType: "virtual-data",
      kindLabel: "Achievement Record",
      description: ach.description,
      content: contentLines.join("\n"),
      assetUrl: ach.verificationUrl || null,
      downloadable: false,
      previewable: true,
      tags: ["achievement", ach.category, ach.title],
      openAppId: "achievements",
    });
  }

  // Education
  addNode({
    id: "edu-academic-profile",
    name: "Academic Profile.md",
    type: "virtual-doc",
    parentId: "education",
    mimeType: "text/markdown",
    sourceType: "virtual-data",
    kindLabel: "Academic Document",
    description: `${developerProfile.education.college} — B.Tech ${developerProfile.education.degree}`,
    content: buildAcademicProfileMarkdown(),
    downloadable: false,
    previewable: true,
    tags: ["education", "kongu", "cgpa", "2028"],
    openAppId: "story",
  });

  return nodes;
}

export const FINDER_NODES = buildFilesystem();

export function getNodeById(id) {
  if (!id) return null;
  if (id === "recents") {
    return {
      id: "recents",
      name: "Recents",
      type: "folder",
      parentId: null,
      virtual: true,
      kindLabel: "Smart Collection",
      description: "Recently viewed portfolio items",
    };
  }
  if (id === "downloads") {
    return {
      id: "downloads",
      name: "Downloads",
      type: "folder",
      parentId: null,
      virtual: true,
      kindLabel: "Smart Collection",
      description: "Downloadable portfolio documents",
    };
  }
  return FINDER_NODES[id] || null;
}

export function getChildren(folderId, { recentIds = DEFAULT_RECENT_IDS } = {}) {
  if (folderId === "recents") {
    const validIds = recentIds.filter((id) => FINDER_NODES[id] && FINDER_NODES[id].type !== "folder");
    const idsToUse = validIds.length
      ? validIds
      : DEFAULT_RECENT_IDS.filter((id) => FINDER_NODES[id]);
    return idsToUse.map((id) => FINDER_NODES[id]);
  }
  if (folderId === "downloads") {
    return Object.values(FINDER_NODES).filter((node) => node.downloadable);
  }
  return Object.values(FINDER_NODES).filter((node) => node.parentId === folderId);
}

export function getBreadcrumbs(folderId) {
  const node = getNodeById(folderId);
  if (!node) return [getNodeById("portfolio")];
  if (node.virtual) return [node];

  const trail = [];
  const visited = new Set();
  let current = node;
  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    trail.unshift(current);
    current = current.parentId ? FINDER_NODES[current.parentId] : null;
  }
  return trail;
}

export function getVirtualPath(nodeId) {
  const trail = getBreadcrumbs(nodeId);
  return `/${trail.map((n) => n.name).join("/")}`;
}

export function searchFinderNodes(query) {
  const q = (query || "").trim().toLowerCase();
  if (!q) return [];
  return Object.values(FINDER_NODES).filter((node) => {
    if (node.id === "portfolio") return false;
    const haystack = [
      node.name,
      node.description || "",
      node.kindLabel || "",
      ...(node.tags || []),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function getNodeShareUrl(node) {
  if (!node) return null;
  if (node.assetUrl && isSafePublicAssetUrl(node.assetUrl)) {
    if (node.assetUrl.startsWith("/") && typeof window !== "undefined") {
      return `${window.location.origin}${node.assetUrl}`;
    }
    return node.assetUrl;
  }
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return socialLinks.portfolio;
}
