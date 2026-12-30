import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
} from 'firebase/firestore';
import {
  Crown,
  BookOpen,
  Gamepad2,
  Lock,
  Unlock,
  Plus,
  Edit3,
  Trash2,
  RotateCcw,
  Lightbulb,
  Upload,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  Check,
  X,
  Eraser,
  Sparkles,
  Sun,
  Moon,
  Image as ImageIcon,
  Info,
  Swords,
  LayoutGrid,
  Save,
  ArrowLeft,
  Bot,
  Users,
  Flag,
  Undo2,
  Repeat2,
  Trophy,
  History,
  User,
  LogIn,
  LogOut,
  UserPlus,
} from 'lucide-react';

// ==========================================
// FIREBASE SETUP (Persists changes across refreshes)
// ==========================================
const firebaseConfig =
  typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : null;
const firebaseApp = firebaseConfig ? initializeApp(firebaseConfig) : null;
const auth = firebaseApp ? getAuth(firebaseApp) : null;
const db = firebaseApp ? getFirestore(firebaseApp) : null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

const STORAGE_KEYS = {
  scenarios: 'chess_academy_scenarios_v1',
  rules: 'chess_academy_rules_v1',
  user: 'chess_academy_user_v1',
  stats: 'chess_academy_stats_v1',
};

function loadFromStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch (err) {
    console.warn(`Could not read ${key} from localStorage:`, err);
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Could not save ${key} to localStorage:`, err);
  }
}

// ==========================================
// CHESS SVG PIECES (Staunton-style vectors)
// ==========================================
const PieceSVG = ({ type, className = 'w-full h-full' }) => {
  if (!type) return null;
  const isWhite = type === type.toUpperCase();
  const fill = isWhite ? '#FFFFFF' : '#1E293B';
  const stroke = isWhite ? '#1E293B' : '#0F172A';
  const detail = isWhite ? '#1E293B' : '#E2E8F0';
  const p = type.toLowerCase();

  return (
    <svg
      viewBox="0 0 45 45"
      className={className}
      style={{ filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.28))' }}
    >
      {p === 'p' && (
        <g fill={fill} stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" />
        </g>
      )}
      {p === 'r' && (
        <g fill={fill} stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" />
          <path d="M34 14l-3 3H14l-3-3" />
          <path d="M31 17v12.5H14V17" />
          <path d="M31 29.5l1.5 2.5h-20l1.5-2.5" />
          <path d="M11 14h23" fill="none" stroke={detail} strokeWidth="1.2" />
        </g>
      )}
      {p === 'n' && (
        <g fill={fill} stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" />
          <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" />
          <circle cx="9.5" cy="25.5" r="0.8" fill={detail} stroke="none" />
          <path
            d="M14.933 15.75a0.5 1.5 30 1 1-.866-.5 0.5 1.5 30 1 1 .866.5z"
            fill={detail}
            stroke="none"
          />
          {!isWhite && (
            <path
              d="M24.55 10.4l-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34-2.37-4.49-5.79-6.64-9.19-7.16l-.51-.1z"
              fill={detail}
              stroke="none"
              opacity="0.4"
            />
          )}
        </g>
      )}
      {p === 'b' && (
        <g fill={fill} stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z" />
          <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
          <circle cx="22.5" cy="8" r="2.5" />
          <path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" fill="none" stroke={detail} strokeWidth="1.4" />
        </g>
      )}
      {p === 'q' && (
        <g fill={fill} stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="6" cy="12" r="2" />
          <circle cx="14" cy="9" r="2" />
          <circle cx="22.5" cy="8" r="2" />
          <circle cx="31" cy="9" r="2" />
          <circle cx="39" cy="12" r="2" />
          <path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14l2 12z" />
          <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
          <path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none" stroke={detail} strokeWidth="1.3" />
        </g>
      )}
      {p === 'k' && (
        <g fill={fill} stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22.5 11.63V6M20 8h5" fill="none" />
          <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" />
          <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" />
          <path
            d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0"
            fill="none"
            stroke={detail}
            strokeWidth="1.3"
          />
        </g>
      )}
    </svg>
  );
};

// ==========================================
// CHESS ENGINE HELPERS (FEN + Legal Moves)
// ==========================================
const STANDARD_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const EMPTY_FEN = '8/8/8/8/8/8/8/8 w - - 0 1';
const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const INITIAL_CASTLING_RIGHTS = { wK: true, wQ: true, bK: true, bQ: true };

const PIECE_VALUES = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Piece-square tables (from White's perspective; flipped vertically for Black)
const PST_PAWN = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [5, 5, 10, 27, 27, 10, 5, 5],
  [0, 0, 0, 24, 24, 0, 0, 0],
  [5, -5, -10, 0, 0, -10, -5, 5],
  [5, 10, 10, -20, -20, 10, 10, 5],
  [0, 0, 0, 0, 0, 0, 0, 0],
];

const PST_KNIGHT = [
  [-50, -40, -30, -30, -30, -30, -40, -50],
  [-40, -20, 0, 0, 0, 0, -20, -40],
  [-30, 0, 10, 15, 15, 10, 0, -30],
  [-30, 5, 15, 20, 20, 15, 5, -30],
  [-30, 0, 15, 20, 20, 15, 0, -30],
  [-30, 5, 10, 15, 15, 10, 5, -30],
  [-40, -20, 0, 5, 5, 0, -20, -40],
  [-50, -40, -30, -30, -30, -30, -40, -50],
];

const PST_BISHOP = [
  [-20, -10, -10, -10, -10, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 10, 10, 5, 0, -10],
  [-10, 5, 5, 10, 10, 5, 5, -10],
  [-10, 0, 10, 10, 10, 10, 0, -10],
  [-10, 10, 10, 10, 10, 10, 10, -10],
  [-10, 5, 0, 0, 0, 0, 5, -10],
  [-20, -10, -10, -10, -10, -10, -10, -20],
];

const PST_ROOK = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [5, 10, 10, 10, 10, 10, 10, 5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [0, 0, 0, 5, 5, 0, 0, 0],
];

const PST_QUEEN = [
  [-20, -10, -10, -5, -5, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 5, 5, 5, 0, -10],
  [-5, 0, 5, 5, 5, 5, 0, -5],
  [0, 0, 5, 5, 5, 5, 0, -5],
  [-10, 5, 5, 5, 5, 5, 0, -10],
  [-10, 0, 5, 0, 0, 0, 0, -10],
  [-20, -10, -10, -5, -5, -10, -10, -20],
];

const PST_KING = [
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-20, -30, -30, -40, -40, -30, -30, -20],
  [-10, -20, -20, -20, -20, -20, -20, -10],
  [20, 20, 0, 0, 0, 0, 20, 20],
  [20, 30, 10, 0, 0, 10, 30, 20],
];

const PIECE_SQUARE_TABLES = {
  p: PST_PAWN,
  n: PST_KNIGHT,
  b: PST_BISHOP,
  r: PST_ROOK,
  q: PST_QUEEN,
  k: PST_KING,
};

// ==========================================
// OPENING BOOK (Used by AI + Visible to Everyone)
// ==========================================
const OPENING_BOOK = [
  {
    id: 'italian',
    name: 'Italian Game',
    eco: 'C50',
    side: 'White',
    style: 'Classical & Attacking',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6'],
    description:
      'One of the oldest and strongest openings. White develops quickly, controls the center, and aims the bishop straight at the weak f7 square.',
  },
  {
    id: 'ruy-lopez',
    name: 'Ruy Lopez (Spanish)',
    eco: 'C60',
    side: 'White',
    style: 'Strategic & Deep',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O'],
    description:
      'A favorite of World Champions for centuries. White puts immediate pressure on the knight defending Black’s e5 pawn.',
  },
  {
    id: 'sicilian',
    name: 'Sicilian Defense',
    eco: 'B20',
    side: 'Black',
    style: 'Sharp & Fighting',
    moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3'],
    description:
      'Black’s most popular and aggressive reply to e4. Instead of mirroring e5, Black fights for the center asymmetrically.',
  },
  {
    id: 'queens-gambit',
    name: "Queen's Gambit",
    eco: 'D06',
    side: 'White',
    style: 'Positional Gambit',
    moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Be7'],
    description:
      'White offers a flank pawn (c4) to deflect Black’s center pawn (d5) and gain full control of the middle of the board.',
  },
  {
    id: 'french',
    name: 'French Defense',
    eco: 'C00',
    side: 'Black',
    style: 'Solid & Counterattacking',
    moves: ['e4', 'e6', 'd4', 'd5', 'Nc3', 'Nf6', 'e5', 'Nfd7'],
    description:
      'A rock-solid defense where Black builds a strong pawn chain on e6–d5 and prepares to counterattack White’s center.',
  },
  {
    id: 'caro-kann',
    name: 'Caro-Kann Defense',
    eco: 'B10',
    side: 'Black',
    style: 'Solid & Safe',
    moves: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Bf5'],
    description:
      'Very reliable and beginner-friendly. Unlike the French, Black’s light-squared bishop gets to develop outside the pawn chain.',
  },
  {
    id: 'london',
    name: 'London System',
    eco: 'D02',
    side: 'White',
    style: 'Easy & Solid',
    moves: ['d4', 'd5', 'Bf4', 'Nf6', 'e3', 'c5', 'c3', 'Nc6', 'Nd2'],
    description:
      'A super dependable system where White puts the dark-squared bishop on f4 and builds an unbreakable pawn pyramid.',
  },
  {
    id: 'kings-gambit',
    name: "King's Gambit",
    eco: 'C30',
    side: 'White',
    style: 'Wild Gambit',
    moves: ['e4', 'e5', 'f4', 'exf4', 'Nf3', 'g5', 'Bc4'],
    description:
      'A classic romantic sacrifice! White sacrifices the f4 pawn immediately to blast open the f-file for an all-out attack on Black’s King.',
  },
  {
    id: 'scandinavian',
    name: 'Scandinavian Defense',
    eco: 'B01',
    side: 'Black',
    style: 'Direct & Simple',
    moves: ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qa5', 'd4', 'Nf6'],
    description:
      'Black immediately challenges White’s e4 pawn on move 1. Simple to learn and leads to active piece play.',
  },
  {
    id: 'scholars-mate',
    name: "Scholar's Mate Trap",
    eco: 'C20',
    side: 'White',
    style: 'Beginner Trap',
    moves: ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6', 'Qxf7#'],
    description:
      'A famous 4-move checkmate trap targeting f7. Learn it so you can spot it—and easily defend it with ...Nf6 or ...g6!',
  },
];

function getOpeningBookMove(board, aiColor, history = [], castlingRights = null) {
  if (!history || history.length >= 10) return null;
  const candidates = [];
  for (const line of OPENING_BOOK) {
    if (line.moves.length <= history.length) continue;
    let matches = true;
    for (let i = 0; i < history.length; i++) {
      const h = (history[i] || '').replace(/[+#]/g, '');
      const b = line.moves[i].replace(/[+#]/g, '');
      if (h !== b) {
        matches = false;
        break;
      }
    }
    if (matches) {
      candidates.push(line.moves[history.length]);
    }
  }
  if (candidates.length === 0) return null;

  const legal = getAllLegalMoves(board, aiColor, castlingRights);
  const matchingMoves = [];
  for (const san of candidates) {
    const cleanSan = san.replace(/[+#]/g, '');
    const found = legal.find((m) => {
      const n = getMoveNotation(board, m.fr, m.fc, m.tr, m.tc, false, false).replace(/[+#]/g, '');
      return n === cleanSan;
    });
    if (found) matchingMoves.push(found);
  }
  if (matchingMoves.length === 0) return null;
  return matchingMoves[Math.floor(Math.random() * matchingMoves.length)];
}

function parseFEN(fen) {
  const parts = (fen || STANDARD_FEN).split(' ');
  const boardStr = parts[0] || '';
  const turn = parts[1] === 'b' ? 'b' : 'w';
  const rows = boardStr.split('/');
  const board = Array.from({ length: 8 }, () => Array(8).fill(null));
  for (let r = 0; r < 8 && r < rows.length; r++) {
    let c = 0;
    for (const ch of rows[r]) {
      if (ch >= '1' && ch <= '8') {
        c += parseInt(ch, 10);
      } else if (c < 8) {
        board[r][c] = ch;
        c++;
      }
    }
  }
  return { board, turn };
}

function boardToFEN(board, turn = 'w') {
  const rows = [];
  for (let r = 0; r < 8; r++) {
    let row = '';
    let empty = 0;
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) {
        empty++;
      } else {
        if (empty > 0) {
          row += empty;
          empty = 0;
        }
        row += p;
      }
    }
    if (empty > 0) row += empty;
    rows.push(row);
  }
  return `${rows.join('/')} ${turn} - - 0 1`;
}

function cloneBoard(board) {
  return board.map((row) => [...row]);
}

function isWhitePiece(p) {
  return p && p === p.toUpperCase();
}

function getPieceColor(p) {
  if (!p) return null;
  return isWhitePiece(p) ? 'w' : 'b';
}

function getPseudoLegalMoves(board, r, c) {
  const piece = board[r][c];
  if (!piece) return [];
  const color = getPieceColor(piece);
  const p = piece.toLowerCase();
  const moves = [];
  const inBounds = (nr, nc) => nr >= 0 && nr < 8 && nc >= 0 && nc < 8;

  const addIfValid = (nr, nc) => {
    if (!inBounds(nr, nc)) return false;
    const target = board[nr][nc];
    if (!target) {
      moves.push({ r: nr, c: nc, capture: false });
      return true;
    }
    if (getPieceColor(target) !== color) {
      moves.push({ r: nr, c: nc, capture: true });
    }
    return false;
  };

  if (p === 'p') {
    const dir = color === 'w' ? -1 : 1;
    const startRow = color === 'w' ? 6 : 1;
    if (inBounds(r + dir, c) && !board[r + dir][c]) {
      moves.push({ r: r + dir, c, capture: false });
      if (r === startRow && inBounds(r + 2 * dir, c) && !board[r + 2 * dir][c]) {
        moves.push({ r: r + 2 * dir, c, capture: false });
      }
    }
    for (const dc of [-1, 1]) {
      const nr = r + dir;
      const nc = c + dc;
      if (inBounds(nr, nc)) {
        const target = board[nr][nc];
        if (target && getPieceColor(target) !== color) {
          moves.push({ r: nr, c: nc, capture: true });
        }
      }
    }
  } else if (p === 'n') {
    const jumps = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1],
    ];
    for (const [dr, dc] of jumps) addIfValid(r + dr, c + dc);
  } else if (p === 'b' || p === 'r' || p === 'q') {
    const dirs = [];
    if (p === 'b' || p === 'q') dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
    if (p === 'r' || p === 'q') dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
    for (const [dr, dc] of dirs) {
      let nr = r + dr;
      let nc = c + dc;
      while (addIfValid(nr, nc)) {
        nr += dr;
        nc += dc;
      }
    }
  } else if (p === 'k') {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr !== 0 || dc !== 0) addIfValid(r + dr, c + dc);
      }
    }
  }

  return moves;
}

function isKingInCheck(board, color) {
  let kr = -1;
  let kc = -1;
  const kingChar = color === 'w' ? 'K' : 'k';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] === kingChar) {
        kr = r;
        kc = c;
      }
    }
  }
  if (kr === -1) return false;
  const opp = color === 'w' ? 'b' : 'w';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (getPieceColor(board[r][c]) === opp) {
        const oppMoves = getPseudoLegalMoves(board, r, c);
        if (oppMoves.some((m) => m.r === kr && m.c === kc)) return true;
      }
    }
  }
  return false;
}

function getLegalMoves(board, r, c, castlingRights = null) {
  const piece = board[r][c];
  if (!piece) return [];
  const color = getPieceColor(piece);
  const pseudo = getPseudoLegalMoves(board, r, c);
  const legal = pseudo.filter((m) => {
    const test = cloneBoard(board);
    test[m.r][m.c] = piece;
    test[r][c] = null;
    return !isKingInCheck(test, color);
  });

  // Add castling moves for the King
  if (castlingRights && piece.toLowerCase() === 'k') {
    const homeRow = color === 'w' ? 7 : 0;
    const rookChar = color === 'w' ? 'R' : 'r';
    if (r === homeRow && c === 4 && !isKingInCheck(board, color)) {
      const canKingside = color === 'w' ? castlingRights.wK : castlingRights.bK;
      const canQueenside = color === 'w' ? castlingRights.wQ : castlingRights.bQ;

      // Kingside (O-O)
      if (
        canKingside &&
        board[homeRow][7] === rookChar &&
        !board[homeRow][5] &&
        !board[homeRow][6]
      ) {
        const through = cloneBoard(board);
        through[homeRow][5] = piece;
        through[homeRow][4] = null;
        const dest = cloneBoard(board);
        dest[homeRow][6] = piece;
        dest[homeRow][4] = null;
        if (!isKingInCheck(through, color) && !isKingInCheck(dest, color)) {
          legal.push({ r: homeRow, c: 6, capture: false, castle: 'K' });
        }
      }

      // Queenside (O-O-O)
      if (
        canQueenside &&
        board[homeRow][0] === rookChar &&
        !board[homeRow][1] &&
        !board[homeRow][2] &&
        !board[homeRow][3]
      ) {
        const through = cloneBoard(board);
        through[homeRow][3] = piece;
        through[homeRow][4] = null;
        const dest = cloneBoard(board);
        dest[homeRow][2] = piece;
        dest[homeRow][4] = null;
        if (!isKingInCheck(through, color) && !isKingInCheck(dest, color)) {
          legal.push({ r: homeRow, c: 2, capture: false, castle: 'Q' });
        }
      }
    }
  }

  return legal;
}

function getAllLegalMoves(board, color, castlingRights = null) {
  const all = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (getPieceColor(board[r][c]) === color) {
        const moves = getLegalMoves(board, r, c, castlingRights);
        for (const m of moves) {
          all.push({ fr: r, fc: c, tr: m.r, tc: m.c, capture: m.capture, castle: m.castle });
        }
      }
    }
  }
  return all;
}

function hasAnyLegalMoves(board, color, castlingRights = null) {
  return getAllLegalMoves(board, color, castlingRights).length > 0;
}

function updateCastlingRights(rights, fr, fc, tr, tc, piece) {
  const next = { ...rights };
  if (piece === 'K') {
    next.wK = false;
    next.wQ = false;
  } else if (piece === 'k') {
    next.bK = false;
    next.bQ = false;
  }
  if ((fr === 7 && fc === 0) || (tr === 7 && tc === 0)) next.wQ = false;
  if ((fr === 7 && fc === 7) || (tr === 7 && tc === 7)) next.wK = false;
  if ((fr === 0 && fc === 0) || (tr === 0 && tc === 0)) next.bQ = false;
  if ((fr === 0 && fc === 7) || (tr === 0 && tc === 7)) next.bK = false;
  return next;
}

function getMoveNotation(board, fr, fc, tr, tc, isCheck, isMate) {
  const piece = board[fr][fc];
  if (!piece) return '';
  const p = piece.toLowerCase();
  const suffix = isMate ? '#' : isCheck ? '+' : '';
  if (p === 'k' && Math.abs(tc - fc) === 2) {
    return `${tc > fc ? 'O-O' : 'O-O-O'}${suffix}`;
  }
  const captured = Boolean(board[tr][tc]);
  const dest = `${FILES[tc]}${8 - tr}`;
  if (p === 'p') {
    const promo = tr === 0 || tr === 7 ? '=Q' : '';
    return captured ? `${FILES[fc]}x${dest}${promo}${suffix}` : `${dest}${promo}${suffix}`;
  }
  const pieceLetter = p.toUpperCase();
  return `${pieceLetter}${captured ? 'x' : ''}${dest}${suffix}`;
}

function getCapturedAndMaterial(board) {
  const initialCounts = { p: 8, n: 2, b: 2, r: 2, q: 1, k: 1 };
  const whiteCounts = { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 };
  const blackCounts = { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 };
  let whiteMat = 0;
  let blackMat = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      const p = piece.toLowerCase();
      if (isWhitePiece(piece)) {
        whiteCounts[p]++;
        if (p !== 'k') whiteMat += PIECE_VALUES[p] || 0;
      } else {
        blackCounts[p]++;
        if (p !== 'k') blackMat += PIECE_VALUES[p] || 0;
      }
    }
  }

  const capturedByWhite = [];
  const capturedByBlack = [];
  for (const p of ['q', 'r', 'b', 'n', 'p']) {
    const wMissing = Math.max(0, initialCounts[p] - whiteCounts[p]);
    const bMissing = Math.max(0, initialCounts[p] - blackCounts[p]);
    for (let i = 0; i < bMissing; i++) capturedByWhite.push(p);
    for (let i = 0; i < wMissing; i++) capturedByBlack.push(p.toUpperCase());
  }

  return {
    capturedByWhite,
    capturedByBlack,
    materialDiff: Math.round((whiteMat - blackMat) / 100),
  };
}

function evaluateBoard(board, color) {
  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      const p = piece.toLowerCase();
      const val = PIECE_VALUES[p] || 0;
      const isW = isWhitePiece(piece);
      const table = PIECE_SQUARE_TABLES[p];
      const pstBonus = table ? (isW ? table[r][c] : table[7 - r][c]) : 0;
      const total = val + pstBonus;
      if (getPieceColor(piece) === color) {
        score += total;
      } else {
        score -= total;
      }
    }
  }
  return score;
}

function applyMoveOnBoard(board, m) {
  const next = cloneBoard(board);
  let piece = next[m.fr][m.fc];
  if (piece === 'P' && m.tr === 0) piece = 'Q';
  if (piece === 'p' && m.tr === 7) piece = 'q';
  next[m.tr][m.tc] = piece;
  next[m.fr][m.fc] = null;
  if (m.castle === 'K') {
    next[m.tr][5] = next[m.tr][7];
    next[m.tr][7] = null;
  } else if (m.castle === 'Q') {
    next[m.tr][3] = next[m.tr][0];
    next[m.tr][0] = null;
  }
  return { next, piece };
}

function orderMoves(board, moves) {
  return [...moves].sort((a, b) => {
    const capA = a.capture ? (PIECE_VALUES[board[a.tr][a.tc]?.toLowerCase()] || 100) : 0;
    const capB = b.capture ? (PIECE_VALUES[board[b.tr][b.tc]?.toLowerCase()] || 100) : 0;
    return capB - capA;
  });
}

function minimax(board, depth, alpha, beta, maximizingColor, turnColor, castlingRights) {
  const moves = getAllLegalMoves(board, turnColor, castlingRights);
  if (moves.length === 0) {
    if (isKingInCheck(board, turnColor)) {
      return turnColor === maximizingColor ? -40000 - depth * 100 : 40000 + depth * 100;
    }
    return 0;
  }
  if (depth === 0) {
    return evaluateBoard(board, maximizingColor);
  }

  const ordered = orderMoves(board, moves);
  const nextColor = turnColor === 'w' ? 'b' : 'w';
  const isMax = turnColor === maximizingColor;

  if (isMax) {
    let best = -Infinity;
    for (const m of ordered) {
      const { next, piece } = applyMoveOnBoard(board, m);
      const nextCast = castlingRights
        ? updateCastlingRights(castlingRights, m.fr, m.fc, m.tr, m.tc, piece)
        : null;
      const val = minimax(next, depth - 1, alpha, beta, maximizingColor, nextColor, nextCast);
      if (val > best) best = val;
      if (val > alpha) alpha = val;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const m of ordered) {
      const { next, piece } = applyMoveOnBoard(board, m);
      const nextCast = castlingRights
        ? updateCastlingRights(castlingRights, m.fr, m.fc, m.tr, m.tc, piece)
        : null;
      const val = minimax(next, depth - 1, alpha, beta, maximizingColor, nextColor, nextCast);
      if (val < best) best = val;
      if (val < beta) beta = val;
      if (beta <= alpha) break;
    }
    return best;
  }
}

// ==========================================
// MOVE FEEDBACK (Brilliant, Great, Best, Good, Tricky, ?, Miss, Blunder)
// ==========================================
const MOVE_BADGE_STYLES = {
  Brilliant: {
    symbol: '!!',
    bg: 'bg-cyan-500',
    text: 'text-white',
    pill: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border-cyan-500/40',
    desc: 'Brilliant sacrifice!',
  },
  Great: {
    symbol: '!',
    bg: 'bg-sky-500',
    text: 'text-white',
    pill: 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/40',
    desc: 'Only winning move!',
  },
  Best: {
    symbol: '★',
    bg: 'bg-emerald-500',
    text: 'text-white',
    pill: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40',
    desc: 'Top engine choice.',
  },
  Good: {
    symbol: '✓',
    bg: 'bg-green-500',
    text: 'text-white',
    pill: 'bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/40',
    desc: 'Solid move.',
  },
  Tricky: {
    symbol: '?!',
    bg: 'bg-purple-500',
    text: 'text-white',
    pill: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/40',
    desc: 'Sneaky tactical try!',
  },
  Inaccuracy: {
    symbol: '?',
    bg: 'bg-amber-500',
    text: 'text-white',
    pill: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40',
    desc: 'A bit imprecise.',
  },
  Miss: {
    symbol: '✕',
    bg: 'bg-orange-500',
    text: 'text-white',
    pill: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/40',
    desc: 'Missed a big chance!',
  },
  Blunder: {
    symbol: '??',
    bg: 'bg-red-600',
    text: 'text-white',
    pill: 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/40',
    desc: 'Major mistake!',
  },
};

function scoreMoveWithReply(board, m, color, castlingRights) {
  const oppColor = color === 'w' ? 'b' : 'w';
  const next = cloneBoard(board);
  let piece = next[m.fr][m.fc];
  if (piece === 'P' && m.tr === 0) piece = 'Q';
  if (piece === 'p' && m.tr === 7) piece = 'q';
  next[m.tr][m.tc] = piece;
  next[m.fr][m.fc] = null;

  if (m.castle === 'K') {
    next[m.tr][5] = next[m.tr][7];
    next[m.tr][7] = null;
  } else if (m.castle === 'Q') {
    next[m.tr][3] = next[m.tr][0];
    next[m.tr][0] = null;
  }

  const nextCastling = updateCastlingRights(castlingRights, m.fr, m.fc, m.tr, m.tc, piece);
  const inCheck = isKingInCheck(next, oppColor);
  const oppMoves = getAllLegalMoves(next, oppColor, nextCastling);

  if (inCheck && oppMoves.length === 0) {
    return { score: 50000, inCheck: true, isMate: true, nextBoard: next, oppMoves };
  }
  if (oppMoves.length === 0) {
    return { score: 0, inCheck: false, isMate: false, nextBoard: next, oppMoves };
  }

  let bestOppScore = -Infinity;
  let canCaptureMovedPiece = false;
  const movedVal = PIECE_VALUES[piece.toLowerCase()] || 0;

  for (const om of oppMoves) {
    if (om.tr === m.tr && om.tc === m.tc && movedVal >= 300) {
      const attacker = next[om.fr][om.fc];
      const attackerVal = PIECE_VALUES[attacker?.toLowerCase()] || 0;
      if (attackerVal < movedVal || !m.capture) {
        canCaptureMovedPiece = true;
      }
    }
    const afterOpp = cloneBoard(next);
    let op = afterOpp[om.fr][om.fc];
    if (op === 'P' && om.tr === 0) op = 'Q';
    if (op === 'p' && om.tr === 7) op = 'q';
    afterOpp[om.tr][om.tc] = op;
    afterOpp[om.fr][om.fc] = null;
    const s = evaluateBoard(afterOpp, oppColor);
    if (s > bestOppScore) bestOppScore = s;
  }

  return {
    score: -bestOppScore,
    inCheck,
    isMate: false,
    canCaptureMovedPiece,
    nextBoard: next,
    oppMoves,
  };
}

function evaluateMoveQuality(board, fr, fc, tr, tc, color, castlingRights) {
  const allMoves = getAllLegalMoves(board, color, castlingRights);
  if (allMoves.length === 0) return null;

  const evaluated = allMoves.map((m) => ({
    move: m,
    ...scoreMoveWithReply(board, m, color, castlingRights),
  }));

  evaluated.sort((a, b) => b.score - a.score);
  const best = evaluated[0];
  const second = evaluated[1] || best;
  const chosen = evaluated.find(
    (e) => e.move.fr === fr && e.move.fc === fc && e.move.tr === tr && e.move.tc === tc
  );

  if (!chosen) return null;

  const drop = best.score - chosen.score;
  const marginOverSecond = best.score - second.score;
  const isMateFound = chosen.isMate;

  // Brilliant: sacrifices a piece (can be captured for free/less) yet stays winning or delivers mate
  if (
    (chosen.canCaptureMovedPiece && drop <= 40 && chosen.score >= 180) ||
    (chosen.canCaptureMovedPiece && isMateFound)
  ) {
    return { label: 'Brilliant', ...MOVE_BADGE_STYLES.Brilliant };
  }

  // Great: clearly the only good move by a wide margin
  if (drop <= 15 && marginOverSecond >= 160 && allMoves.length > 2) {
    return { label: 'Great', ...MOVE_BADGE_STYLES.Great };
  }

  // Best: matches top evaluation
  if (drop <= 25 || isMateFound) {
    return { label: 'Best', ...MOVE_BADGE_STYLES.Best };
  }

  // Good: close to best
  if (drop <= 95) {
    return { label: 'Good', ...MOVE_BADGE_STYLES.Good };
  }

  // Tricky: gives check or creates tension even though not objectively best
  if (chosen.inCheck && drop <= 260) {
    return { label: 'Tricky', ...MOVE_BADGE_STYLES.Tricky };
  }

  // Miss: had a winning move (or mate) and let it slip significantly
  if (best.score >= 400 && drop >= 240) {
    return { label: 'Miss', ...MOVE_BADGE_STYLES.Miss };
  }

  // Blunder: huge drop
  if (drop >= 280) {
    return { label: 'Blunder', ...MOVE_BADGE_STYLES.Blunder };
  }

  // Inaccuracy (?)
  return { label: 'Inaccuracy', ...MOVE_BADGE_STYLES.Inaccuracy };
}

// ==========================================
// BOT PERSONALITIES (Selectable from Bot Menu)
// ==========================================
const BOT_PROFILES = [
  {
    id: 'worst',
    name: 'Worst Move Bot',
    elo: 50,
    style: 'worst',
    emoji: '🙃',
    tagline: 'The opposite of Stockfish — always picks the absolute worst move!',
    badge: 'Comedy / Chaos',
  },
  {
    id: 'random',
    name: 'Random Bot',
    elo: 100,
    style: 'random',
    emoji: '🎲',
    tagline: 'Pure chaos — picks a completely random legal move.',
    badge: 'Fun / Chaotic',
  },
  {
    id: 'horse',
    name: 'Horse Lover',
    elo: 700,
    style: 'horse',
    emoji: '🐴',
    tagline: 'Refuses to stop moving its Knights! Loves weird jumps and forks.',
    badge: 'Knight Fanatic',
  },
  {
    id: 'pawn',
    name: 'Pawn Lover',
    elo: 550,
    style: 'pawn',
    emoji: '♟️',
    tagline: 'Obsessed with pawns! If it loses all its pawns, it resigns immediately.',
    badge: 'Pawn Fanatic',
  },
  {
    id: 'pacifist',
    name: 'Pacifist Bot',
    elo: 400,
    style: 'pacifist',
    emoji: '🛡️',
    tagline: 'Refuses to capture any of your pieces unless it has no other choice!',
    badge: 'Peaceful',
  },
  {
    id: 'copycat',
    name: 'Copycat Bot',
    elo: 600,
    style: 'copycat',
    emoji: '🪞',
    tagline: 'Mirrors your exact last move on the opposite side of the board whenever legal.',
    badge: 'Mirror',
  },
  {
    id: 'chaos',
    name: 'Chaos Engine',
    elo: 800,
    style: 'chaos',
    emoji: '🌀',
    tagline: 'All it does is maximize pure chaos — checks, captures, sacrifices, and wild moves!',
    badge: 'Maximum Chaos',
  },
  {
    id: 'cheater',
    name: 'The Cheater',
    elo: 2000,
    style: 'cheater',
    emoji: '😈',
    tagline: 'Shamelessly breaks the rules! Teleports pieces anywhere — but has to actually checkmate you.',
    badge: 'Rule Breaker',
  },
  {
    id: 'beginner',
    name: 'Nora the Novice',
    elo: 450,
    style: 'balanced',
    emoji: '🌱',
    tagline: 'Still learning the ropes and hangs pieces now and then.',
    badge: 'Beginner',
  },
  {
    id: 'greedy',
    name: 'Captain Capture',
    elo: 950,
    style: 'greedy',
    emoji: '🦈',
    tagline: 'Loves grabbing material! Will almost always take a free piece.',
    badge: 'Greedy',
  },
  {
    id: 'aggressive',
    name: 'Viktor the Attacker',
    elo: 1400,
    style: 'aggressive',
    emoji: '🔥',
    tagline: 'Loves giving check and keeping the pressure on your King.',
    badge: 'Aggressive',
  },
  {
    id: 'master',
    name: 'Stockfish Classic',
    elo: 2000,
    style: 'balanced',
    emoji: '🤖',
    tagline: 'Sharp, calculating, and looks ahead at your replies.',
    badge: 'Strong',
  },
];

// Built-in browser AI scaled by Elo (100–2800) & Bot style
function chooseAiMove(
  board,
  aiColor,
  elo = 1400,
  castlingRights = null,
  style = 'balanced',
  lastMove = null,
  history = []
) {
  let moves = getAllLegalMoves(board, aiColor, castlingRights);
  if (moves.length === 0) return null;

  // Use Opening Book for standard / strong bots during the opening phase
  if (
    elo >= 1000 &&
    (style === 'balanced' || style === 'aggressive' || style === 'greedy')
  ) {
    const bookMove = getOpeningBookMove(board, aiColor, history, castlingRights);
    if (bookMove) return bookMove;
  }

  // The Cheater: breaks the rules and teleports pieces to capture high-value targets (never the King)
  if (style === 'cheater') {
    const myPieces = [];
    const oppPieces = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p) continue;
        if (getPieceColor(p) === aiColor) {
          myPieces.push({ r, c, p });
        } else if (p.toLowerCase() !== 'k') {
          oppPieces.push({ r, c, p, val: PIECE_VALUES[p.toLowerCase()] || 0 });
        }
      }
    }

    if (myPieces.length > 0 && oppPieces.length > 0) {
      // Target the highest-value non-king piece on the board
      const sortedTargets = oppPieces.sort((a, b) => b.val - a.val);
      const target = sortedTargets[0];

      // Pick a non-king piece if available to do the illegal teleport
      const movers = myPieces.filter((m) => m.p.toLowerCase() !== 'k');
      const mover = (movers.length > 0 ? movers : myPieces)[
        Math.floor(Math.random() * (movers.length > 0 ? movers.length : myPieces.length))
      ];

      return {
        fr: mover.r,
        fc: mover.c,
        tr: target.r,
        tc: target.c,
        capture: true,
        illegal: true,
      };
    }
  }

  // Copycat Bot: mirror the player's last move vertically whenever legal
  if (style === 'copycat' && lastMove?.from && lastMove?.to) {
    const mirFr = 7 - lastMove.from.r;
    const mirFc = lastMove.from.c;
    const mirTr = 7 - lastMove.to.r;
    const mirTc = lastMove.to.c;
    const mirrorMove = moves.find(
      (m) => m.fr === mirFr && m.fc === mirFc && m.tr === mirTr && m.tc === mirTc
    );
    if (mirrorMove) return mirrorMove;
  }

  // Pacifist Bot: avoid captures unless every legal move is a capture
  if (style === 'pacifist') {
    const peacefulMoves = moves.filter((m) => !m.capture);
    if (peacefulMoves.length > 0) {
      moves = peacefulMoves;
    }
  }

  // Chaos Engine: maximize checks, captures, sacrifices, promotions, and wild unpredictability
  if (style === 'chaos') {
    const oppColor = aiColor === 'w' ? 'b' : 'w';
    const chaosScored = moves.map((m) => {
      const next = cloneBoard(board);
      const movingPiece = board[m.fr][m.fc];
      let piece = movingPiece;
      let chaos = Math.random() * 650;

      if (piece === 'P' && m.tr === 0) {
        piece = 'Q';
        chaos += 500;
      }
      if (piece === 'p' && m.tr === 7) {
        piece = 'q';
        chaos += 500;
      }
      next[m.tr][m.tc] = piece;
      next[m.fr][m.fc] = null;

      if (isKingInCheck(next, oppColor)) {
        chaos += hasAnyLegalMoves(next, oppColor) ? 350 : 10000;
      }
      if (m.capture) {
        const target = board[m.tr][m.tc];
        chaos += 260 + (PIECE_VALUES[target?.toLowerCase()] || 100) * 0.35;
      }
      if (movingPiece?.toLowerCase() === 'q' || movingPiece?.toLowerCase() === 'n') {
        chaos += 140;
      }
      if (movingPiece?.toLowerCase() === 'k' && !m.castle) {
        chaos += 180;
      }
      return { move: m, score: chaos };
    });

    chaosScored.sort((a, b) => b.score - a.score);
    return chaosScored[0].move;
  }

  // Worst Move Bot: deliberately picks the worst possible legal move
  if (style === 'worst') {
    const oppColor = aiColor === 'w' ? 'b' : 'w';
    const worstScored = moves.map((m) => {
      const next = cloneBoard(board);
      let piece = next[m.fr][m.fc];
      if (piece === 'P' && m.tr === 0) piece = 'Q';
      if (piece === 'p' && m.tr === 7) piece = 'q';
      next[m.tr][m.tc] = piece;
      next[m.fr][m.fc] = null;

      // Avoid delivering checkmate if possible
      if (isKingInCheck(next, oppColor) && !hasAnyLegalMoves(next, oppColor)) {
        return { move: m, score: 100000 };
      }

      let score = evaluateBoard(next, aiColor);

      // Look ahead at the opponent's best reply so we can hang pieces / walk into mate
      const oppMoves = getAllLegalMoves(next, oppColor);
      let bestOppScore = -Infinity;
      for (const om of oppMoves) {
        const afterOpp = cloneBoard(next);
        let op = afterOpp[om.fr][om.fc];
        if (op === 'P' && om.tr === 0) op = 'Q';
        if (op === 'p' && om.tr === 7) op = 'q';
        afterOpp[om.tr][om.tc] = op;
        afterOpp[om.fr][om.fc] = null;
        if (isKingInCheck(afterOpp, aiColor) && !hasAnyLegalMoves(afterOpp, aiColor)) {
          bestOppScore = 50000;
          break;
        }
        const s = evaluateBoard(afterOpp, oppColor);
        if (s > bestOppScore) bestOppScore = s;
      }
      if (bestOppScore !== -Infinity) {
        score = -bestOppScore;
      }

      return { move: m, score };
    });

    worstScored.sort((a, b) => a.score - b.score);
    return worstScored[0].move;
  }

  // 100 Elo "Random Mover": picks a completely random legal move
  if (elo <= 100 || style === 'random') {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  // Very beginner-friendly play (200–600 Elo): high chance of a random legal move
  if (elo <= 600) {
    const randomChance = Math.max(0.25, Math.min(0.95, 1 - (elo - 200) / 550));
    if (Math.random() < randomChance) {
      return moves[Math.floor(Math.random() * moves.length)];
    }
  }

  const oppColor = aiColor === 'w' ? 'b' : 'w';
  const normalizedElo = Math.max(0, Math.min(1, (elo - 200) / 2600));

  const scored = moves.map((m) => {
    const next = cloneBoard(board);
    let piece = next[m.fr][m.fc];
    if (piece === 'P' && m.tr === 0) piece = 'Q';
    if (piece === 'p' && m.tr === 7) piece = 'q';
    next[m.tr][m.tc] = piece;
    next[m.fr][m.fc] = null;

    // Immediate checkmate bonus
    if (isKingInCheck(next, oppColor) && !hasAnyLegalMoves(next, oppColor)) {
      return { move: m, score: 100000 };
    }

    let score = evaluateBoard(next, aiColor);

    // Reward giving check slightly (extra high for aggressive bots)
    if (isKingInCheck(next, oppColor)) {
      score += style === 'aggressive' ? 140 : 35;
    }

    // Greedy bot loves capturing material even if risky
    if (style === 'greedy' && m.capture) {
      const target = board[m.tr][m.tc];
      score += (PIECE_VALUES[target?.toLowerCase()] || 100) * 0.45;
    }

    // Horse Lover strongly prefers moving its Knights whenever possible
    if (style === 'horse' && board[m.fr][m.fc]?.toLowerCase() === 'n') {
      score += 450;
    }

    // Pawn Lover strongly prefers pushing and capturing with its pawns
    if (style === 'pawn' && board[m.fr][m.fc]?.toLowerCase() === 'p') {
      score += 500;
    }

    // 1-ply opponent reply lookahead for higher Elo
    if (elo >= 1100) {
      const oppMoves = getAllLegalMoves(next, oppColor);
      let bestOppScore = -Infinity;
      for (const om of oppMoves) {
        const afterOpp = cloneBoard(next);
        let op = afterOpp[om.fr][om.fc];
        if (op === 'P' && om.tr === 0) op = 'Q';
        if (op === 'p' && om.tr === 7) op = 'q';
        afterOpp[om.tr][om.tc] = op;
        afterOpp[om.fr][om.fc] = null;
        const s = evaluateBoard(afterOpp, oppColor);
        if (s > bestOppScore) bestOppScore = s;
      }
      if (bestOppScore !== -Infinity) {
        score = -bestOppScore * 0.85 + score * 0.15;
      }
    }

    // Add randomness inversely proportional to Elo
    const noiseRange = Math.max(10, (1 - normalizedElo) * 900);
    const noise = (Math.random() - 0.5) * noiseRange;
    return { move: m, score: score + noise };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].move;
}

// ==========================================
// STARTER CONTENT
// ==========================================
const STARTER_SCENARIOS = [
  {
    id: 'local-s-0',
    title: "Knight's Fork Lesson",
    description:
      'White to move! Use your Knight to attack BOTH the Black King and the Black Rook at the same time.',
    fen: '4k3/8/8/8/8/4N3/8/4K2r w - - 0 1',
    turn: 'w',
    hint: 'Look for a square where the Knight gives check to the King on e8 and also reaches the Rook—move the Knight to c7 or f6!',
    order: 1,
  },
  {
    id: 'local-s-1',
    title: 'Back Rank Mate',
    description:
      'Black’s King is trapped behind its own pawns. Deliver checkmate in one move with your Rook!',
    fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',
    turn: 'w',
    hint: 'Slide your White Rook straight up the a-file to the 8th rank (a8).',
    order: 2,
  },
  {
    id: 'local-s-2',
    title: 'How the Pawn Captures',
    description:
      'Pawns march straight forward, but they capture diagonally! Try capturing the Black pawn with your White pawn.',
    fen: '4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1',
    turn: 'w',
    hint: 'Click your pawn on e4 and capture the Black pawn diagonally on d5.',
    order: 3,
  },
];

const STARTER_RULES = [
  {
    id: 'local-r-0',
    title: 'How the King Moves',
    pieceKey: 'K',
    showBoard: true,
    content:
      'The **King** is the most important piece on the board. It can move **one square in any direction**—horizontally, vertically, or diagonally.\n\nIf the King is attacked, it is in **Check**. You must immediately get out of check by moving the King, blocking the attack, or capturing the attacking piece.',
    images: [],
    order: 1,
  },
  {
    id: 'local-r-1',
    title: 'How the Queen Moves',
    pieceKey: 'Q',
    showBoard: true,
    content:
      'The **Queen** is the most powerful piece in chess. She combines the powers of a Rook and a Bishop, moving **any number of squares** in a straight line—horizontally, vertically, or diagonally.',
    images: [],
    order: 2,
  },
  {
    id: 'local-r-2',
    title: 'How the Rook Moves',
    pieceKey: 'R',
    showBoard: true,
    content:
      'The **Rook** moves in straight lines **horizontally or vertically** across as many open squares as you like. Rooks are especially powerful on open files and ranks!',
    images: [],
    order: 3,
  },
  {
    id: 'local-r-3',
    title: 'How the Bishop Moves',
    pieceKey: 'B',
    showBoard: true,
    content:
      'The **Bishop** moves **diagonally** any number of squares. Notice that a Bishop always stays on the same color square it started on for the entire game!',
    images: [],
    order: 4,
  },
  {
    id: 'local-r-4',
    title: 'How the Knight Moves',
    pieceKey: 'N',
    showBoard: true,
    content:
      'The **Knight** moves in an **L-shape**: two squares in one direction and then one square perpendicular to that direction.\n\nIt is the **only piece that can jump** over other pieces!',
    images: [],
    order: 5,
  },
  {
    id: 'local-r-5',
    title: 'How the Pawn Moves',
    pieceKey: 'P',
    showBoard: true,
    content:
      'Pawns move **straight forward one square** at a time (or **two squares** on their very first move). Unlike all other pieces, pawns **capture diagonally** one square forward.\n\nWhen a pawn reaches the opposite end of the board, it **promotes** into a Queen, Rook, Bishop, or Knight!',
    images: [],
    order: 6,
  },
  {
    id: 'local-r-6',
    title: 'Special Moves: Castling & En Passant',
    pieceKey: null,
    showBoard: false,
    content:
      '**Castling**: Once per game, if your King and Rook have not moved and the squares between them are empty and safe from check, your King can move two squares toward the Rook, and the Rook jumps right next to it.\n\n**En Passant**: If an enemy pawn moves two squares forward from its start and lands directly beside your pawn, you may capture it diagonally as if it had only moved one square (only on the very next turn!).',
    images: [],
    order: 7,
  },
  {
    id: 'local-r-7',
    title: 'Check & Checkmate',
    pieceKey: null,
    showBoard: false,
    content:
      '**Check**: A King is directly threatened by an enemy piece.\n\n**Checkmate**: The King is in check and has NO legal way to escape (cannot move away, cannot block, cannot capture the attacker). The game ends immediately!\n\n**Stalemate**: A player has no legal moves, but their King is NOT in check. The game ends in a draw.',
    images: [],
    order: 8,
  },
];

// ==========================================
// IMAGE COMPRESSION HELPER
// ==========================================
function compressImageToBase64(file, maxWidth = 900, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width;
        let h = img.height;
        if (w > maxWidth) {
          h = Math.round((h * maxWidth) / w);
          w = maxWidth;
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ==========================================
// SIMPLE MARKDOWN RENDERER
// ==========================================
function FormattedText({ text, darkMode }) {
  if (!text) return null;
  const paragraphs = text.split('\n\n');
  return (
    <div className="space-y-3 leading-relaxed">
      {paragraphs.map((para, i) => {
        const parts = para.split(/(\*\*.*?\*\*)/g);
        return (
          <p key={i} className={darkMode ? 'text-slate-200' : 'text-stone-700'}>
            {parts.map((part, j) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return (
                  <strong
                    key={j}
                    className={
                      darkMode ? 'text-amber-300 font-semibold' : 'text-amber-900 font-semibold'
                    }
                  >
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              return part;
            })}
          </p>
        );
      })}
    </div>
  );
}

// ==========================================
// INTERACTIVE CHESSBOARD WITH SLIDE ANIMATION
// ==========================================
function ChessBoard({
  board,
  onSquareClick,
  selectedSquare,
  legalMoves = [],
  lastMove = null,
  checkSquare = null,
  premove = null,
  moveFeedback = null,
  interactive = true,
  onMovePiece,
  turn = null,
  flipped = false,
  sizeClass = 'w-full max-w-[520px]',
  showCoords = true,
}) {
  const dragFromRef = useRef(null);
  const rightDragFromRef = useRef(null);
  const [animStyle, setAnimStyle] = useState(null);
  const [arrows, setArrows] = useState([]);

  useEffect(() => {
    if (!lastMove) {
      setAnimStyle(null);
      return;
    }
    const dir = flipped ? -1 : 1;
    const dx = (lastMove.from.c - lastMove.to.c) * 100 * dir;
    const dy = (lastMove.from.r - lastMove.to.r) * 100 * dir;
    setAnimStyle({
      transform: `translate(${dx}%, ${dy}%)`,
      transition: 'none',
    });
    let innerRaf = null;
    const outerRaf = requestAnimationFrame(() => {
      innerRaf = requestAnimationFrame(() => {
        setAnimStyle({
          transform: 'translate(0%, 0%)',
          transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
        });
      });
    });
    return () => {
      cancelAnimationFrame(outerRaf);
      if (innerRaf) cancelAnimationFrame(innerRaf);
    };
  }, [lastMove]);

  const handleDragStart = (r, c, e) => {
    const piece = board[r][c];
    if (!interactive || !piece) {
      e.preventDefault();
      return;
    }
    if (turn && getPieceColor(piece) !== turn) {
      e.preventDefault();
      return;
    }
    dragFromRef.current = { r, c };
    if (onSquareClick) onSquareClick(r, c, true);
  };

  const handleDrop = (r, c, e) => {
    e.preventDefault();
    if (!interactive || !dragFromRef.current) return;
    const from = dragFromRef.current;
    dragFromRef.current = null;
    if (from.r === r && from.c === c) return;
    const fromPiece = board[from.r][from.c];
    if (!fromPiece || (turn && getPieceColor(fromPiece) !== turn)) return;
    if (onMovePiece) onMovePiece(from.r, from.c, r, c);
  };

  const handleMouseDown = (r, c, e) => {
    if (e.button === 2) {
      rightDragFromRef.current = { r, c };
    }
  };

  const handleMouseUp = (r, c, e) => {
    if (e.button !== 2) return;
    const start = rightDragFromRef.current;
    rightDragFromRef.current = null;
    if (!start) return;

    if (start.r === r && start.c === c) {
      // Normal right-click clears all arrows and cancels any premove
      setArrows([]);
      if (onSquareClick) onSquareClick(r, c, false, true);
      return;
    }

    // Right-click drag toggles an arrow between start and target square
    setArrows((prev) => {
      const idx = prev.findIndex(
        (a) => a.fr === start.r && a.fc === start.c && a.tr === r && a.tc === c
      );
      if (idx !== -1) {
        return prev.filter((_, i) => i !== idx);
      }
      return [...prev, { fr: start.r, fc: start.c, tr: r, tc: c }];
    });
  };

  const rows = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const cols = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className={`${sizeClass} relative aspect-square rounded-xl overflow-hidden shadow-2xl border-4 border-[#5c4028] select-none grid grid-cols-8 grid-rows-8`}
    >
      {rows.map((r, vr) =>
        cols.map((c, vc) => {
          const piece = board[r][c];
          const isLight = (r + c) % 2 === 0;
          const isSelected = selectedSquare && selectedSquare.r === r && selectedSquare.c === c;
          const moveHint = legalMoves.find((m) => m.r === r && m.c === c);
          const isLastFrom = lastMove && lastMove.from.r === r && lastMove.from.c === c;
          const isLastTo = lastMove && lastMove.to.r === r && lastMove.to.c === c;
          const isPremoveFrom = premove && premove.fr === r && premove.fc === c;
          const isPremoveTo = premove && premove.tr === r && premove.tc === c;
          const isCheck = checkSquare && checkSquare.r === r && checkSquare.c === c;

          let bg = isLight ? '#f0d9b5' : '#b58863';
          if (isLastFrom || isLastTo) {
            bg = isLight ? '#cdd26a' : '#aaa23a';
          }
          if (isPremoveFrom || isPremoveTo) {
            bg = isLight ? '#f4a2a2' : '#d96b6b';
          }
          if (isSelected) {
            bg = isLight ? '#f6e58d' : '#e1b12c';
          }
          if (isCheck) {
            bg = '#ef4444';
          }

          return (
            <div
              key={`${r}-${c}`}
              onClick={() => interactive && onSquareClick && onSquareClick(r, c)}
              onMouseDown={(e) => handleMouseDown(r, c, e)}
              onMouseUp={(e) => handleMouseUp(r, c, e)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(r, c, e)}
              style={{ backgroundColor: bg }}
              className="relative flex items-center justify-center cursor-pointer transition-colors duration-100"
            >
              {showCoords && vc === 0 && (
                <span
                  className={`absolute top-0.5 left-1 text-[10px] font-bold pointer-events-none ${
                    isLight ? 'text-[#b58863]' : 'text-[#f0d9b5]'
                  }`}
                >
                  {8 - r}
                </span>
              )}
              {showCoords && vr === 7 && (
                <span
                  className={`absolute bottom-0.5 right-1 text-[10px] font-bold pointer-events-none ${
                    isLight ? 'text-[#b58863]' : 'text-[#f0d9b5]'
                  }`}
                >
                  {FILES[c]}
                </span>
              )}

              {moveHint && !moveHint.capture && (
                <div className="w-[28%] h-[28%] rounded-full bg-black/25 pointer-events-none z-10" />
              )}
              {moveHint && moveHint.capture && (
                <div className="absolute inset-[6%] rounded-full border-[5px] border-black/25 pointer-events-none z-10" />
              )}

              {piece && (
                <div
                  draggable={interactive && (!turn || getPieceColor(piece) === turn)}
                  onDragStart={(e) => handleDragStart(r, c, e)}
                  style={isLastTo && animStyle ? animStyle : undefined}
                  className={`w-[84%] h-[84%] flex items-center justify-center z-20 ${
                    interactive && (!turn || getPieceColor(piece) === turn)
                      ? 'cursor-grab active:cursor-grabbing active:scale-110'
                      : 'cursor-default'
                  }`}
                >
                  <PieceSVG type={piece} />
                </div>
              )}

              {isLastTo && moveFeedback && (
                <div
                  title={`${moveFeedback.label} — ${moveFeedback.desc}`}
                  className={`absolute -top-0.5 -right-0.5 z-40 min-w-[20px] h-[20px] px-1 rounded-full ${moveFeedback.bg} ${moveFeedback.text} text-[10px] font-black flex items-center justify-center shadow-md border border-white/80 pointer-events-none`}
                >
                  {moveFeedback.symbol}
                </div>
              )}
            </div>
          );
        })
      )}

      {/* PLANNING ARROWS SVG OVERLAY */}
      {arrows.length > 0 && (
        <svg
          viewBox="0 0 800 800"
          className="absolute inset-0 w-full h-full pointer-events-none z-30"
        >
          <defs>
            <marker
              id="arrow-head"
              markerWidth="3.5"
              markerHeight="3.5"
              refX="2.2"
              refY="1.75"
              orient="auto"
            >
              <polygon points="0 0, 3.5 1.75, 0 3.5" fill="rgba(22, 163, 74, 0.85)" />
            </marker>
          </defs>
          {arrows.map((a, idx) => {
            const x1 = (flipped ? 7 - a.fc : a.fc) * 100 + 50;
            const y1 = (flipped ? 7 - a.fr : a.fr) * 100 + 50;
            const x2 = (flipped ? 7 - a.tc : a.tc) * 100 + 50;
            const y2 = (flipped ? 7 - a.tr : a.tr) * 100 + 50;
            const dx = x2 - x1;
            const dy = y2 - y1;
            const len = Math.hypot(dx, dy);
            const shorten = 24;
            const ex = len > shorten ? x2 - (dx / len) * shorten : x2;
            const ey = len > shorten ? y2 - (dy / len) * shorten : y2;

            return (
              <line
                key={`${a.fr}-${a.fc}-${a.tr}-${a.tc}-${idx}`}
                x1={x1}
                y1={y1}
                x2={ex}
                y2={ey}
                stroke="rgba(22, 163, 74, 0.8)"
                strokeWidth="16"
                strokeLinecap="round"
                markerEnd="url(#arrow-head)"
              />
            );
          })}
        </svg>
      )}
    </div>
  );
}

// ==========================================
// PIECE MOVEMENT VISUALIZER (Rulebook)
// ==========================================
function PieceVisualizer({ pieceKey }) {
  const [pos, setPos] = useState({ r: 3, c: 3 });

  const board = useMemo(() => {
    const b = Array.from({ length: 8 }, () => Array(8).fill(null));
    if (pieceKey === 'P') {
      b[pos.r][pos.c] = 'P';
      if (pos.r > 0 && pos.c > 0) b[pos.r - 1][pos.c - 1] = 'p';
      if (pos.r > 0 && pos.c < 7) b[pos.r - 1][pos.c + 1] = 'p';
    } else if (pieceKey) {
      b[pos.r][pos.c] = pieceKey;
    }
    return b;
  }, [pieceKey, pos]);

  const legalMoves = useMemo(() => {
    if (!pieceKey) return [];
    return getPseudoLegalMoves(board, pos.r, pos.c);
  }, [board, pos, pieceKey]);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="w-[240px] sm:w-[270px] aspect-square rounded-lg overflow-hidden shadow-lg border-2 border-[#5c4028] grid grid-cols-8 grid-rows-8">
        {board.map((row, r) =>
          row.map((piece, c) => {
            const isLight = (r + c) % 2 === 0;
            const isCenter = pos.r === r && pos.c === c;
            const move = legalMoves.find((m) => m.r === r && m.c === c);
            return (
              <div
                key={`${r}-${c}`}
                onClick={() => setPos({ r, c })}
                style={{
                  backgroundColor: isCenter ? '#f6e58d' : isLight ? '#f0d9b5' : '#b58863',
                }}
                className="relative flex items-center justify-center cursor-pointer hover:brightness-95"
                title="Click any square to move the piece here"
              >
                {move && !move.capture && (
                  <div className="w-[32%] h-[32%] rounded-full bg-emerald-600/70 pointer-events-none" />
                )}
                {move && move.capture && (
                  <div className="absolute inset-[6%] rounded-full border-4 border-red-600/80 pointer-events-none" />
                )}
                {piece && (
                  <div className="w-[82%] h-[82%] pointer-events-none">
                    <PieceSVG type={piece} />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
      <p className="text-xs opacity-70 text-center">
        Click any square to preview {pieceKey === 'P' ? 'Pawn' : 'piece'} moves
      </p>
    </div>
  );
}

// ==========================================
// MAIN APP COMPONENT
// ==========================================
export default function App() {
  // Teacher password-protected Edit Mode
  const [isEditUnlocked, setIsEditUnlocked] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPasswordText, setShowPasswordText] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  // Navigation & Theme
  const [activeTab, setActiveTab] = useState('sandbox');
  const [darkMode, setDarkMode] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);

  // Local state data (synced with cloud storage when available + localStorage fallback)
  const [scenarios, setScenarios] = useState(() =>
    loadFromStorage(STORAGE_KEYS.scenarios, STARTER_SCENARIOS)
  );
  const [rules, setRules] = useState(() =>
    loadFromStorage(STORAGE_KEYS.rules, STARTER_RULES)
  );
  const [fbUser, setFbUser] = useState(null);

  // Persist scenarios & rules to localStorage whenever they change
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.scenarios, scenarios);
  }, [scenarios]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.rules, rules);
  }, [rules]);

  // Initialize Auth FIRST before any database reads/writes
  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth error:', err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setFbUser);
    return () => unsubscribe();
  }, []);

  // Load & live-sync Scenarios and Rulebook from cloud storage
  useEffect(() => {
    if (!db || !fbUser) return;

    const scenariosRef = collection(db, 'artifacts', appId, 'public', 'data', 'scenarios');
    const unsubScenarios = onSnapshot(
      scenariosRef,
      (snapshot) => {
        if (!snapshot.empty) {
          const loaded = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          loaded.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
          setScenarios(loaded);
        }
      },
      (err) => console.error('Scenarios sync error:', err)
    );

    const rulesRef = collection(db, 'artifacts', appId, 'public', 'data', 'rules');
    const unsubRules = onSnapshot(
      rulesRef,
      (snapshot) => {
        if (!snapshot.empty) {
          const loaded = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          loaded.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
          setRules(loaded);
        }
      },
      (err) => console.error('Rules sync error:', err)
    );

    return () => {
      unsubScenarios();
      unsubRules();
    };
  }, [fbUser]);

  // Scenario Trainer State
  const [selectedScenarioId, setSelectedScenarioId] = useState(STARTER_SCENARIOS[0].id);
  const [playBoard, setPlayBoard] = useState(() => parseFEN(STARTER_SCENARIOS[0].fen).board);
  const [playTurn, setPlayTurn] = useState('w');
  const [selectedSq, setSelectedSq] = useState(null);
  const [lastMove, setLastMove] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [highlightHelper, setHighlightHelper] = useState(true);

  // Teacher Scenario Editor State
  const [editingScenario, setEditingScenario] = useState(null);
  const [editorBoard, setEditorBoard] = useState(() => parseFEN(STANDARD_FEN).board);
  const [paletteTool, setPaletteTool] = useState('N');

  // Rulebook Editor State
  const [editingRule, setEditingRule] = useState(null);
  const fileInputRef = useRef(null);

  // Interactive Opening Viewer State
  const [selectedOpening, setSelectedOpening] = useState(null);
  const [openingStep, setOpeningStep] = useState(0);

  const openingPositions = useMemo(() => {
    if (!selectedOpening) return [];
    const positions = [
      {
        board: parseFEN(STANDARD_FEN).board,
        lastMove: null,
        moveText: 'Starting Position',
        turn: 'w',
      },
    ];
    let currentBoard = parseFEN(STANDARD_FEN).board;
    let currentTurn = 'w';
    let currentCastling = { ...INITIAL_CASTLING_RIGHTS };

    for (let i = 0; i < selectedOpening.moves.length; i++) {
      const san = selectedOpening.moves[i];
      const cleanSan = san.replace(/[+#]/g, '');
      const legal = getAllLegalMoves(currentBoard, currentTurn, currentCastling);
      const found = legal.find((m) => {
        const n = getMoveNotation(currentBoard, m.fr, m.fc, m.tr, m.tc, false, false).replace(
          /[+#]/g,
          ''
        );
        return n === cleanSan;
      });
      if (!found) break;

      const { next, piece } = applyMoveOnBoard(currentBoard, found);
      currentCastling = updateCastlingRights(
        currentCastling,
        found.fr,
        found.fc,
        found.tr,
        found.tc,
        piece
      );
      currentBoard = next;
      const moveNum = Math.floor(i / 2) + 1;
      const moveLabel = currentTurn === 'w' ? `${moveNum}. ${san}` : `${moveNum}... ${san}`;
      positions.push({
        board: cloneBoard(currentBoard),
        lastMove: { from: { r: found.fr, c: found.fc }, to: { r: found.tr, c: found.tc } },
        moveText: moveLabel,
        turn: currentTurn === 'w' ? 'b' : 'w',
      });
      currentTurn = currentTurn === 'w' ? 'b' : 'w';
    }
    return positions;
  }, [selectedOpening]);

  // Sandbox State + Built-in Browser AI
  const [sandboxBoard, setSandboxBoard] = useState(() => parseFEN(STANDARD_FEN).board);
  const [sandboxTurn, setSandboxTurn] = useState('w');
  const [sandboxCastling, setSandboxCastling] = useState({ ...INITIAL_CASTLING_RIGHTS });
  const [sandboxSelected, setSandboxSelected] = useState(null);
  const [sandboxLastMove, setSandboxLastMove] = useState(null);
  const [sandboxHistory, setSandboxHistory] = useState([]);
  const [sandboxSnapshots, setSandboxSnapshots] = useState([]);
  const [lastMoveFeedback, setLastMoveFeedback] = useState(null);
  const [flipped, setFlipped] = useState(false);
  const [gameOver, setGameOver] = useState(null);
  const [showGameOverModal, setShowGameOverModal] = useState(false);
  const [premove, setPremove] = useState(null);
  const [vsAi, setVsAi] = useState(true);
  const [playerColor, setPlayerColor] = useState('w');
  const [aiElo, setAiElo] = useState(1400);
  const [aiThinking, setAiThinking] = useState(false);
  const [selectedBot, setSelectedBot] = useState(null);
  const [showBotMenu, setShowBotMenu] = useState(false);
  const moveListEndRef = useRef(null);
  const gameOverTimerRef = useRef(null);

  // User Account State (persisted to localStorage)
  const [currentUser, setCurrentUser] = useState(() =>
    loadFromStorage(STORAGE_KEYS.user, null)
  );
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [authUsername, setAuthUsername] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [userStats, setUserStats] = useState(() =>
    loadFromStorage(STORAGE_KEYS.stats, {
      wins: 0,
      losses: 0,
      draws: 0,
      bestElo: 0,
    })
  );

  // Persist account & stats to localStorage whenever they change
  useEffect(() => {
    if (currentUser) {
      saveToStorage(STORAGE_KEYS.user, currentUser);
    } else {
      try {
        window.localStorage.removeItem(STORAGE_KEYS.user);
      } catch (err) {
        console.warn('Could not clear user from localStorage:', err);
      }
    }
  }, [currentUser]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.stats, userStats);
  }, [userStats]);

  const clearGameOverTimer = useCallback(() => {
    if (gameOverTimerRef.current) {
      clearTimeout(gameOverTimerRef.current);
      gameOverTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearGameOverTimer();
  }, [clearGameOverTimer]);

  useEffect(() => {
    moveListEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sandboxHistory]);

  const canEdit = isEditUnlocked;

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  const activeScenario = useMemo(
    () => scenarios.find((s) => s.id === selectedScenarioId) || null,
    [scenarios, selectedScenarioId]
  );

  useEffect(() => {
    if (activeScenario) {
      const parsed = parseFEN(activeScenario.fen);
      setPlayBoard(parsed.board);
      setPlayTurn(activeScenario.turn || parsed.turn || 'w');
      setSelectedSq(null);
      setLastMove(null);
      setShowHint(false);
    }
  }, [activeScenario]);

  const handleOpenPasswordModal = () => {
    setShowPasswordModal(true);
    setPasswordInput('');
    setPasswordError('');
    setShowPasswordText(false);
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (passwordInput === '2003') {
      setIsEditUnlocked(true);
      setShowPasswordModal(false);
      setPasswordInput('');
      setPasswordError('');
      setShowPasswordText(false);
      showToast('Edit Mode unlocked! You can now edit scenarios and the rulebook.');
    } else {
      setPasswordError('Incorrect password. Please try again.');
    }
  };

  const handleExitEditMode = () => {
    setIsEditUnlocked(false);
    setEditingScenario(null);
    setEditingRule(null);
    showToast('Exited Edit Mode. Returned to Student View.', 'info');
  };

  // ==========================================
  // SCENARIO TRAINER MOVE LOGIC
  // ==========================================
  const playLegalMoves = useMemo(() => {
    if (!selectedSq || !highlightHelper) return [];
    const piece = playBoard[selectedSq.r]?.[selectedSq.c];
    if (!piece || getPieceColor(piece) !== playTurn) return [];
    return getLegalMoves(playBoard, selectedSq.r, selectedSq.c);
  }, [playBoard, selectedSq, highlightHelper, playTurn]);

  const executePlayMove = (fr, fc, tr, tc) => {
    const piece = playBoard[fr][fc];
    if (!piece || getPieceColor(piece) !== playTurn) return;
    const legal = getLegalMoves(playBoard, fr, fc);
    if (!legal.some((m) => m.r === tr && m.c === tc)) return;

    const next = cloneBoard(playBoard);
    let movedPiece = piece;
    if (piece === 'P' && tr === 0) movedPiece = 'Q';
    if (piece === 'p' && tr === 7) movedPiece = 'q';

    next[tr][tc] = movedPiece;
    next[fr][fc] = null;
    setPlayBoard(next);
    setLastMove({ from: { r: fr, c: fc }, to: { r: tr, c: tc } });
    setSelectedSq(null);
    const nextTurn = playTurn === 'w' ? 'b' : 'w';
    setPlayTurn(nextTurn);

    if (isKingInCheck(next, nextTurn) && !hasAnyLegalMoves(next, nextTurn)) {
      playCheckmateSound();
      showToast(`Checkmate! ${playTurn === 'w' ? 'White' : 'Black'} wins!`);
    } else if (isKingInCheck(next, nextTurn)) {
      showToast(`${nextTurn === 'w' ? 'White' : 'Black'} is in Check!`, 'info');
    }
  };

  const handlePlaySquareClick = (r, c, isDragStart = false) => {
    const clickedPiece = playBoard[r][c];
    if (selectedSq && !isDragStart) {
      const legal = getLegalMoves(playBoard, selectedSq.r, selectedSq.c);
      if (legal.some((m) => m.r === r && m.c === c)) {
        executePlayMove(selectedSq.r, selectedSq.c, r, c);
        return;
      }
    }
    if (clickedPiece && getPieceColor(clickedPiece) === playTurn) {
      setSelectedSq({ r, c });
    } else {
      setSelectedSq(null);
    }
  };

  const playCheckSquare = useMemo(() => {
    if (!isKingInCheck(playBoard, playTurn)) return null;
    const kChar = playTurn === 'w' ? 'K' : 'k';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (playBoard[r][c] === kChar) return { r, c };
      }
    }
    return null;
  }, [playBoard, playTurn]);

  const resetActiveScenario = () => {
    if (!activeScenario) return;
    const parsed = parseFEN(activeScenario.fen);
    setPlayBoard(parsed.board);
    setPlayTurn(activeScenario.turn || parsed.turn || 'w');
    setSelectedSq(null);
    setLastMove(null);
    setShowHint(false);
    showToast('Scenario reset.');
  };

  // ==========================================
  // SANDBOX MOVE LOGIC + BUILT-IN AI (500ms DELAY)
  // ==========================================
  const aiColor = playerColor === 'w' ? 'b' : 'w';
  const isPlayerTurnInSandbox = !vsAi || sandboxTurn === playerColor;

  const sandboxCheckSquare = useMemo(() => {
    if (!isKingInCheck(sandboxBoard, sandboxTurn)) return null;
    const kChar = sandboxTurn === 'w' ? 'K' : 'k';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (sandboxBoard[r][c] === kChar) return { r, c };
      }
    }
    return null;
  }, [sandboxBoard, sandboxTurn]);

  const sandboxLegalMoves = useMemo(() => {
    if (!sandboxSelected || !isPlayerTurnInSandbox) return [];
    const piece = sandboxBoard[sandboxSelected.r]?.[sandboxSelected.c];
    if (!piece || getPieceColor(piece) !== sandboxTurn) return [];
    return getLegalMoves(sandboxBoard, sandboxSelected.r, sandboxSelected.c, sandboxCastling);
  }, [sandboxBoard, sandboxSelected, sandboxTurn, sandboxCastling, isPlayerTurnInSandbox]);

  const executeSandboxMove = useCallback(
    (fr, fc, tr, tc, allowAiTurn = false, isIllegalCheat = false) => {
      if (gameOver) return false;
      const piece = sandboxBoard[fr][fc];
      if (!piece) return false;
      if (!allowAiTurn && vsAi && sandboxTurn !== playerColor) {
        if (getPieceColor(piece) === playerColor) {
          setPremove({ fr, fc, tr, tc });
          setSandboxSelected(null);
          return true;
        }
        return false;
      }
      if (getPieceColor(piece) !== sandboxTurn) return false;

      let chosen = null;
      if (isIllegalCheat) {
        chosen = { r: tr, c: tc, capture: Boolean(sandboxBoard[tr][tc]) };
      } else {
        const legal = getLegalMoves(sandboxBoard, fr, fc, sandboxCastling);
        chosen = legal.find((m) => m.r === tr && m.c === tc);
        if (!chosen) return false;
      }

      const targetPiece = sandboxBoard[tr][tc];
      const capturedKing = targetPiece && targetPiece.toLowerCase() === 'k';

      const next = cloneBoard(sandboxBoard);
      let moved = piece;
      if (piece === 'P' && tr === 0) moved = 'Q';
      if (piece === 'p' && tr === 7) moved = 'q';
      next[tr][tc] = moved;
      next[fr][fc] = null;

      // Move the Rook when castling
      if (chosen.castle === 'K') {
        next[tr][5] = next[tr][7];
        next[tr][7] = null;
      } else if (chosen.castle === 'Q') {
        next[tr][3] = next[tr][0];
        next[tr][0] = null;
      }

      const nextCastling = updateCastlingRights(sandboxCastling, fr, fc, tr, tc, piece);
      const nextTurn = sandboxTurn === 'w' ? 'b' : 'w';
      const inCheck = !capturedKing && isKingInCheck(next, nextTurn);
      const hasMoves = !capturedKing && hasAnyLegalMoves(next, nextTurn, nextCastling);
      const isMate = capturedKing || (inCheck && !hasMoves);
      const isStale = !capturedKing && !inCheck && !hasMoves;
      const notation = isIllegalCheat
        ? `${piece.toUpperCase()}x${FILES[tc]}${8 - tr}!!?`
        : getMoveNotation(sandboxBoard, fr, fc, tr, tc, inCheck, isMate);
      const feedback = isIllegalCheat
        ? { label: 'Cheat', symbol: '😈', bg: 'bg-fuchsia-600', text: 'text-white', pill: 'bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-500/40', desc: 'Totally illegal move!' }
        : evaluateMoveQuality(
            sandboxBoard,
            fr,
            fc,
            tr,
            tc,
            sandboxTurn,
            sandboxCastling
          );

      setSandboxSnapshots((prev) => [
        ...prev,
        {
          board: cloneBoard(sandboxBoard),
          turn: sandboxTurn,
          lastMove: sandboxLastMove,
          castling: { ...sandboxCastling },
        },
      ]);
      setSandboxHistory((prev) => [...prev, notation]);
      setSandboxBoard(next);
      setSandboxCastling(nextCastling);
      setSandboxLastMove({ from: { r: fr, c: fc }, to: { r: tr, c: tc } });
      setLastMoveFeedback(feedback);
      setSandboxSelected(null);
      setSandboxTurn(nextTurn);

      if (isMate) {
        playCheckmateSound();
        const winner = sandboxTurn;
        setGameOver({
          winner,
          reason: capturedKing ? 'Illegal King Capture!' : 'Checkmate',
          moves: sandboxHistory.length + 1,
        });
        if (currentUser) {
          setUserStats((prev) => ({
            ...prev,
            wins: prev.wins + (winner === playerColor ? 1 : 0),
            losses: prev.losses + (winner !== playerColor ? 1 : 0),
            bestElo:
              winner === playerColor ? Math.max(prev.bestElo, aiElo) : prev.bestElo,
          }));
        }
        clearGameOverTimer();
        if (capturedKing) {
          setShowGameOverModal(true);
        } else {
          gameOverTimerRef.current = setTimeout(() => {
            setShowGameOverModal(true);
          }, 2000);
        }
        return true;
      }

      if (isStale) {
        setGameOver({
          winner: 'draw',
          reason: 'Stalemate',
          moves: sandboxHistory.length + 1,
        });
        if (currentUser) {
          setUserStats((prev) => ({ ...prev, draws: prev.draws + 1 }));
        }
        clearGameOverTimer();
        gameOverTimerRef.current = setTimeout(() => {
          setShowGameOverModal(true);
        }, 2000);
        return true;
      }

      return true;
    },
    [
      gameOver,
      sandboxBoard,
      sandboxTurn,
      sandboxCastling,
      sandboxLastMove,
      sandboxHistory.length,
      vsAi,
      playerColor,
      currentUser,
      aiElo,
      clearGameOverTimer,
    ]
  );

  const handleSandboxClick = (r, c, isDragStart = false, isRightClick = false) => {
    if (isRightClick) {
      setPremove(null);
      setSandboxSelected(null);
      return;
    }
    if (gameOver) return;
    const p = sandboxBoard[r][c];
    if (sandboxSelected && !isDragStart) {
      if (executeSandboxMove(sandboxSelected.r, sandboxSelected.c, r, c, false)) {
        return;
      }
    }
    if (p && getPieceColor(p) === (vsAi ? playerColor : sandboxTurn)) {
      setSandboxSelected({ r, c });
    } else {
      setSandboxSelected(null);
    }
  };

  // Auto-execute queued premove when it becomes the player's turn
  useEffect(() => {
    if (!premove || gameOver || !isPlayerTurnInSandbox || aiThinking) return;
    const { fr, fc, tr, tc } = premove;
    setPremove(null);
    executeSandboxMove(fr, fc, tr, tc, false);
  }, [premove, gameOver, isPlayerTurnInSandbox, aiThinking, executeSandboxMove]);

  // Trigger AI move when it's the AI's turn in Free Play
  useEffect(() => {
    if (activeTab !== 'sandbox' || !vsAi || gameOver || sandboxTurn !== aiColor) return;

    // Pawn Lover resigns immediately if all of its pawns are gone
    if (selectedBot?.style === 'pawn') {
      const aiPawnChar = aiColor === 'w' ? 'P' : 'p';
      const hasPawn = sandboxBoard.some((row) => row.includes(aiPawnChar));
      if (!hasPawn) {
        setGameOver({
          winner: playerColor,
          reason: 'Pawn Lover lost all pawns and resigned!',
          moves: sandboxHistory.length,
        });
        if (currentUser) {
          setUserStats((prev) => ({
            ...prev,
            wins: prev.wins + 1,
            bestElo: Math.max(prev.bestElo, aiElo),
          }));
        }
        setShowGameOverModal(true);
        return;
      }
    }

    setAiThinking(true);
    const delayMs = 950 + Math.floor(Math.random() * 600);
    const timer = setTimeout(() => {
      const move = chooseAiMove(
        sandboxBoard,
        aiColor,
        aiElo,
        sandboxCastling,
        selectedBot?.style || 'balanced',
        sandboxLastMove,
        sandboxHistory
      );
      setAiThinking(false);
      if (move) {
        executeSandboxMove(move.fr, move.fc, move.tr, move.tc, true, Boolean(move.illegal));
      }
    }, delayMs);

    return () => {
      clearTimeout(timer);
      setAiThinking(false);
    };
  }, [
    activeTab,
    vsAi,
    sandboxTurn,
    aiColor,
    playerColor,
    sandboxBoard,
    sandboxCastling,
    sandboxHistory,
    aiElo,
    selectedBot,
    sandboxLastMove,
    gameOver,
    currentUser,
    clearGameOverTimer,
    executeSandboxMove,
  ]);

  const handleUndo = () => {
    if (sandboxSnapshots.length === 0 || aiThinking) return;
    clearGameOverTimer();
    const stepsBack = vsAi && sandboxSnapshots.length >= 2 && sandboxTurn === playerColor ? 2 : 1;
    const targetIdx = sandboxSnapshots.length - stepsBack;
    const snap = sandboxSnapshots[targetIdx];
    if (!snap) return;
    setSandboxBoard(snap.board);
    setSandboxTurn(snap.turn);
    setSandboxLastMove(snap.lastMove);
    if (snap.castling) setSandboxCastling(snap.castling);
    setSandboxSnapshots((prev) => prev.slice(0, targetIdx));
    setSandboxHistory((prev) => prev.slice(0, targetIdx));
    setSandboxSelected(null);
    setPremove(null);
    setGameOver(null);
    setShowGameOverModal(false);
    setLastMoveFeedback(null);
  };

  const handleResign = () => {
    if (gameOver || sandboxHistory.length === 0) return;
    clearGameOverTimer();
    const loser = vsAi ? playerColor : sandboxTurn;
    const winner = loser === 'w' ? 'b' : 'w';
    setGameOver({ winner, reason: 'Resignation', moves: sandboxHistory.length });
    if (currentUser && vsAi) {
      setUserStats((prev) => ({ ...prev, losses: prev.losses + 1 }));
    }
    setShowGameOverModal(true);
    setAiThinking(false);
    setPremove(null);
  };

  const handleOpenAuthModal = (mode = 'login') => {
    setAuthMode(mode);
    setAuthError('');
    setShowAuthModal(true);
    setShowProfileMenu(false);
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    if (authMode === 'signup' && !authUsername.trim()) {
      setAuthError('Please enter a username.');
      return;
    }
    if (!authEmail.trim() || !authPassword.trim()) {
      setAuthError('Please fill in both email and password.');
      return;
    }
    const displayName =
      authMode === 'signup'
        ? authUsername.trim()
        : authEmail.split('@')[0] || 'Player';
    setCurrentUser({
      username: displayName,
      email: authEmail.trim(),
      avatarColor: 'bg-amber-600',
    });
    setShowAuthModal(false);
    setAuthUsername('');
    setAuthEmail('');
    setAuthPassword('');
    setAuthError('');
    showToast(
      authMode === 'signup'
        ? `Account created! Welcome, ${displayName}!`
        : `Welcome back, ${displayName}!`
    );
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setShowProfileMenu(false);
    showToast('Signed out.', 'info');
  };

  const resetSandbox = (nextPlayerColor = playerColor) => {
    clearGameOverTimer();
    setSandboxBoard(parseFEN(STANDARD_FEN).board);
    setSandboxTurn('w');
    setSandboxCastling({ ...INITIAL_CASTLING_RIGHTS });
    setSandboxSelected(null);
    setSandboxLastMove(null);
    setSandboxHistory([]);
    setSandboxSnapshots([]);
    setPremove(null);
    setGameOver(null);
    setShowGameOverModal(false);
    setLastMoveFeedback(null);
    setAiThinking(false);
    setPlayerColor(nextPlayerColor);
    setFlipped(nextPlayerColor === 'b');
    showToast('Sandbox reset to starting position.');
  };

  const { capturedByWhite, capturedByBlack, materialDiff } = useMemo(
    () => getCapturedAndMaterial(sandboxBoard),
    [sandboxBoard]
  );

  const movePairs = useMemo(() => {
    const pairs = [];
    for (let i = 0; i < sandboxHistory.length; i += 2) {
      pairs.push({
        num: Math.floor(i / 2) + 1,
        white: sandboxHistory[i],
        black: sandboxHistory[i + 1] || '',
      });
    }
    return pairs;
  }, [sandboxHistory]);

  const gameOverHeadline = useMemo(() => {
    if (!gameOver) return '';
    if (gameOver.winner === 'draw') return 'Draw by Stalemate';
    if (vsAi) {
      if (gameOver.reason === 'Resignation') return 'You Resigned';
      return gameOver.winner === playerColor
        ? selectedBot?.style === 'worst'
          ? 'You beat the Worst Move Bot!'
          : selectedBot?.style === 'pawn'
          ? 'You beat the Pawn Lover!'
          : aiElo <= 100
          ? 'You beat the 100 Elo Random Mover!'
          : `You beat ${aiElo} Elo Stockfish!`
        : selectedBot?.style === 'worst'
        ? 'Somehow... the Worst Move Bot won!'
        : aiElo <= 100
        ? 'The 100 Elo Random Mover wins by Checkmate!'
        : `Stockfish (${aiElo} Elo) wins by Checkmate`;
    }
    return `${gameOver.winner === 'w' ? 'White' : 'Black'} wins by ${gameOver.reason}!`;
  }, [gameOver, vsAi, playerColor, aiElo, selectedBot]);

  const openNewScenarioEditor = () => {
    const parsed = parseFEN(STANDARD_FEN);
    setEditorBoard(parsed.board);
    setEditingScenario({
      title: '',
      description: '',
      turn: 'w',
      hint: '',
    });
  };

  const openEditScenario = (s) => {
    const parsed = parseFEN(s.fen);
    setEditorBoard(parsed.board);
    setEditingScenario({
      id: s.id,
      title: s.title || '',
      description: s.description || '',
      turn: s.turn || 'w',
      hint: s.hint || '',
      order: s.order ?? scenarios.length + 1,
    });
  };

  const handleEditorSquareClick = (r, c) => {
    const next = cloneBoard(editorBoard);
    next[r][c] = paletteTool === 'erase' ? null : paletteTool;
    setEditorBoard(next);
  };

  const saveScenario = async () => {
    if (!editingScenario.title.trim()) {
      showToast('Please give your scenario a title.', 'error');
      return;
    }
    const fen = boardToFEN(editorBoard, editingScenario.turn);
    const payload = {
      title: editingScenario.title.trim(),
      description: editingScenario.description.trim(),
      fen,
      turn: editingScenario.turn,
      hint: editingScenario.hint.trim(),
      order: editingScenario.order ?? scenarios.length + 1,
      updatedAt: Date.now(),
    };
    const docId = editingScenario.id || `s-${Date.now()}`;
    setScenarios((prev) =>
      editingScenario.id
        ? prev.map((s) => (s.id === editingScenario.id ? { ...s, ...payload, id: docId } : s))
        : [...prev, { ...payload, id: docId }]
    );
    setSelectedScenarioId(docId);
    setEditingScenario(null);
    if (db && fbUser) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'scenarios', docId), payload);
      } catch (err) {
        console.error('Failed to save scenario:', err);
        showToast('Saved locally, but cloud save failed.', 'error');
        return;
      }
    }
    showToast(editingScenario.id ? 'Scenario saved!' : 'New scenario created!');
  };

  const confirmDeleteScenario = (s) => {
    setConfirmModal({
      title: 'Delete Scenario',
      message: `Are you sure you want to permanently delete "${s.title}"?`,
      onConfirm: async () => {
        setScenarios((prev) => prev.filter((item) => item.id !== s.id));
        if (selectedScenarioId === s.id) setSelectedScenarioId(null);
        setConfirmModal(null);
        if (db && fbUser) {
          try {
            await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'scenarios', s.id));
          } catch (err) {
            console.error('Failed to delete scenario:', err);
          }
        }
        showToast('Scenario deleted.');
      },
    });
  };

  // ==========================================
  // TEACHER RULEBOOK EDITOR ACTIONS
  // ==========================================
  const openNewRuleEditor = () => {
    setEditingRule({
      title: '',
      content: '',
      pieceKey: '',
      showBoard: false,
      images: [],
      order: rules.length + 1,
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const base64 = await compressImageToBase64(file);
      setEditingRule((prev) => ({
        ...prev,
        images: [...(prev.images || []), { url: base64, caption: '' }],
      }));
      showToast('Screenshot attached!');
    } catch (err) {
      console.error(err);
      showToast('Could not process image file.', 'error');
    }
    e.target.value = '';
  };

  const saveRule = async () => {
    if (!editingRule.title.trim()) {
      showToast('Please enter a section title.', 'error');
      return;
    }
    const payload = {
      title: editingRule.title.trim(),
      content: editingRule.content || '',
      pieceKey: editingRule.pieceKey || null,
      showBoard: Boolean(editingRule.showBoard && editingRule.pieceKey),
      images: editingRule.images || [],
      order: editingRule.order ?? rules.length + 1,
      updatedAt: Date.now(),
    };
    const docId = editingRule.id || `r-${Date.now()}`;
    setRules((prev) =>
      editingRule.id
        ? prev.map((r) => (r.id === editingRule.id ? { ...r, ...payload, id: docId } : r))
        : [...prev, { ...payload, id: docId }]
    );
    setEditingRule(null);
    if (db && fbUser) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'rules', docId), payload);
      } catch (err) {
        console.error('Failed to save rule:', err);
        showToast('Saved locally, but cloud save failed.', 'error');
        return;
      }
    }
    showToast(editingRule.id ? 'Rulebook section saved!' : 'New rulebook section added!');
  };

  const moveRuleOrder = (index, dir) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= rules.length) return;
    setRules((prev) => {
      const copy = [...prev];
      [copy[index], copy[targetIdx]] = [copy[targetIdx], copy[index]];
      const reordered = copy.map((item, i) => ({ ...item, order: i + 1 }));
      if (db && fbUser) {
        reordered.forEach((item) => {
          const { id, ...rest } = item;
          setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'rules', id), rest).catch((err) =>
            console.error('Failed to update rule order:', err)
          );
        });
      }
      return reordered;
    });
  };

  const confirmDeleteRule = (r) => {
    setConfirmModal({
      title: 'Delete Rulebook Section',
      message: `Are you sure you want to delete "${r.title}"?`,
      onConfirm: async () => {
        setRules((prev) => prev.filter((item) => item.id !== r.id));
        setConfirmModal(null);
        if (db && fbUser) {
          try {
            await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'rules', r.id));
          } catch (err) {
            console.error('Failed to delete rule:', err);
          }
        }
        showToast('Rulebook section removed.');
      },
    });
  };

  // ==========================================
  // THEME CLASSES
  // ==========================================
  const bgMain = darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#f6f1e7] text-stone-900';
  const cardBg = darkMode
    ? 'bg-slate-900 border-slate-800 shadow-lg text-slate-100'
    : 'bg-white border-[#e5d9c3] shadow-sm text-stone-900';
  const sidebarBg = darkMode
    ? 'bg-slate-900/95 border-slate-800 text-slate-100'
    : 'bg-[#2c241b] text-stone-100 border-[#3d3124]';

  return (
    <div className={`min-h-screen flex flex-col ${bgMain} transition-colors duration-200`}>
      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 border-b border-[#3d3124] bg-[#211b14] text-stone-100 shadow-md">
        <div className="w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-amber-600/20 border border-amber-500/40 flex items-center justify-center">
              <Crown className="w-5 h-5 text-amber-400" />
            </div>
            <div className="hidden sm:block">
              <h1 className="font-bold text-base leading-tight tracking-tight text-amber-50">
                Chess Academy
              </h1>
              <p className="text-[11px] text-amber-200/70">Interactive Teaching Studio</p>
            </div>
          </div>

          <nav className="flex items-center gap-1 sm:gap-2">
            {[
              { id: 'scenarios', label: 'Scenarios', icon: Swords },
              { id: 'rulebook', label: 'Rulebook', icon: BookOpen },
              { id: 'openings', label: 'Openings', icon: Sparkles },
              { id: 'sandbox', label: 'Free Play', icon: Gamepad2 },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                    active
                      ? 'bg-amber-600 text-white shadow'
                      : 'text-stone-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setShowProfileMenu((v) => !v)}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 transition-all"
                  title="Account & Stats"
                >
                  <div
                    className={`w-6 h-6 rounded-full ${currentUser.avatarColor} text-white flex items-center justify-center text-xs font-bold uppercase`}
                  >
                    {currentUser.username.charAt(0)}
                  </div>
                  <span className="hidden sm:inline text-xs font-semibold max-w-[100px] truncate">
                    {currentUser.username}
                  </span>
                </button>

                {showProfileMenu && (
                  <div
                    className={`absolute right-0 mt-2 w-64 rounded-2xl border p-4 shadow-2xl z-50 space-y-3 ${cardBg}`}
                  >
                    <div className="flex items-center gap-2.5 pb-2 border-b border-stone-200 dark:border-slate-800">
                      <div
                        className={`w-9 h-9 rounded-full ${currentUser.avatarColor} text-white flex items-center justify-center font-bold uppercase shrink-0`}
                      >
                        {currentUser.username.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm truncate">{currentUser.username}</p>
                        <p className="text-[11px] opacity-65 truncate">{currentUser.email}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 text-center">
                      <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-1.5">
                        <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                          {userStats.wins}
                        </p>
                        <p className="text-[10px] opacity-70">Wins</p>
                      </div>
                      <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-1.5">
                        <p className="text-sm font-bold text-red-600 dark:text-red-400">
                          {userStats.losses}
                        </p>
                        <p className="text-[10px] opacity-70">Losses</p>
                      </div>
                      <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 p-1.5">
                        <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
                          {userStats.draws}
                        </p>
                        <p className="text-[10px] opacity-70">Draws</p>
                      </div>
                    </div>

                    <div className="text-xs flex items-center justify-between px-2 py-1.5 rounded-lg bg-black/5 dark:bg-white/5">
                      <span className="opacity-75">Best AI Beaten</span>
                      <span className="font-bold text-amber-600 dark:text-amber-400">
                        {userStats.bestElo > 0 ? `${userStats.bestElo} Elo` : '—'}
                      </span>
                    </div>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => handleOpenAuthModal('login')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/15 text-stone-100 transition-all"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

            {canEdit ? (
              <button
                onClick={handleExitEditMode}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all bg-emerald-600/20 border-emerald-500/50 text-emerald-300 hover:bg-emerald-600/30"
                title="Lock editing and return to Student View"
              >
                <Lock className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Lock / Exit Edit Mode</span>
                <span className="md:hidden">Lock</span>
              </button>
            ) : (
              <button
                onClick={handleOpenPasswordModal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white shadow transition-all"
                title="Enter teacher password to unlock Edit Mode"
              >
                <Unlock className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Teacher Edit Mode</span>
                <span className="sm:hidden">Edit</span>
              </button>
            )}

            <button
              onClick={() => setDarkMode((d) => !d)}
              className="p-2 rounded-lg text-stone-300 hover:bg-white/10 transition-colors"
              title="Toggle light/dark theme"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'scenarios' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <aside className={`lg:col-span-4 rounded-2xl border overflow-hidden ${sidebarBg}`}>
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <LayoutGrid className="w-4 h-4 text-amber-400" />
                  <h2 className="font-bold text-sm uppercase tracking-wider text-amber-100">
                    Scenario Library
                  </h2>
                </div>
                {canEdit && (
                  <button
                    onClick={openNewScenarioEditor}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" /> New
                  </button>
                )}
              </div>

              <div className="p-3 space-y-2 max-h-[540px] overflow-y-auto">
                {scenarios.length === 0 ? (
                  <p className="text-sm text-stone-400 p-4 text-center">
                    No scenarios yet.{canEdit ? ' Click "New" to create one!' : ''}
                  </p>
                ) : (
                  scenarios.map((s) => {
                    const isSelected = s.id === selectedScenarioId;
                    return (
                      <div
                        key={s.id}
                        onClick={() => {
                          setSelectedScenarioId(s.id);
                          setEditingScenario(null);
                        }}
                        className={`group rounded-xl p-3 cursor-pointer transition-all border ${
                          isSelected
                            ? 'bg-amber-600/20 border-amber-500/60 text-white'
                            : 'bg-white/5 border-transparent hover:bg-white/10 text-stone-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-semibold text-sm truncate">{s.title}</h3>
                            <p className="text-xs text-stone-400 line-clamp-2 mt-0.5">
                              {s.description}
                            </p>
                            <div className="mt-2 flex items-center gap-2 text-[11px] font-medium text-amber-300/90">
                              <span
                                className={`w-2.5 h-2.5 rounded-full inline-block border border-white/40 ${
                                  s.turn === 'w' ? 'bg-white' : 'bg-slate-900'
                                }`}
                              />
                              {s.turn === 'w' ? 'White to move' : 'Black to move'}
                            </div>
                          </div>
                          {canEdit && (
                            <div
                              className="flex items-center gap-1 shrink-0"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                onClick={() => openEditScenario(s)}
                                className="p-1.5 rounded-lg hover:bg-white/15 text-stone-300 hover:text-amber-300"
                                title="Edit Scenario"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => confirmDeleteScenario(s)}
                                className="p-1.5 rounded-lg hover:bg-red-500/20 text-stone-300 hover:text-red-400"
                                title="Delete Scenario"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </aside>

            <section className="lg:col-span-8">
              {editingScenario && canEdit ? (
                <div className={`rounded-2xl border p-5 sm:p-6 space-y-5 ${cardBg}`}>
                  <div className="flex items-center justify-between gap-3 border-b pb-4 border-stone-200 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEditingScenario(null)}
                        className="p-1.5 rounded-lg hover:bg-stone-200/50 dark:hover:bg-slate-800"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <h2 className="font-bold text-lg">
                        {editingScenario.id ? 'Edit Scenario' : 'Create New Scenario'}
                      </h2>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEditingScenario(null)}
                        className="px-3 py-1.5 rounded-lg text-sm font-medium border border-stone-300 dark:border-slate-700 hover:bg-stone-100 dark:hover:bg-slate-800"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={saveScenario}
                        className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold shadow"
                      >
                        <Save className="w-4 h-4" /> Save Scenario
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    <div className="flex flex-col items-center gap-3">
                      <ChessBoard
                        board={editorBoard}
                        onSquareClick={handleEditorSquareClick}
                        sizeClass="w-full max-w-[380px]"
                      />
                      <div className="flex flex-wrap justify-center gap-2">
                        <button
                          onClick={() => setEditorBoard(parseFEN(STANDARD_FEN).board)}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-300 dark:border-slate-700 hover:bg-stone-100 dark:hover:bg-slate-800"
                        >
                          Standard Setup
                        </button>
                        <button
                          onClick={() => setEditorBoard(parseFEN(EMPTY_FEN).board)}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-300 dark:border-slate-700 hover:bg-stone-100 dark:hover:bg-slate-800"
                        >
                          Clear Board
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wide opacity-70 mb-2">
                          Piece Palette (click board to place)
                        </label>
                        <div className="grid grid-cols-7 gap-1.5">
                          {['K', 'Q', 'R', 'B', 'N', 'P', 'erase', 'k', 'q', 'r', 'b', 'n', 'p'].map(
                            (item) => {
                              const active = paletteTool === item;
                              return (
                                <button
                                  key={item}
                                  onClick={() => setPaletteTool(item)}
                                  className={`aspect-square rounded-lg p-1 flex items-center justify-center border-2 transition-all ${
                                    active
                                      ? 'border-amber-500 bg-amber-500/20 scale-105'
                                      : 'border-stone-300/60 dark:border-slate-700 hover:border-amber-400'
                                  }`}
                                  title={item === 'erase' ? 'Eraser' : `Place ${item}`}
                                >
                                  {item === 'erase' ? (
                                    <Eraser className="w-5 h-5 text-red-500" />
                                  ) : (
                                    <PieceSVG type={item} />
                                  )}
                                </button>
                              );
                            }
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wide opacity-70 mb-1">
                          Title
                        </label>
                        <input
                          type="text"
                          value={editingScenario.title}
                          onChange={(e) =>
                            setEditingScenario({ ...editingScenario, title: e.target.value })
                          }
                          placeholder="e.g. Back Rank Checkmate"
                          className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wide opacity-70 mb-1">
                          Side to Move
                        </label>
                        <div className="flex gap-2">
                          {[
                            { v: 'w', label: 'White to move' },
                            { v: 'b', label: 'Black to move' },
                          ].map((opt) => (
                            <button
                              key={opt.v}
                              onClick={() => setEditingScenario({ ...editingScenario, turn: opt.v })}
                              className={`flex-1 py-2 rounded-lg text-xs font-semibold border transition-all ${
                                editingScenario.turn === opt.v
                                  ? 'bg-amber-600 text-white border-amber-600'
                                  : 'border-stone-300 dark:border-slate-700 hover:bg-stone-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wide opacity-70 mb-1">
                          Lesson Goal / Instructions
                        </label>
                        <textarea
                          rows={3}
                          value={editingScenario.description}
                          onChange={(e) =>
                            setEditingScenario({ ...editingScenario, description: e.target.value })
                          }
                          placeholder="Explain what your friend should try to do..."
                          className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wide opacity-70 mb-1">
                          Optional Hint
                        </label>
                        <input
                          type="text"
                          value={editingScenario.hint}
                          onChange={(e) =>
                            setEditingScenario({ ...editingScenario, hint: e.target.value })
                          }
                          placeholder="Give a gentle nudge if they get stuck..."
                          className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ) : activeScenario ? (
                <div className={`rounded-2xl border p-5 sm:p-6 ${cardBg}`}>
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-5">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl font-bold">{activeScenario.title}</h2>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                          {playTurn === 'w' ? 'White to Move' : 'Black to Move'}
                        </span>
                      </div>
                      <p className="text-sm opacity-80 mt-1">{activeScenario.description}</p>
                    </div>
                    {canEdit && (
                      <button
                        onClick={() => openEditScenario(activeScenario)}
                        className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-stone-300 dark:border-slate-700 hover:bg-stone-100 dark:hover:bg-slate-800"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit Scenario
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col items-center gap-4">
                    <ChessBoard
                      board={playBoard}
                      onSquareClick={handlePlaySquareClick}
                      onMovePiece={executePlayMove}
                      selectedSquare={selectedSq}
                      legalMoves={playLegalMoves}
                      lastMove={lastMove}
                      checkSquare={playCheckSquare}
                      turn={playTurn}
                    />

                    <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                      <button
                        onClick={resetActiveScenario}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium border border-stone-300 dark:border-slate-700 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <RotateCcw className="w-4 h-4" /> Reset Scenario
                      </button>
                      {activeScenario.hint && (
                        <button
                          onClick={() => setShowHint((h) => !h)}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-amber-600/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-600/25 transition-colors"
                        >
                          <Lightbulb className="w-4 h-4" /> {showHint ? 'Hide Hint' : 'Show Hint'}
                        </button>
                      )}
                      <button
                        onClick={() => setHighlightHelper((v) => !v)}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${
                          highlightHelper
                            ? 'bg-emerald-600/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                            : 'border-stone-300 dark:border-slate-700 opacity-75'
                        }`}
                      >
                        <Sparkles className="w-4 h-4" /> Legal Moves: {highlightHelper ? 'ON' : 'OFF'}
                      </button>
                    </div>

                    {showHint && activeScenario.hint && (
                      <div className="w-full max-w-[520px] p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300/60 dark:border-amber-700/50 text-sm flex items-start gap-2.5">
                        <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <span>{activeScenario.hint}</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className={`rounded-2xl border p-12 text-center ${cardBg}`}>
                  <Swords className="w-12 h-12 mx-auto text-amber-500/60 mb-3" />
                  <h3 className="font-bold text-lg">Select a Scenario</h3>
                  <p className="text-sm opacity-70 mt-1">
                    Choose a lesson from the sidebar to start practicing.
                  </p>
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'rulebook' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <BookOpen className="w-6 h-6 text-amber-600" /> Chess Rulebook
                </h2>
                <p className="text-sm opacity-75 mt-0.5">
                  {canEdit
                    ? 'Teacher Mode enabled — customize explanations, toggle interactive boards, and upload screenshots.'
                    : 'Learn how each piece moves, captures, and wins the game.'}
                </p>
              </div>
              {canEdit && (
                <button
                  onClick={openNewRuleEditor}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold shadow shrink-0"
                >
                  <Plus className="w-4 h-4" /> Add Rule Section
                </button>
              )}
            </div>

            {editingRule && canEdit && (
              <div className={`rounded-2xl border-2 border-amber-500/60 p-5 sm:p-6 space-y-4 ${cardBg}`}>
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-lg">
                    {editingRule.id ? 'Edit Rulebook Section' : 'New Rulebook Section'}
                  </h3>
                  <button
                    onClick={() => setEditingRule(null)}
                    className="p-1.5 rounded-lg hover:bg-stone-200/50 dark:hover:bg-slate-800"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase opacity-70 mb-1">
                      Section Title
                    </label>
                    <input
                      type="text"
                      value={editingRule.title}
                      onChange={(e) => setEditingRule({ ...editingRule, title: e.target.value })}
                      placeholder="e.g. How the Knight Moves"
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-slate-700 bg-transparent text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase opacity-70 mb-1">
                      Interactive Piece Visualizer Board
                    </label>
                    <select
                      value={editingRule.showBoard ? editingRule.pieceKey || '' : ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditingRule({
                          ...editingRule,
                          pieceKey: val || null,
                          showBoard: Boolean(val),
                        });
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-slate-700 bg-transparent text-sm"
                    >
                      <option value="">No mini-board</option>
                      <option value="K">Show King Movement Board</option>
                      <option value="Q">Show Queen Movement Board</option>
                      <option value="R">Show Rook Movement Board</option>
                      <option value="B">Show Bishop Movement Board</option>
                      <option value="N">Show Knight Movement Board</option>
                      <option value="P">Show Pawn Movement Board</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase opacity-70 mb-1">
                    Explanation (supports **bold text** and paragraphs)
                  </label>
                  <textarea
                    rows={5}
                    value={editingRule.content}
                    onChange={(e) => setEditingRule({ ...editingRule, content: e.target.value })}
                    placeholder="Write your custom explanation here..."
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-slate-700 bg-transparent text-sm"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold uppercase opacity-70 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5" /> Screenshots / Diagrams
                    </label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-amber-500/50 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10"
                    >
                      <Upload className="w-3.5 h-3.5" /> Upload Screenshot
                    </button>
                  </div>

                  {(editingRule.images || []).length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {editingRule.images.map((img, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-stone-300 dark:border-slate-700 p-2 space-y-2"
                        >
                          <div className="relative">
                            <img
                              src={img.url}
                              alt="Rule diagram"
                              className="w-full h-40 object-contain rounded-lg bg-black/5"
                            />
                            <button
                              onClick={() =>
                                setEditingRule({
                                  ...editingRule,
                                  images: editingRule.images.filter((_, i) => i !== idx),
                                })
                              }
                              className="absolute top-1 right-1 p-1 rounded-full bg-red-600 text-white shadow"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <input
                            type="text"
                            placeholder="Caption (optional)"
                            value={img.caption || ''}
                            onChange={(e) => {
                              const nextImgs = [...editingRule.images];
                              nextImgs[idx] = { ...nextImgs[idx], caption: e.target.value };
                              setEditingRule({ ...editingRule, images: nextImgs });
                            }}
                            className="w-full px-2 py-1 text-xs rounded border border-stone-300 dark:border-slate-700 bg-transparent"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setEditingRule(null)}
                    className="px-4 py-2 rounded-lg text-sm font-medium border border-stone-300 dark:border-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveRule}
                    className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold shadow"
                  >
                    <Save className="w-4 h-4" /> Save Section
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-5">
              {rules.map((rule, idx) => (
                <article key={rule.id} className={`rounded-2xl border p-5 sm:p-6 ${cardBg}`}>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      {rule.pieceKey && (
                        <div className="w-10 h-10 rounded-xl bg-[#f0d9b5] border border-[#b58863] p-1 shrink-0">
                          <PieceSVG type={rule.pieceKey} />
                        </div>
                      )}
                      <h3 className="text-xl font-bold">{rule.title}</h3>
                    </div>

                    {canEdit && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => moveRuleOrder(idx, -1)}
                          disabled={idx === 0}
                          className="p-1.5 rounded-lg hover:bg-stone-200/50 dark:hover:bg-slate-800 disabled:opacity-30"
                          title="Move Up"
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => moveRuleOrder(idx, 1)}
                          disabled={idx === rules.length - 1}
                          className="p-1.5 rounded-lg hover:bg-stone-200/50 dark:hover:bg-slate-800 disabled:opacity-30"
                          title="Move Down"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setEditingRule(rule)}
                          className="p-1.5 rounded-lg hover:bg-stone-200/50 dark:hover:bg-slate-800 text-amber-600"
                          title="Edit Section"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => confirmDeleteRule(rule)}
                          className="p-1.5 rounded-lg hover:bg-red-500/15 text-red-500"
                          title="Delete Section"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                    <div
                      className={
                        rule.showBoard && rule.pieceKey
                          ? 'md:col-span-7 space-y-4'
                          : 'md:col-span-12 space-y-4'
                      }
                    >
                      <FormattedText text={rule.content} darkMode={darkMode} />

                      {(rule.images || []).length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                          {rule.images.map((img, i) => (
                            <figure
                              key={i}
                              className="rounded-xl overflow-hidden border border-stone-200 dark:border-slate-800 bg-black/5"
                            >
                              <img
                                src={img.url}
                                alt={img.caption || 'Chess screenshot'}
                                className="w-full max-h-72 object-contain"
                              />
                              {img.caption && (
                                <figcaption className="text-xs p-2.5 opacity-80 text-center border-t border-stone-200 dark:border-slate-800">
                                  {img.caption}
                                </figcaption>
                              )}
                            </figure>
                          ))}
                        </div>
                      )}
                    </div>

                    {rule.showBoard && rule.pieceKey && (
                      <div className="md:col-span-5 flex justify-center">
                        <PieceVisualizer pieceKey={rule.pieceKey} />
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'openings' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-amber-600" /> Opening Book
              </h2>
              <p className="text-sm opacity-75 mt-1">
                Browse classic openings, gambits, and traps! Stronger bots also use these exact
                opening lines automatically during Free Play.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {OPENING_BOOK.map((op) => (
                <article
                  key={op.id}
                  onClick={() => {
                    setSelectedOpening(op);
                    setOpeningStep(0);
                  }}
                  className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 cursor-pointer transition-all hover:border-amber-500/70 hover:shadow-md ${cardBg}`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-lg leading-tight">{op.name}</h3>
                        <p className="text-xs opacity-65 mt-0.5">{op.style}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 shrink-0">
                        {op.eco}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className={`px-2 py-0.5 rounded-md font-semibold border ${
                          op.side === 'White'
                            ? 'bg-white text-stone-900 border-stone-300'
                            : 'bg-slate-800 text-white border-slate-700'
                        }`}
                      >
                        For {op.side}
                      </span>
                    </div>

                    <p className="text-sm opacity-80 leading-relaxed">{op.description}</p>
                  </div>

                  <div className="rounded-xl bg-black/5 dark:bg-white/5 border border-stone-200 dark:border-slate-800 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wide opacity-60 mb-1.5">
                      Main Line Moves
                    </p>
                    <p className="text-xs font-mono leading-relaxed">
                      {op.moves.reduce((acc, mv, i) => {
                        if (i % 2 === 0) return `${acc}${acc ? ' ' : ''}${i / 2 + 1}. ${mv}`;
                        return `${acc} ${mv}`;
                      }, '')}
                    </p>
                    <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 mt-2">
                      Click to step through on board →
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'sandbox' && (
          <div className={`w-full rounded-2xl border p-4 sm:p-6 ${cardBg}`}>
            {gameOver && !showGameOverModal && (
              <div className="mb-4 px-4 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-semibold flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-500" />
                  {gameOverHeadline} ({gameOver.reason})
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowGameOverModal(true)}
                    className="px-3 py-1 rounded-lg text-xs font-semibold border border-amber-500/40 hover:bg-amber-500/20"
                  >
                    Show Result
                  </button>
                  <button
                    onClick={() => resetSandbox(playerColor)}
                    className="px-3 py-1 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white"
                  >
                    New Game
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center gap-6">
              {/* BIG CHESSBOARD */}
              <div className="w-full flex justify-center lg:flex-1">
                <ChessBoard
                  board={sandboxBoard}
                  onSquareClick={handleSandboxClick}
                  onMovePiece={(fr, fc, tr, tc) => executeSandboxMove(fr, fc, tr, tc, false)}
                  selectedSquare={sandboxSelected}
                  legalMoves={sandboxLegalMoves}
                  lastMove={sandboxLastMove}
                  checkSquare={sandboxCheckSquare}
                  premove={premove}
                  moveFeedback={lastMoveFeedback}
                  flipped={flipped}
                  turn={vsAi ? playerColor : sandboxTurn}
                  sizeClass="w-full max-w-[min(78vh,680px)]"
                />
              </div>

              {/* SIDE CONTROLS */}
              <div className="w-full lg:w-80 shrink-0 space-y-4">
                <div>
                  <h2
                    className={`text-xl font-bold flex items-center gap-2 ${
                      darkMode ? 'text-slate-100' : 'text-stone-900'
                    }`}
                  >
                    <Gamepad2 className="w-5 h-5 text-amber-600" /> Free Play Sandbox
                  </h2>
                  <p className="text-sm opacity-75 mt-1">
                    {vsAi
                      ? selectedBot
                        ? `Playing vs. ${selectedBot.emoji} ${selectedBot.name} (~${selectedBot.elo} Elo)`
                        : aiElo <= 100
                        ? 'Playing vs. Random Bot (~100 Elo) — purely random legal moves!'
                        : `Playing vs. Stockfish (~${aiElo} Elo)`
                      : 'Play a live 2-player game with full legal move highlighting.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                    {sandboxTurn === 'w' ? 'White to Move' : 'Black to Move'}
                  </span>
                  {lastMoveFeedback && (
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 ${lastMoveFeedback.pill}`}
                    >
                      <span>{lastMoveFeedback.symbol}</span>
                      <span>{lastMoveFeedback.label}</span>
                    </span>
                  )}
                  {aiThinking && (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-600 text-white animate-pulse">
                      Thinking...
                    </span>
                  )}
                </div>

                {/* CAPTURED PIECES & MATERIAL */}
                <div className="rounded-xl border border-stone-200 dark:border-slate-800 p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs min-h-[20px]">
                    <div className="flex items-center flex-wrap gap-0.5">
                      <span className="font-semibold opacity-60 mr-1">W:</span>
                      {capturedByWhite.map((p, i) => (
                        <div key={i} className="w-4 h-4">
                          <PieceSVG type={p} />
                        </div>
                      ))}
                    </div>
                    {materialDiff > 0 && (
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        +{materialDiff}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-xs min-h-[20px]">
                    <div className="flex items-center flex-wrap gap-0.5">
                      <span className="font-semibold opacity-60 mr-1">B:</span>
                      {capturedByBlack.map((p, i) => (
                        <div key={i} className="w-4 h-4">
                          <PieceSVG type={p} />
                        </div>
                      ))}
                    </div>
                    {materialDiff < 0 && (
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        +{Math.abs(materialDiff)}
                      </span>
                    )}
                  </div>
                </div>

                {/* MOVE HISTORY */}
                <div className="rounded-xl border border-stone-200 dark:border-slate-800 overflow-hidden">
                  <div className="px-3 py-2 border-b border-stone-200 dark:border-slate-800 flex items-center gap-1.5 text-xs font-semibold opacity-75">
                    <History className="w-3.5 h-3.5" /> Move History
                  </div>
                  <div className="max-h-36 overflow-y-auto p-2 space-y-1 text-xs font-mono">
                    {movePairs.length === 0 ? (
                      <p className="text-center opacity-50 py-2 font-sans">No moves yet</p>
                    ) : (
                      movePairs.map((pair) => (
                        <div
                          key={pair.num}
                          className="grid grid-cols-7 gap-1 px-1.5 py-0.5 rounded hover:bg-amber-500/10"
                        >
                          <span className="opacity-50">{pair.num}.</span>
                          <span className="col-span-3 font-medium">{pair.white}</span>
                          <span className="col-span-3 font-medium">{pair.black}</span>
                        </div>
                      ))
                    )}
                    <div ref={moveListEndRef} />
                  </div>
                </div>

                <div className="rounded-xl border border-stone-200 dark:border-slate-800 p-4 space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setVsAi(true)}
                      className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                        vsAi
                          ? 'bg-amber-600 text-white border-amber-600'
                          : 'border-stone-300 dark:border-slate-700'
                      }`}
                    >
                      <Bot className="w-3.5 h-3.5" /> vs. AI
                    </button>
                    <button
                      onClick={() => {
                        setVsAi(false);
                        setAiThinking(false);
                      }}
                      className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                        !vsAi
                          ? 'bg-amber-600 text-white border-amber-600'
                          : 'border-stone-300 dark:border-slate-700'
                      }`}
                    >
                      <Users className="w-3.5 h-3.5" /> 2 Players
                    </button>
                  </div>

                  {vsAi && (
                    <>
                      <div className="flex gap-2">
                        <button
                          onClick={() => resetSandbox('w')}
                          className={`flex-1 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                            playerColor === 'w'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'border-stone-300 dark:border-slate-700'
                          }`}
                        >
                          Play White
                        </button>
                        <button
                          onClick={() => resetSandbox('b')}
                          className={`flex-1 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                            playerColor === 'b'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'border-stone-300 dark:border-slate-700'
                          }`}
                        >
                          Play Black
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs font-semibold">
                          <label htmlFor="elo-slider">Strength (Elo)</label>
                          <span>{aiElo <= 100 ? '100 (Random)' : aiElo}</span>
                        </div>
                        <input
                          id="elo-slider"
                          type="range"
                          min={100}
                          max={2800}
                          step={50}
                          value={aiElo}
                          onChange={(e) => {
                            setAiElo(Number(e.target.value));
                            setSelectedBot(null);
                          }}
                          className="w-full accent-amber-600 cursor-pointer"
                        />
                        <button
                          type="button"
                          onClick={() => setShowBotMenu(true)}
                          className="w-full mt-2 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 transition-colors"
                        >
                          <Bot className="w-3.5 h-3.5" />
                          {selectedBot
                            ? `Bot: ${selectedBot.emoji} ${selectedBot.name}`
                            : 'Choose Bot'}
                        </button>
                      </div>
                    </>
                  )}

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={handleUndo}
                      disabled={sandboxSnapshots.length === 0 || aiThinking}
                      className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-stone-300 dark:border-slate-700 hover:bg-stone-100 dark:hover:bg-slate-800 disabled:opacity-40"
                    >
                      <Undo2 className="w-3.5 h-3.5" /> Undo
                    </button>
                    <button
                      onClick={() => setFlipped((f) => !f)}
                      className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-stone-300 dark:border-slate-700 hover:bg-stone-100 dark:hover:bg-slate-800"
                    >
                      <Repeat2 className="w-3.5 h-3.5" /> Flip Board
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={handleResign}
                      disabled={Boolean(gameOver) || sandboxHistory.length === 0}
                      className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-red-500/40 text-red-600 dark:text-red-400 hover:bg-red-500/10 disabled:opacity-40"
                    >
                      <Flag className="w-3.5 h-3.5" /> Resign
                    </button>
                    <button
                      onClick={() => resetSandbox(playerColor)}
                      className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-stone-300 dark:border-slate-700 hover:bg-stone-100 dark:hover:bg-slate-800"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset Game
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* BOT SELECTION MENU MODAL */}
      {selectedOpening && openingPositions.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div
            className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl space-y-4 ${cardBg}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-lg leading-tight">{selectedOpening.name}</h3>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                    {selectedOpening.eco}
                  </span>
                </div>
                <p className="text-xs opacity-70 mt-1">{selectedOpening.description}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOpening(null)}
                className="p-1.5 rounded-lg hover:bg-stone-200/50 dark:hover:bg-slate-800 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col items-center gap-3">
              <ChessBoard
                board={openingPositions[openingStep]?.board || parseFEN(STANDARD_FEN).board}
                lastMove={openingPositions[openingStep]?.lastMove || null}
                interactive={false}
                sizeClass="w-full max-w-[360px]"
              />

              <div className="w-full flex items-center justify-between text-xs px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-stone-200 dark:border-slate-800">
                <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                  {openingPositions[openingStep]?.moveText}
                </span>
                <span className="opacity-65">
                  Step {openingStep} / {openingPositions.length - 1}
                </span>
              </div>

              <div className="w-full flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOpeningStep(0)}
                  disabled={openingStep === 0}
                  className="px-3 py-2 rounded-xl text-xs font-semibold border border-stone-300 dark:border-slate-700 hover:bg-stone-100 dark:hover:bg-slate-800 disabled:opacity-40"
                >
                  Restart
                </button>
                <button
                  type="button"
                  onClick={() => setOpeningStep((s) => Math.max(0, s - 1))}
                  disabled={openingStep === 0}
                  className="flex-1 py-2 rounded-xl text-xs font-semibold border border-stone-300 dark:border-slate-700 hover:bg-stone-100 dark:hover:bg-slate-800 disabled:opacity-40"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setOpeningStep((s) => Math.min(openingPositions.length - 1, s + 1))
                  }
                  disabled={openingStep >= openingPositions.length - 1}
                  className="flex-1 py-2 rounded-xl text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white shadow disabled:opacity-40"
                >
                  {openingStep >= openingPositions.length - 1 ? 'Done!' : 'Continue'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showBotMenu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div
            className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl space-y-4 ${cardBg}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <h3 className="font-bold text-lg leading-tight">Choose a Bot</h3>
                  <p className="text-xs opacity-70">Pick an opponent with a unique playstyle.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowBotMenu(false)}
                className="p-1.5 rounded-lg hover:bg-stone-200/50 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
              {BOT_PROFILES.map((bot) => {
                const isActive = selectedBot?.id === bot.id;
                return (
                  <button
                    key={bot.id}
                    type="button"
                    onClick={() => {
                      setSelectedBot(bot);
                      setAiElo(bot.elo);
                      setVsAi(true);
                      setShowBotMenu(false);
                      showToast(`Selected ${bot.emoji} ${bot.name} (${bot.elo} Elo)`);
                    }}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                      isActive
                        ? 'border-amber-500 bg-amber-500/15 ring-1 ring-amber-500/40'
                        : 'border-stone-200 dark:border-slate-800 hover:border-amber-500/50 hover:bg-amber-500/5'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-xl shrink-0">
                      {bot.emoji}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm truncate">{bot.name}</span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 shrink-0">
                          {bot.elo} Elo
                        </span>
                      </div>
                      <p className="text-xs opacity-75 mt-0.5">{bot.tagline}</p>
                      <span className="inline-block mt-1.5 text-[10px] font-semibold uppercase tracking-wide opacity-60">
                        {bot.badge}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* GAME OVER / CHECKMATE MODAL */}
      {gameOver && showGameOverModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div
            className={`w-full max-w-sm rounded-2xl border p-6 shadow-2xl text-center space-y-4 ${cardBg}`}
          >
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center">
              <Trophy className="w-8 h-8 text-amber-500" />
            </div>
            <div>
              <h3 className="text-xl font-bold">{gameOverHeadline}</h3>
              <p className="text-sm opacity-75 mt-1">
                {gameOver.reason} • {gameOver.moves} half-moves
              </p>
            </div>
            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => resetSandbox(playerColor)}
                className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold shadow"
              >
                Play Again
              </button>
              <button
                onClick={() => setShowGameOverModal(false)}
                className="w-full py-2 rounded-xl border border-stone-300 dark:border-slate-700 text-sm font-medium hover:bg-stone-100 dark:hover:bg-slate-800"
              >
                Review Board
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ACCOUNT SIGN IN / SIGN UP MODAL */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <form
            onSubmit={handleAuthSubmit}
            className={`w-full max-w-sm rounded-2xl border p-6 shadow-2xl space-y-4 ${cardBg}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
                  {authMode === 'signup' ? (
                    <UserPlus className="w-5 h-5 text-amber-500" />
                  ) : (
                    <User className="w-5 h-5 text-amber-500" />
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-lg leading-tight">
                    {authMode === 'signup' ? 'Create Account' : 'Sign In'}
                  </h3>
                  <p className="text-xs opacity-70">
                    {authMode === 'signup'
                      ? 'Track your wins and best Elo beaten.'
                      : 'Sign in to view your chess stats.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="p-1.5 rounded-lg hover:bg-stone-200/50 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex rounded-xl p-1 bg-black/5 dark:bg-white/5">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  authMode === 'login' ? 'bg-amber-600 text-white shadow' : 'opacity-70'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setAuthError('');
                }}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  authMode === 'signup' ? 'bg-amber-600 text-white shadow' : 'opacity-70'
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="space-y-3">
              {authMode === 'signup' && (
                <div>
                  <label className="block text-xs font-semibold opacity-75 mb-1">Username</label>
                  <input
                    type="text"
                    value={authUsername}
                    onChange={(e) => setAuthUsername(e.target.value)}
                    placeholder="e.g. MagnusFan"
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold opacity-75 mb-1">Email</label>
                <input
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-75 mb-1">Password</label>
                <input
                  type="password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              {authError && (
                <p className="text-xs font-medium text-red-500 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  <span>{authError}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold shadow transition-colors"
            >
              {authMode === 'signup' ? 'Create Account' : 'Sign In'}
            </button>
          </form>
        </div>
      )}

      {/* PASSWORD MODAL FOR TEACHER EDIT MODE */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <form
            onSubmit={handlePasswordSubmit}
            className={`w-full max-w-sm rounded-2xl border p-6 shadow-2xl space-y-4 ${cardBg}`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
                <Lock className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <h3 className="font-bold text-lg leading-tight">Unlock Edit Mode</h3>
                <p className="text-xs opacity-70">Enter the teacher password to edit.</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="relative">
                <input
                  type={showPasswordText ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (passwordError) setPasswordError('');
                  }}
                  placeholder="Enter password"
                  autoFocus
                  className="w-full pl-3 pr-10 py-2.5 rounded-xl border border-stone-300 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswordText((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
                  title={showPasswordText ? 'Hide password' : 'Show password'}
                >
                  {showPasswordText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {passwordError && (
                <p className="text-xs font-medium text-red-500 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  <span>{passwordError}</span>
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowPasswordModal(false);
                  setPasswordInput('');
                  setPasswordError('');
                  setShowPasswordText(false);
                }}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-stone-300 dark:border-slate-700 hover:bg-stone-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-amber-600 hover:bg-amber-500 text-white shadow"
              >
                Unlock
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className={`w-full max-w-sm rounded-2xl border p-6 shadow-2xl space-y-4 ${cardBg}`}>
            <h3 className="font-bold text-lg">{confirmModal.title}</h3>
            <p className="text-sm opacity-80">{confirmModal.message}</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-stone-300 dark:border-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={confirmModal.onConfirm}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-red-600 hover:bg-red-500 text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50">
          <div
            className={`px-4 py-2.5 rounded-xl shadow-xl text-sm font-medium flex items-center gap-2 border ${
              toast.type === 'error'
                ? 'bg-red-600 text-white border-red-500'
                : toast.type === 'info'
                ? 'bg-amber-600 text-white border-amber-500'
                : 'bg-emerald-600 text-white border-emerald-500'
            }`}
          >
            {toast.type === 'error' ? <Info className="w-4 h-4" /> : <Check className="w-4 h-4" />}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
