import { ImageResponse } from "next/og";

// Home-screen icon for iPhone and iPad: the Zeil sail mark, cream on night navy.
// iOS rounds the corners itself, so the background is a plain square.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#05080E",
        }}
      >
        <svg width="92" height="110" viewBox="0 0 40 48" fill="#F1EBDD">
          <path d="M17 2 L17 46 L4 46 Z" opacity="0.75" />
          <path d="M22 0 Q34 22 38 46 L22 46 Z" />
        </svg>
      </div>
    ),
    size,
  );
}
