export default function IssuerBadgeIcon({ brandKey, className = "w-4 h-4" }) {
  if (brandKey === "oracle") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={className}
        aria-label="Oracle"
        role="img"
      >
        <rect
          x="2"
          y="7"
          width="20"
          height="10"
          rx="5"
          stroke="#C74634"
          strokeWidth="2.4"
          fill="#C74634"
          fillOpacity="0.16"
        />
      </svg>
    );
  }

  if (brandKey === "hcl") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={className}
        aria-label="HCLTech"
        role="img"
      >
        <rect
          x="2.5"
          y="3.5"
          width="19"
          height="17"
          rx="4"
          fill="#4F46E5"
          fillOpacity="0.22"
          stroke="#6366F1"
          strokeWidth="1.8"
        />
        <path
          d="M7.5 8v8M12.5 8v8M7.5 12h5M16.5 9.5a2.5 2.5 0 0 0-2.5 2.5v0a2.5 2.5 0 0 0 2.5 2.5"
          stroke="#A5B4FC"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return null;
}
