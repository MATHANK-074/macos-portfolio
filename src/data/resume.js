export const resumeConfig = {
  title: "Resume — MATHANKUMAR K",
  filename: "Mathankumar_K_Software_Development_Resume.pdf",
  path: "/documents/resume.pdf",
  version: "3.0",
  get url() {
    return `${this.path}?v=${this.version}`;
  },
};

export default resumeConfig;
