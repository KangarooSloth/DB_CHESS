import { PIECE_STYLES } from "../lib/boardThemes";

const PIECE_CODES = ["wP", "wN", "wB", "wR", "wQ", "wK", "bP", "bN", "bB", "bR", "bQ", "bK"];

function renderCustomSvgPiece(code, style) {
  const isWhite = code[0] === "w";
  const type = code[1];
  const fill = isWhite ? style.wFill : style.bFill;
  const stroke = isWhite ? style.wStroke : style.bStroke;

  const shapes = {
    P: (
      <>
        <circle cx="22.5" cy="14" r="6.5" />
        <path d="M13 36h19l-3-14H16l-3 14z" />
        <rect x="10" y="36" width="25" height="4" rx="2" />
      </>
    ),
    R: (
      <>
        <path d="M11 11h4v4h5v-4h5v4h5v-4h4v7H11v-7z" />
        <path d="M14 18h17l-2 17H16l-2-17z" />
        <rect x="10" y="35" width="25" height="5" rx="2" />
      </>
    ),
    N: (
      <>
        <path d="M14 35c0-8 4-13 6-16l-5-2 3-7 7 2 5 6c2 4 2 11 1 17H14z" />
        <circle cx="20" cy="14" r="1.5" fill={stroke} />
        <rect x="10" y="35" width="25" height="5" rx="2" />
      </>
    ),
    B: (
      <>
        <circle cx="22.5" cy="9.5" r="2.8" />
        <path d="M22.5 12.5c-5 4-7 9-5 15h10c2-6 0-11-5-15z" />
        <path d="M14 28h17l-1.5 7h-14L14 28z" />
        <rect x="10" y="35" width="25" height="5" rx="2" />
      </>
    ),
    Q: (
      <>
        <circle cx="11" cy="13" r="2.2" />
        <circle cx="17" cy="10" r="2.2" />
        <circle cx="22.5" cy="9" r="2.2" />
        <circle cx="28" cy="10" r="2.2" />
        <circle cx="34" cy="13" r="2.2" />
        <path d="M11 15l4 19h15l4-19-6 7-5.5-10-5.5 10-6-7z" />
        <rect x="10" y="34" width="25" height="6" rx="2" />
      </>
    ),
    K: (
      <>
        <path d="M22.5 6v7M19 9.5h7" strokeWidth="3" />
        <path d="M14 17c4-3 13-3 17 0l-2 17H16l-2-17z" />
        <rect x="10" y="34" width="25" height="6" rx="2" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 45 45"
      style={{ width: "100%", height: "100%", display: "block", pointerEvents: "none" }}
    >
      <g fill={fill} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round">
        {shapes[type]}
      </g>
    </svg>
  );
}

// Returns undefined for the default set, which the board draws itself.
export function getCustomPieces(pieceKey) {
  const style = PIECE_STYLES[pieceKey];
  if (!style?.custom) return undefined;
  return Object.fromEntries(
    PIECE_CODES.map((code) => [code, () => renderCustomSvgPiece(code, style)])
  );
}
