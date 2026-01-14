interface LogoProps {
  size?: "small" | "medium" | "large";
}

export default function Logo({ size = "medium" }: LogoProps) {
  const sizes = {
    small: { box: 32, gap: 2, dot: 3, radius: 8 },
    medium: { box: 80, gap: 5, dot: 6, radius: 20 },
    large: { box: 80, gap: 6, dot: 6, radius: 24 },
  };

  const config = sizes[size];

  return (
    <div
      style={{
        width: `${config.box}px`,
        height: `${config.box}px`,
        background: "white",
        borderRadius: `${config.radius}px`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: `${config.gap}px`,
        }}
      >
        {[...Array(9)].map((_, i) => (
          <div
            key={i}
            style={{
              width: `${config.dot}px`,
              height: `${config.dot}px`,
              background: "black",
              borderRadius: "50%",
            }}
          />
        ))}
      </div>
    </div>
  );
}
