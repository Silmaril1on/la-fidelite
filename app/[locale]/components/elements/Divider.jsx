import React from "react";

const COLORS = {
  orange: "#d99d00",
  chino: "#ccc3a6",
  gold: "#fcb913",
};

const Divider = ({ color = "gold", className = "" }) => {
  const dividerColor = COLORS[color] || color;

  return (
    <div
      className={className}
      style={{
        width: "100%",
        height: "1px",
        background: `linear-gradient(
          to right,
          transparent,
          ${dividerColor},
          transparent
        )`,
      }}
    />
  );
};

export default Divider;
