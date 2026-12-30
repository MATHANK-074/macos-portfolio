# P5.1 — Oracle Digital Credentials & HCLTech Certificate Integration Report

## 1. Oracle Credential Inventory
- **Title**: Oracle Certified Professional: Java SE 21 Developer
- **Issuer**: Oracle (`Oracle University`)
- **Classification**: Professional Certification
- **Source Type**: `external-credential` (`downloadable: false`, `previewable: true`)
- **Recipient**: MATHANKUMAR K
- **Issue Date**: 21 December 2026 (`2026-12-21`)
- **Expiration**: No Expiration (Valid until December 31, 9999)
- **Verification URL**: `https://catalog-education.oracle.com/ords/certview/sharebadge_m?id=43AD143AD106D6F0FC7F5CCBAD0A35C8CCC2F9ED5E72FF7F454D9BCF2CEC68D8`
- **Badge Image URL**: `https://brm-workforce.oracle.com/pdf/certview/images/JSE21OCP.png`
- **Verified Skills**: Java SE 21, Object-Oriented Programming, Controlling Program Flow, Handling Exceptions, Arrays and Collections, Streams and Lambda Expressions, Packaging and Deploying Java Code, Concurrent Code Execution, Java I/O API, Localization.

## 2. HCLTech Certificate Inventory
- **Title**: AI LLM Deep Learning — Certificate of Completion
- **Issuer**: HCLTech (HCL Technologies LTD)
- **Program**: 45 hours of training on AI LLM Deep Learning (February'26 – May'26)
- **Classification**: Course Completion
- **Source Type**: `public-asset` (`mimeType: "application/pdf"`, `downloadable: true`, `previewable: true`)
- **Issue Date**: 20 August 2026 (`2026-08-20`)
- **Public Asset Path**: `/certificates/hcl/HCLTech_AI_LLM_Deep_Learning_Certificate.pdf` (`207,285` bytes)
- **Skills**: Artificial Intelligence, Large Language Models (LLM), Deep Learning.

## 3. Files Created & Modified
### Created
- `public/certificates/hcl/HCLTech_AI_LLM_Deep_Learning_Certificate.pdf` — Original HCLTech Certificate of Completion PDF.
- `src/data/certificates.js` — Extensible centralized certificate & issuer registry (`oracle`, `hcl`).
- `src/features/finder/IssuerBadgeIcon.jsx` — Clean SVG brand marks for Oracle and HCLTech.
- `docs/portfolio-upgrade/P5_1_CERTIFICATE_INTEGRATION_REPORT.md` — This implementation report.

### Modified
- `src/data/finderFileSystem.js` — Dynamically generates `Portfolio/Certificates/Oracle` and `Portfolio/Certificates/HCL` folders and certificate nodes from `src/data/certificates.js`.
- `src/features/finder/FinderWindow.jsx` — Renders issuer/credential brand icons and opens `external-credential` verification links in a new tab on double-click / touch tap while recording Recents.
- `src/features/finder/FinderQuickLook.jsx` — Added rich `external-credential` Quick Look view and PDF Quick Look preview for HCLTech certificate.
- `src/features/finder/FinderContextMenu.jsx` — Displays `View Credential` & `Verify Credential` for Oracle (no `Download`), and `Open`, `Quick Look`, `Download`, `Copy Link`, `Get Info` for HCLTech PDF.
- `src/features/finder/FinderInfoPanel.jsx` — Displays `Issuer`, `Issued`, `Expiration`, `Skills`, and `Verify Credential` action when available.
- `src/features/finder/__tests__/finderFileSystem.test.js` — Tests `Oracle` & `HCL` folders, `Downloads` inclusion of HCL PDF and exclusion of external-only Oracle credential, Recents, and search.

## 4. Verification Summary
- `node --test src/features/finder/__tests__/finderFileSystem.test.js src/features/terminal/__tests__/terminalEngine.test.js`
- `npm run build`
- `npx eslint` on all P5.1 certificate and Finder files.
