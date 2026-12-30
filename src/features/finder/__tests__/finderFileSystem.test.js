import test from "node:test";
import assert from "node:assert/strict";
import {
  FINDER_NODES,
  getBreadcrumbs,
  getChildren,
  getNodeById,
  getVirtualPath,
  isSafePublicAssetUrl,
  searchFinderNodes,
} from "../../../data/finderFileSystem.js";
import { sortFinderItems, formatFileSize } from "../finderUtils.js";
import { executeTerminalInput } from "../../terminal/commandExecutor.js";
import { resolveIntent } from "../../terminal/intentResolver.js";

test("Finder filesystem has valid root, top-level folders, and no circular links", () => {
  const root = getNodeById("portfolio");
  assert.equal(root.type, "folder");

  const topNames = getChildren("portfolio").map((n) => n.name);
  assert.deepEqual(topNames, [
    "Projects",
    "Documents",
    "Certificates",
    "Achievements",
    "Education",
  ]);

  for (const node of Object.values(FINDER_NODES)) {
    const crumbs = getBreadcrumbs(node.id);
    assert.ok(crumbs.length >= 1);
    assert.equal(crumbs[0].id, "portfolio");
    assert.equal(crumbs[crumbs.length - 1].id, node.id);
  }
});

test("Finder never exposes private repository URLs and blocks unsafe paths", () => {
  const cyberChildren = getChildren("proj-healthcare-cybersecurity");
  assert.ok(cyberChildren.length >= 1);
  assert.equal(
    cyberChildren.some((c) => c.type === "external-link"),
    false,
    "Private Healthcare Cybersecurity project must not expose a GitHub link"
  );

  assert.equal(isSafePublicAssetUrl("/documents/resume.pdf?v=3.0"), true);
  assert.equal(isSafePublicAssetUrl("https://github.com/MATHANK-074/CROP-CARE-CREW"), true);
  assert.equal(isSafePublicAssetUrl("../secret.env"), false);
  assert.equal(isSafePublicAssetUrl("C:\\Users\\matha\\secret.txt"), false);
  assert.equal(isSafePublicAssetUrl("E:/portfolio/src/data/projects.js"), false);
  assert.equal(isSafePublicAssetUrl("//evil.example/a.pdf"), false);
  assert.equal(isSafePublicAssetUrl("javascript:alert(1)"), false);
});

test("Certificates folder has Oracle & HCL subfolders with verified records", () => {
  const certChildren = getChildren("certificates");
  assert.deepEqual(
    certChildren.map((c) => c.name),
    ["Oracle", "HCL"]
  );

  const oracleItems = getChildren("cert-issuer-oracle");
  assert.equal(oracleItems.length, 1);
  assert.equal(oracleItems[0].type, "external-credential");
  assert.equal(oracleItems[0].downloadable, false);
  assert.equal(oracleItems[0].verified, true);
  assert.ok(oracleItems[0].credentialUrl.includes("catalog-education.oracle.com"));

  const hclItems = getChildren("cert-issuer-hcl");
  assert.equal(hclItems.length, 1);
  assert.equal(hclItems[0].type, "file");
  assert.equal(hclItems[0].mimeType, "application/pdf");
  assert.equal(hclItems[0].downloadable, true);
  assert.equal(hclItems[0].assetUrl, "/certificates/hcl/HCLTech_AI_LLM_Deep_Learning_Certificate.pdf");
  assert.equal(isSafePublicAssetUrl(hclItems[0].assetUrl), true);
});

test("Downloads and Recents virtual collections resolve only approved nodes", () => {
  const downloads = getChildren("downloads");
  assert.ok(downloads.every((d) => d.downloadable === true));
  assert.equal(
    downloads.some((d) => d.type === "external-credential"),
    false,
    "External-only credentials must not appear in Downloads"
  );
  assert.ok(downloads.some((d) => d.id === "resume-current"));
  assert.ok(downloads.some((d) => d.id === "doc-notes-md"));
  assert.ok(downloads.some((d) => d.id === "cert-hcl-ai-llm-deep-learning"));

  const recents = getChildren("recents", {
    recentIds: ["resume-current", "cert-oracle-java-se-21-developer", "non-existent-id", "projects"],
  });
  assert.deepEqual(
    recents.map((r) => r.id),
    ["resume-current", "cert-oracle-java-se-21-developer"]
  );
});

test("Sorting places folders before files and search finds portfolio and certificate items", () => {
  const sorted = sortFinderItems(getChildren("documents"), "name", "asc");
  assert.ok(sorted.length >= 3);

  const searchResults = searchFinderNodes("krishiguard");
  assert.ok(searchResults.some((r) => r.id === "proj-krishiguard"));

  const oracleSearch = searchFinderNodes("Java SE 21");
  assert.ok(oracleSearch.some((r) => r.id === "cert-oracle-java-se-21-developer"));

  const hclSearch = searchFinderNodes("AI LLM Deep Learning");
  assert.ok(hclSearch.some((r) => r.id === "cert-hcl-ai-llm-deep-learning"));

  assert.equal(getVirtualPath("resume-current"), "/Portfolio/Documents/Mathankumar_K_Software_Development_Resume.pdf");
  assert.equal(formatFileSize(80864), "79.0 KB");
});

test("P2 Terminal commands and typos resolve to Finder and target folders", () => {
  const opened = [];
  const handlers = {
    openWindow: (id) => {
      opened.push(id);
      return true;
    },
  };

  for (const input of [
    "finder",
    "open finder",
    "file explorer",
    "browse files",
    "open documents",
    "show certificates",
    "browse projects",
    "open downloads",
    "recent files",
  ]) {
    const res = executeTerminalInput({ rawInput: input, activeMenu: null, handlers });
    assert.ok(res.lines.some((l) => l.includes("Opening Finder")), `Expected Finder open for "${input}"`);
  }
  assert.equal(opened.length, 9);
  assert.ok(opened.every((id) => id === "finder"));

  // Typo tolerance
  for (const typo of ["fnder", "findr", "file explrer", "open documnts"]) {
    const intent = resolveIntent(typo);
    assert.ok(
      intent.type === "COMMAND" || intent.type === "HIGH_CONFIDENCE",
      `Expected COMMAND or HIGH_CONFIDENCE for typo "${typo}", got ${intent.type}`
    );
    assert.ok(intent.command.id.startsWith("finder"), `Expected finder command for "${typo}"`);
  }
});
