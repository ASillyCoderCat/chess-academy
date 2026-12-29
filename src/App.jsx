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
  addDoc,
  updateDoc,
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
} from 'lucide-react';

// ==========================================
// FIREBASE INITIALIZATION
// ==========================================
const firebaseConfig = {
  apiKey: 'AIzaSyB3riV8VQRTv2Phs9luYvwp09FSeEpqAhY',
  authDomain: 'chess-academy-5f41f.firebaseapp.com',
  projectId: 'chess-academy-5f41f',
  storageBucket: 'chess-academy-5f41f.firebasestorage.app',
  messagingSenderId: '564477337710',
  appId: '1:564477337710:web:71e5c5e6c0fecbc58c067f',
  measurementId: 'G-JWMKWQ6YSD',
};

const hasFirebaseConfig = Boolean(firebaseConfig && firebaseConfig.apiKey);
const app = hasFirebaseConfig ? initializeApp(firebaseConfig) : null;
const auth = app ? getAuth(app) : null;
const db = app ? getFirestore(app) : null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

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

function getLegalMoves(board, r, c) {
  const piece = board[r][c];
  if (!piece) return [];
  const color = getPieceColor(piece);
  const pseudo = getPseudoLegalMoves(board, r, c);
  return pseudo.filter((m) => {
    const test = cloneBoard(board);
    test[m.r][m.c] = piece;
    test[r][c] = null;
    return !isKingInCheck(test, color);
  });
}

function hasAnyLegalMoves(board, color) {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (getPieceColor(board[r][c]) === color) {
        if (getLegalMoves(board, r, c).length > 0) return true;
      }
    }
  }
  return false;
}

function uciToCoords(uci) {
  if (!uci || uci.length < 4) return null;
  const fc = FILES.indexOf(uci[0]);
  const fr = 8 - parseInt(uci[1], 10);
  const tc = FILES.indexOf(uci[2]);
  const tr = 8 - parseInt(uci[3], 10);
  if (fc < 0 || tc < 0 || fr < 0 || fr > 7 || tr < 0 || tr > 7) return null;
  return { fr, fc, tr, tc };
}

// ==========================================
// STOCKFISH WEB WORKER HOOK
// ==========================================
function useStockfish() {
  const workerRef = useRef(null);
  const pendingResolverRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let worker = null;
    try {
      worker = new Worker(`${import.meta.env.BASE_URL}stockfish-19-lite-single.js`);
      workerRef.current = worker;

      worker.onmessage = (event) => {
        const line = typeof event.data === 'string' ? event.data : event.data?.data;
        if (!line) return;

        if (line === 'uciok') {
          setReady(true);
        }

        if (line.startsWith('bestmove') && pendingResolverRef.current) {
          const bestMove = line.split(' ')[1];
          const resolve = pendingResolverRef.current;
          pendingResolverRef.current = null;
          resolve(bestMove);
        }
      };

      worker.onerror = (err) => {
        console.error('Stockfish Worker error:', err);
        if (pendingResolverRef.current) {
          const resolve = pendingResolverRef.current;
          pendingResolverRef.current = null;
          resolve(null);
        }
      };

      worker.postMessage('uci');
    } catch (err) {
      console.error('Failed to start Stockfish Worker:', err);
    }

    return () => {
      if (pendingResolverRef.current) {
        pendingResolverRef.current(null);
        pendingResolverRef.current = null;
      }
      if (worker) worker.terminate();
      workerRef.current = null;
    };
  }, []);

  const requestMove = useCallback((fen, elo = 1500) => {
    const worker = workerRef.current;
    if (!worker) return Promise.resolve(null);

    if (pendingResolverRef.current) {
      pendingResolverRef.current(null);
      pendingResolverRef.current = null;
    }

    return new Promise((resolve) => {
      pendingResolverRef.current = resolve;

      const clampedElo = Math.max(600, Math.min(2800, Number(elo) || 1500));
      worker.postMessage('stop');

      if (clampedElo >= 1320) {
        worker.postMessage('setoption name UCI_LimitStrength value true');
        worker.postMessage(`setoption name UCI_Elo value ${clampedElo}`);
        worker.postMessage(`position fen ${fen}`);
        worker.postMessage('go movetime 450');
      } else {
        // Beginner floor workaround (< 1320 Elo)
        const skill = Math.max(0, Math.min(5, Math.round(((clampedElo - 600) / 720) * 5)));
        const depth = clampedElo < 900 ? 1 : 2;
        worker.postMessage('setoption name UCI_LimitStrength value false');
        worker.postMessage(`setoption name Skill Level value ${skill}`);
        worker.postMessage(`position fen ${fen}`);
        worker.postMessage(`go depth ${depth}`);
      }
    });
  }, []);

  return { ready, requestMove };
}

// ==========================================
// STARTER CONTENT (Pre-populated if empty)
// ==========================================
const STARTER_SCENARIOS = [
  {
    title: "Knight's Fork Lesson",
    description:
      'White to move! Use your Knight to attack BOTH the Black King and the Black Rook at the same time.',
    fen: '4k3/8/8/8/8/4N3/8/4K2r w - - 0 1',
    turn: 'w',
    hint: 'Look for a square where the Knight gives check to the King on e8 and also reaches the Rook—move the Knight to c7 or f6!',
    order: 1,
  },
  {
    title: 'Back Rank Mate',
    description:
      'Black’s King is trapped behind its own pawns. Deliver checkmate in one move with your Rook!',
    fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',
    turn: 'w',
    hint: 'Slide your White Rook straight up the a-file to the 8th rank (a8).',
    order: 2,
  },
  {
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
    title: 'How the King Moves',
    pieceKey: 'K',
    showBoard: true,
    content:
      'The **King** is the most important piece on the board. It can move **one square in any direction**—horizontally, vertically, or diagonally.\n\nIf the King is attacked, it is in **Check**. You must immediately get out of check by moving the King, blocking the attack, or capturing the attacking piece.',
    images: [],
    order: 1,
  },
  {
    title: 'How the Queen Moves',
    pieceKey: 'Q',
    showBoard: true,
    content:
      'The **Queen** is the most powerful piece in chess. She combines the powers of a Rook and a Bishop, moving **any number of squares** in a straight line—horizontally, vertically, or diagonally.',
    images: [],
    order: 2,
  },
  {
    title: 'How the Rook Moves',
    pieceKey: 'R',
    showBoard: true,
    content:
      'The **Rook** moves in straight lines **horizontally or vertically** across as many open squares as you like. Rooks are especially powerful on open files and ranks!',
    images: [],
    order: 3,
  },
  {
    title: 'How the Bishop Moves',
    pieceKey: 'B',
    showBoard: true,
    content:
      'The **Bishop** moves **diagonally** any number of squares. Notice that a Bishop always stays on the same color square it started on for the entire game!',
    images: [],
    order: 4,
  },
  {
    title: 'How the Knight Moves',
    pieceKey: 'N',
    showBoard: true,
    content:
      'The **Knight** moves in an **L-shape**: two squares in one direction and then one square perpendicular to that direction.\n\nIt is the **only piece that can jump** over other pieces!',
    images: [],
    order: 5,
  },
  {
    title: 'How the Pawn Moves',
    pieceKey: 'P',
    showBoard: true,
    content:
      'Pawns move **straight forward one square** at a time (or **two squares** on their very first move). Unlike all other pieces, pawns **capture diagonally** one square forward.\n\nWhen a pawn reaches the opposite end of the board, it **promotes** into a Queen, Rook, Bishop, or Knight!',
    images: [],
    order: 6,
  },
  {
    title: 'Special Moves: Castling & En Passant',
    pieceKey: null,
    showBoard: false,
    content:
      '**Castling**: Once per game, if your King and Rook have not moved and the squares between them are empty and safe from check, your King can move two squares toward the Rook, and the Rook jumps right next to it.\n\n**En Passant**: If an enemy pawn moves two squares forward from its start and lands directly beside your pawn, you may capture it diagonally as if it had only moved one square (only on the very next turn!).',
    images: [],
    order: 7,
  },
  {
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
// IMAGE COMPRESSION HELPER (Client-side)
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
// SIMPLE MARKDOWN RENDERER (Bold + Newlines)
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
// INTERACTIVE CHESSBOARD COMPONENT
// ==========================================
function ChessBoard({
  board,
  onSquareClick,
  selectedSquare,
  legalMoves = [],
  lastMove = null,
  checkSquare = null,
  interactive = true,
  onMovePiece,
  turn = null,
  sizeClass = 'w-full max-w-[520px]',
  showCoords = true,
}) {
  const dragFromRef = useRef(null);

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

  return (
    <div
      className={`${sizeClass} aspect-square rounded-xl overflow-hidden shadow-2xl border-4 border-[#5c4028] select-none grid grid-cols-8 grid-rows-8`}
    >
      {board.map((row, r) =>
        row.map((piece, c) => {
          const isLight = (r + c) % 2 === 0;
          const isSelected = selectedSquare && selectedSquare.r === r && selectedSquare.c === c;
          const moveHint = legalMoves.find((m) => m.r === r && m.c === c);
          const isLastFrom = lastMove && lastMove.from.r === r && lastMove.from.c === c;
          const isLastTo = lastMove && lastMove.to.r === r && lastMove.to.c === c;
          const isCheck = checkSquare && checkSquare.r === r && checkSquare.c === c;

          let bg = isLight ? '#f0d9b5' : '#b58863';
          if (isLastFrom || isLastTo) {
            bg = isLight ? '#cdd26a' : '#aaa23a';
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
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(r, c, e)}
              style={{ backgroundColor: bg }}
              className="relative flex items-center justify-center cursor-pointer transition-colors duration-100"
            >
              {showCoords && c === 0 && (
                <span
                  className={`absolute top-0.5 left-1 text-[10px] font-bold pointer-events-none ${
                    isLight ? 'text-[#b58863]' : 'text-[#f0d9b5]'
                  }`}
                >
                  {8 - r}
                </span>
              )}
              {showCoords && r === 7 && (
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
                  className={`w-[84%] h-[84%] flex items-center justify-center z-20 transition-transform ${
                    interactive && (!turn || getPieceColor(piece) === turn)
                      ? 'cursor-grab active:cursor-grabbing active:scale-110'
                      : 'cursor-default'
                  }`}
                >
                  <PieceSVG type={piece} />
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

// ==========================================
// PIECE MOVEMENT VISUALIZER (Mini-board for Rulebook)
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
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  // Admin / Teacher password-protected Edit Mode
  const [isEditUnlocked, setIsEditUnlocked] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPasswordText, setShowPasswordText] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  // Navigation & Theme
  const [activeTab, setActiveTab] = useState('scenarios');
  const [darkMode, setDarkMode] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);

  // Firestore data
  const [scenarios, setScenarios] = useState([]);
  const [rules, setRules] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  // Scenario Trainer State
  const [selectedScenarioId, setSelectedScenarioId] = useState(null);
  const [playBoard, setPlayBoard] = useState(() => parseFEN(STANDARD_FEN).board);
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

  // Sandbox State + Stockfish AI
  const [sandboxBoard, setSandboxBoard] = useState(() => parseFEN(STANDARD_FEN).board);
  const [sandboxTurn, setSandboxTurn] = useState('w');
  const [sandboxSelected, setSandboxSelected] = useState(null);
  const [sandboxLastMove, setSandboxLastMove] = useState(null);
  const [vsAi, setVsAi] = useState(true);
  const [playerColor, setPlayerColor] = useState('w');
  const [aiElo, setAiElo] = useState(1400);
  const [aiThinking, setAiThinking] = useState(false);

  const { ready: stockfishReady, requestMove: requestStockfishMove } = useStockfish();

  const canEdit = isEditUnlocked;

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  const loadLocalFallback = useCallback(() => {
    setScenarios(STARTER_SCENARIOS.map((s, i) => ({ ...s, id: `local-s-${i}` })));
    setSelectedScenarioId((prev) => prev || 'local-s-0');
    setRules(STARTER_RULES.map((r, i) => ({ ...r, id: `local-r-${i}` })));
    setLoadingData(false);
  }, []);

  // Authenticate on mount with safe fallback
  useEffect(() => {
    if (!auth) {
      loadLocalFallback();
      setAuthReady(true);
      return;
    }

    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth error, using local fallback:', err);
        loadLocalFallback();
      } finally {
        setAuthReady(true);
      }
    };

    initAuth();
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsub();
  }, [loadLocalFallback]);

  // Fetch Firestore Data with safe fallback
  useEffect(() => {
    if (!user || !db) return;

    const scenariosRef = collection(db, 'artifacts', appId, 'public', 'data', 'scenarios');
    const unsubScenarios = onSnapshot(
      scenariosRef,
      async (snap) => {
        if (snap.empty) {
          try {
            for (const s of STARTER_SCENARIOS) {
              await addDoc(scenariosRef, { ...s, createdAt: Date.now() });
            }
          } catch (e) {
            console.error('Seed scenarios error:', e);
            loadLocalFallback();
          }
          return;
        }
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
        setScenarios(list);
        setSelectedScenarioId((prev) => prev || list[0]?.id || null);
        setLoadingData(false);
      },
      (err) => {
        console.error('Scenarios listener error, using local fallback:', err);
        loadLocalFallback();
      }
    );

    const rulesRef = collection(db, 'artifacts', appId, 'public', 'data', 'rulebook');
    const unsubRules = onSnapshot(
      rulesRef,
      async (snap) => {
        if (snap.empty) {
          try {
            for (const r of STARTER_RULES) {
              await addDoc(rulesRef, { ...r, createdAt: Date.now() });
            }
          } catch (e) {
            console.error('Seed rules error:', e);
          }
          return;
        }
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
        setRules(list);
      },
      (err) => {
        console.error('Rules listener error:', err);
      }
    );

    return () => {
      unsubScenarios();
      unsubRules();
    };
  }, [user, loadLocalFallback]);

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
  // SANDBOX MOVE LOGIC + STOCKFISH AI
  // ==========================================
  const aiColor = playerColor === 'w' ? 'b' : 'w';
  const isPlayerTurnInSandbox = !vsAi || sandboxTurn === playerColor;

  const sandboxLegalMoves = useMemo(() => {
    if (!sandboxSelected || !isPlayerTurnInSandbox) return [];
    const piece = sandboxBoard[sandboxSelected.r]?.[sandboxSelected.c];
    if (!piece || getPieceColor(piece) !== sandboxTurn) return [];
    return getLegalMoves(sandboxBoard, sandboxSelected.r, sandboxSelected.c);
  }, [sandboxBoard, sandboxSelected, sandboxTurn, isPlayerTurnInSandbox]);

  const executeSandboxMove = useCallback(
    (fr, fc, tr, tc, allowAiTurn = false) => {
      const piece = sandboxBoard[fr][fc];
      if (!piece || getPieceColor(piece) !== sandboxTurn) return false;
      if (!allowAiTurn && vsAi && sandboxTurn !== playerColor) return false;

      const legal = getLegalMoves(sandboxBoard, fr, fc);
      if (!legal.some((m) => m.r === tr && m.c === tc)) return false;

      const next = cloneBoard(sandboxBoard);
      let moved = piece;
      if (piece === 'P' && tr === 0) moved = 'Q';
      if (piece === 'p' && tr === 7) moved = 'q';
      next[tr][tc] = moved;
      next[fr][fc] = null;

      setSandboxBoard(next);
      setSandboxLastMove({ from: { r: fr, c: fc }, to: { r: tr, c: tc } });
      setSandboxSelected(null);

      const nextTurn = sandboxTurn === 'w' ? 'b' : 'w';
      setSandboxTurn(nextTurn);

      if (isKingInCheck(next, nextTurn) && !hasAnyLegalMoves(next, nextTurn)) {
        showToast(`Checkmate! ${sandboxTurn === 'w' ? 'White' : 'Black'} wins!`);
      } else if (isKingInCheck(next, nextTurn)) {
        showToast(`${nextTurn === 'w' ? 'White' : 'Black'} is in Check!`, 'info');
      }
      return true;
    },
    [sandboxBoard, sandboxTurn, vsAi, playerColor, showToast]
  );

  const handleSandboxClick = (r, c, isDragStart = false) => {
    if (!isPlayerTurnInSandbox || aiThinking) return;
    const p = sandboxBoard[r][c];
    if (sandboxSelected && !isDragStart) {
      const legal = getLegalMoves(sandboxBoard, sandboxSelected.r, sandboxSelected.c);
      if (legal.some((m) => m.r === r && m.c === c)) {
        executeSandboxMove(sandboxSelected.r, sandboxSelected.c, r, c, false);
        return;
      }
    }
    if (p && getPieceColor(p) === sandboxTurn) setSandboxSelected({ r, c });
    else setSandboxSelected(null);
  };

  useEffect(() => {
    if (activeTab !== 'sandbox' || !vsAi || sandboxTurn !== aiColor) return;
    if (!hasAnyLegalMoves(sandboxBoard, aiColor)) return;

    let cancelled = false;
    setAiThinking(true);

    const fen = boardToFEN(sandboxBoard, aiColor);
    requestStockfishMove(fen, aiElo).then((bestMove) => {
      if (cancelled) return;
      setAiThinking(false);

      const coords = uciToCoords(bestMove);
      if (coords) {
        const applied = executeSandboxMove(coords.fr, coords.fc, coords.tr, coords.tc, true);
        if (applied) return;
      }

      // Fallback legal move if Stockfish returns a move outside simplified rules
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (getPieceColor(sandboxBoard[r][c]) === aiColor) {
            const moves = getLegalMoves(sandboxBoard, r, c);
            if (moves.length > 0) {
              const chosen = moves[Math.floor(Math.random() * moves.length)];
              executeSandboxMove(r, c, chosen.r, chosen.c, true);
              return;
            }
          }
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [
    activeTab,
    vsAi,
    sandboxTurn,
    aiColor,
    sandboxBoard,
    aiElo,
    requestStockfishMove,
    executeSandboxMove,
  ]);

  const resetSandbox = (nextPlayerColor = playerColor) => {
    setSandboxBoard(parseFEN(STANDARD_FEN).board);
    setSandboxTurn('w');
    setSandboxSelected(null);
    setSandboxLastMove(null);
    setAiThinking(false);
    setPlayerColor(nextPlayerColor);
    showToast('Sandbox reset to starting position.');
  };

  // ==========================================
  // TEACHER SCENARIO EDITOR ACTIONS
  // ==========================================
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
    try {
      if (db && editingScenario.id && !String(editingScenario.id).startsWith('local-')) {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'scenarios', editingScenario.id), payload);
        showToast('Scenario updated!');
      } else if (db) {
        const ref = await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'scenarios'), payload);
        setSelectedScenarioId(ref.id);
        showToast('New scenario created!');
      } else {
        const localId = editingScenario.id || `local-s-${Date.now()}`;
        setScenarios((prev) =>
          editingScenario.id
            ? prev.map((s) => (s.id === editingScenario.id ? { ...s, ...payload, id: localId } : s))
            : [...prev, { ...payload, id: localId }]
        );
        setSelectedScenarioId(localId);
        showToast('Scenario saved locally.');
      }
      setEditingScenario(null);
    } catch (err) {
      console.error(err);
      showToast('Failed to save scenario.', 'error');
    }
  };

  const confirmDeleteScenario = (s) => {
    setConfirmModal({
      title: 'Delete Scenario',
      message: `Are you sure you want to permanently delete "${s.title}"?`,
      onConfirm: async () => {
        try {
          if (db && !String(s.id).startsWith('local-')) {
            await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'scenarios', s.id));
          } else {
            setScenarios((prev) => prev.filter((item) => item.id !== s.id));
          }
          if (selectedScenarioId === s.id) setSelectedScenarioId(null);
          showToast('Scenario deleted.');
        } catch (err) {
          console.error(err);
          showToast('Failed to delete scenario.', 'error');
        }
        setConfirmModal(null);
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
    try {
      if (db && editingRule.id && !String(editingRule.id).startsWith('local-')) {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'rulebook', editingRule.id), payload);
        showToast('Rulebook section saved!');
      } else if (db) {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'rulebook'), payload);
        showToast('New rulebook section added!');
      } else {
        const localId = editingRule.id || `local-r-${Date.now()}`;
        setRules((prev) =>
          editingRule.id
            ? prev.map((r) => (r.id === editingRule.id ? { ...r, ...payload, id: localId } : r))
            : [...prev, { ...payload, id: localId }]
        );
        showToast('Rulebook section saved locally.');
      }
      setEditingRule(null);
    } catch (err) {
      console.error(err);
      showToast('Failed to save rulebook section (check image sizes).', 'error');
    }
  };

  const moveRuleOrder = async (index, dir) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= rules.length) return;
    const a = rules[index];
    const b = rules[targetIdx];
    try {
      if (db && !String(a.id).startsWith('local-') && !String(b.id).startsWith('local-')) {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'rulebook', a.id), {
          order: b.order ?? targetIdx + 1,
        });
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'rulebook', b.id), {
          order: a.order ?? index + 1,
        });
      } else {
        setRules((prev) => {
          const copy = [...prev];
          [copy[index], copy[targetIdx]] = [copy[targetIdx], copy[index]];
          return copy;
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const confirmDeleteRule = (r) => {
    setConfirmModal({
      title: 'Delete Rulebook Section',
      message: `Are you sure you want to delete "${r.title}"?`,
      onConfirm: async () => {
        try {
          if (db && !String(r.id).startsWith('local-')) {
            await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'rulebook', r.id));
          } else {
            setRules((prev) => prev.filter((item) => item.id !== r.id));
          }
          showToast('Rulebook section removed.');
        } catch (err) {
          console.error(err);
          showToast('Failed to delete section.', 'error');
        }
        setConfirmModal(null);
      },
    });
  };

  // ==========================================
  // THEME CLASSES
  // ==========================================
  const bgMain = darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#f6f1e7] text-stone-900';
  const cardBg = darkMode
    ? 'bg-slate-900 border-slate-800 shadow-lg'
    : 'bg-white border-[#e5d9c3] shadow-sm';
  const sidebarBg = darkMode
    ? 'bg-slate-900/95 border-slate-800'
    : 'bg-[#2c241b] text-stone-100 border-[#3d3124]';

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#2c241b] text-amber-100">
        <div className="flex flex-col items-center gap-3 animate-pulse">
          <Crown className="w-12 h-12 text-amber-400" />
          <p className="font-medium tracking-wide">Loading Chess Academy...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col ${bgMain} transition-colors duration-200`}>
      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 border-b border-[#3d3124] bg-[#211b14] text-stone-100 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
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
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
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
                {loadingData ? (
                  <p className="text-sm text-stone-400 p-4 text-center">Loading scenarios...</p>
                ) : scenarios.length === 0 ? (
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

        {activeTab === 'sandbox' && (
          <div className={`max-w-3xl mx-auto rounded-2xl border p-5 sm:p-6 space-y-5 ${cardBg}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Gamepad2 className="w-5 h-5 text-amber-600" /> Free Play Sandbox
                </h2>
                <p className="text-sm opacity-75">
                  {vsAi
                    ? `Playing vs. Stockfish (~${aiElo} Elo) • Engine ${
                        stockfishReady ? 'ready' : 'starting...'
                      }`
                    : 'Play a live 2-player game with full legal move highlighting.'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {aiThinking && (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-600 text-white animate-pulse">
                    Stockfish thinking...
                  </span>
                )}
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                  {sandboxTurn === 'w' ? 'White to Move' : 'Black to Move'}
                </span>
                <button
                  onClick={() => resetSandbox(playerColor)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-stone-300 dark:border-slate-700 hover:bg-stone-100 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset Game
                </button>
              </div>
            </div>

            {/* AI CONTROLS */}
            <div className="rounded-xl border border-stone-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setVsAi(true)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    vsAi
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'border-stone-300 dark:border-slate-700'
                  }`}
                >
                  <Bot className="w-3.5 h-3.5" /> vs. Stockfish
                </button>
                <button
                  onClick={() => {
                    setVsAi(false);
                    setAiThinking(false);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    !vsAi
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'border-stone-300 dark:border-slate-700'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" /> 2 Players
                </button>

                {vsAi && (
                  <div className="flex items-center gap-1 ml-1">
                    <button
                      onClick={() => resetSandbox('w')}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border ${
                        playerColor === 'w'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'border-stone-300 dark:border-slate-700'
                      }`}
                    >
                      Play White
                    </button>
                    <button
                      onClick={() => resetSandbox('b')}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border ${
                        playerColor === 'b'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'border-stone-300 dark:border-slate-700'
                      }`}
                    >
                      Play Black
                    </button>
                  </div>
                )}
              </div>

              {vsAi && (
                <div className="flex items-center gap-3 min-w-[210px]">
                  <label htmlFor="elo-slider" className="text-xs font-semibold whitespace-nowrap">
                    Elo: {aiElo}
                  </label>
                  <input
                    id="elo-slider"
                    type="range"
                    min={600}
                    max={2800}
                    step={50}
                    value={aiElo}
                    onChange={(e) => setAiElo(Number(e.target.value))}
                    className="w-full accent-amber-600 cursor-pointer"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-center">
              <ChessBoard
                board={sandboxBoard}
                onSquareClick={handleSandboxClick}
                onMovePiece={(fr, fc, tr, tc) => executeSandboxMove(fr, fc, tr, tc, false)}
                selectedSquare={sandboxSelected}
                legalMoves={sandboxLegalMoves}
                lastMove={sandboxLastMove}
                turn={vsAi ? playerColor : sandboxTurn}
              />
            </div>
          </div>
        )}
      </main>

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
