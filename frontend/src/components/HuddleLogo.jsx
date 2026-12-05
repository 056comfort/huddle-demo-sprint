function HuddleLogo({ size = 36, showText = true, textColor = "#0F172A" }) {
  const iconSize = Math.round(size * 0.56);

  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <span
        style={{
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.28),
          background: "#4F46E5",
          color: "#fff",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m12 2 10 5-10 5L2 7z" />
          <path d="m2 12 10 5 10-5" />
          <path d="m2 17 10 5 10-5" />
        </svg>
      </span>

      {showText && (
        <span
          style={{
            fontWeight: 700,
            fontSize: Math.round(size * 0.55),
            color: textColor,
            letterSpacing: "-0.01em",
          }}
        >
          Huddle
        </span>
      )}
    </span>
  );
}

export default HuddleLogo;