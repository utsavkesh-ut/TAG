import React, { useState, useEffect, useReducer, useMemo, createContext } from "react";
import PropTypes from "prop-types";
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from "react-router-dom";

// ─── CONTEXT & GLOBAL STATE ───────────────────────────────────────────────────
const TeamContext = createContext(null);

const initialPlayers = [
  { id: 1, name: "Deadpool", role: "Fragger", kills: 342, matches: 48, status: "Active", avatar: "DE", color: "#ff4d4d" },
  { id: 2, name: "Aloo", role: "IGL", kills: 289, matches: 45, status: "Active", avatar: "AL", color: "#4daaff" },
  { id: 3, name: "Wroth", role: "Fragger", kills: 401, matches: 50, status: "Active", avatar: "WR", color: "#ffd700" },
  { id: 4, name: "Nerf", role: "Support", kills: 198, matches: 42, status: "Benched", avatar: "NE", color: "#a855f7" },
  { id: 5, name: "Paradox", role: "Rusher", kills: 356, matches: 47, status: "Active", avatar: "PA", color: "#22d3ee" },
];

const initialMatches = [
  { id: 1, match: "Match #48", kills: 24, rank: 1, survival: "28:42", result: "WWCD" },
  { id: 2, match: "Match #47", kills: 17, rank: 3, survival: "22:15", result: "Win" },
  { id: 3, match: "Match #46", kills: 8,  rank: 9, survival: "14:33", result: "Loss" },
  { id: 4, match: "Match #45", kills: 21, rank: 2, survival: "26:01", result: "Win" },
  { id: 5, match: "Match #44", kills: 5,  rank: 14, survival: "09:47", result: "Loss" },
  { id: 6, match: "Match #43", kills: 19, rank: 4, survival: "24:52", result: "Win" },
  { id: 7, match: "Match #42", kills: 12, rank: 7, survival: "18:20", result: "Loss" },
  { id: 8, match: "Match #41", kills: 28, rank: 1, survival: "30:00", result: "WWCD" },
];

function teamReducer(state, action) {
  switch (action.type) {
    case "ADD_PLAYER":
      return { ...state, players: [...state.players, buildPlayer(action.payload)] };
    case "REMOVE_PLAYER":
      return { ...state, players: state.players.filter(p => p.id !== action.payload) };
    case "UPDATE_PLAYER_STATS":
      return {
        ...state,
        players: state.players.map(p => p.id === action.payload.id ? { ...p, kills: action.payload.kills, matches: action.payload.matches } : p)
      };
    case "ADD_MATCH":
      return { ...state, matches: [...state.matches, { ...action.payload, id: Date.now() }] };
    default:
      return state;
    }
}

function buildPlayer(payload) {
  return {
    ...payload,
    id: Date.now(),
    avatar: payload.name.slice(0, 2).toUpperCase(),
    color: `hsl(${Math.random() * 360},70%,60%)`
  };
}

// ─── CLASS COMPONENT EXAMPLE (Component API, Constructors) ──────────────────
class WelcomeBanner extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      message: `Welcome to ${props.teamName}!`,
      showAnimation: false
    };
    console.log('WelcomeBanner constructor called');
  }

  componentDidMount() {
    console.log('WelcomeBanner mounted');
    setTimeout(() => {
      this.setState({ showAnimation: true });
    }, 500);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.teamName !== this.props.teamName) {
      this.setState({ message: `Welcome to ${this.props.teamName}!` });
    }
  }

  componentWillUnmount() {
    console.log('WelcomeBanner will unmount');
  }

  render() {
    const { teamName, playerCount } = this.props;
    const { message, showAnimation } = this.state;

    return (
      <div style={{
        background: "linear-gradient(135deg, #0f0f0f 0%, #1a1400 50%, #0f0f0f 100%)",
        border: "1px solid #ffd70033", borderRadius: "20px", padding: "48px 40px",
        marginBottom: "32px", position: "relative", overflow: "hidden",
        transform: showAnimation ? "scale(1)" : "scale(0.95)",
        opacity: showAnimation ? 1 : 0,
        transition: "all 0.5s ease"
      }}>
        <div style={{ position: "absolute", top: "-60px", right: "-60px", width: "300px", height: "300px", background: "radial-gradient(circle, #ffd70015, transparent)", borderRadius: "50%" }} />
        <div style={{ position: "absolute", bottom: "-40px", left: "30%", width: "200px", height: "200px", background: "radial-gradient(circle, #ff4d4d10, transparent)", borderRadius: "50%" }} />
        <div style={{ fontSize: "11px", color: "#ffd700", fontFamily: "monospace", letterSpacing: "4px", marginBottom: "12px" }}>ESPORTS TEAM DASHBOARD</div>
        <div style={{ fontSize: "72px", fontWeight: 900, color: "#fff", fontFamily: "'Bebas Neue', cursive", letterSpacing: "8px", lineHeight: 1, marginBottom: "8px" }}>
          {teamName} <span style={{ color: "#ffd700", textShadow: "0 0 40px #ffd70088" }}>TAG</span>
        </div>
        <div style={{ fontSize: "14px", color: "#666", fontFamily: "monospace" }}>• {message} • {playerCount} players registered</div>
        <div style={{ display: "flex", gap: "16px", marginTop: "24px" }}>
          {['#1 Regional Rank', 'VIT VGL Champion'].map(b => (
            <span key={b} style={{ fontSize: "10px", padding: "4px 14px", borderRadius: "20px", border: "1px solid #ffd70044", color: "#ffd700", fontFamily: "monospace", background: "#ffd70011" }}>{b}</span>
          ))}
        </div>
      </div>
    );
  }
}

WelcomeBanner.propTypes = {
  teamName: PropTypes.string.isRequired,
  playerCount: PropTypes.number.isRequired
};

WelcomeBanner.defaultProps = {
  teamName: "TEAM"
};

// ─── PROP TYPES VALIDATION (manual) ──────────────────────────────────────────
function validatePlayer(player) {
  return player && typeof player.name === "string" && typeof player.kills === "number" && Number.isFinite(player.kills) && typeof player.matches === "number" && Number.isFinite(player.matches);
}

// ─── MINI CHART COMPONENTS ───────────────────────────────────────────────────
function SparkLine({ data, color = "#ffd700", width = 120, height = 40 }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * (height - 6) - 3;
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg width={width} height={height} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={`grad-${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <polygon points={`0,${height} ${pts} ${width},${height}`} fill={`url(#grad-${color.replace("#","")})`} />
    </svg>
  );
}

function BarChart({ data, labels, color = "#ffd700" }) {
  const max = Math.max(...data);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: "8px", height: "120px", padding: "0 4px" }}>
      {data.map((v, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", height: "100%", justifyContent: "flex-end" }}>
          <span style={{ fontSize: "10px", color: "#888", fontFamily: "monospace" }}>{v}</span>
          <div style={{
            width: "100%", background: `linear-gradient(180deg, ${color}, ${color}88)`,
            height: `${(v / max) * 80}px`, borderRadius: "3px 3px 0 0",
            transition: "height 0.6s ease", boxShadow: `0 0 8px ${color}55`
          }} />
          <span style={{ fontSize: "9px", color: "#555", textAlign: "center", fontFamily: "monospace", lineHeight: 1 }}>{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

function DonutChart({ players }) {
  const total = players.reduce((s, p) => s + p.kills, 0);
  let offset = 0;
  const r = 60, cx = 70, cy = 70, stroke = 18;
  const circ = 2 * Math.PI * r;
  return (
    <svg width="140" height="140">
      {players.map((p, i) => {
        const pct = p.kills / total;
        const dash = pct * circ;
        const gap = circ - dash;
        const seg = (
          <circle key={i} cx={cx} cy={cy} r={r} fill="none"
            stroke={p.color} strokeWidth={stroke}
            strokeDasharray={`${dash} ${gap}`}
            strokeDashoffset={-offset * circ}
            style={{ transform: "rotate(-90deg)", transformOrigin: `${cx}px ${cy}px`, transition: "stroke-dasharray 0.8s ease" }}
          />
        );
        offset += pct;
        return seg;
      })}
      <circle cx={cx} cy={cy} r={r - stroke / 2} fill="#0f0f0f" />
      <text x={cx} y={cy - 6} textAnchor="middle" fill="#fff" fontSize="11" fontFamily="monospace">{total}</text>
      <text x={cx} y={cy + 10} textAnchor="middle" fill="#888" fontSize="9" fontFamily="monospace">KILLS</text>
    </svg>
  );
}

// ─── STAT CARD ────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, accent, trend }) {
  return (
    <div style={{
      background: "linear-gradient(135deg, #141414 0%, #1a1a1a 100%)",
      border: `1px solid ${accent}33`, borderRadius: "12px", padding: "20px 24px",
      position: "relative", overflow: "hidden", flex: 1, minWidth: "140px",
      boxShadow: `0 4px 24px ${accent}15`
    }}>
      <div style={{ position: "absolute", top: 0, right: 0, width: "80px", height: "80px", background: `radial-gradient(circle at top right, ${accent}22, transparent)` }} />
      <div style={{ fontSize: "24px", marginBottom: "8px" }}>{icon}</div>
      <div style={{ fontSize: "28px", fontWeight: 900, color: accent, fontFamily: "'Bebas Neue', cursive", letterSpacing: "2px" }}>{value}</div>
      <div style={{ fontSize: "11px", color: "#666", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "1px", marginTop: "2px" }}>{label}</div>
      {trend && <div style={{ fontSize: "10px", color: "#22c55e", marginTop: "6px", fontFamily: "monospace" }}>▲ {trend}</div>}
    </div>
  );
}

StatCard.propTypes = {
  icon: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  accent: PropTypes.string.isRequired,
  trend: PropTypes.string
};

// ─── PLAYER CARD ──────────────────────────────────────────────────────────────
function PlayerCard({ player, onRemove, onView, onEdit }) {
  if (!validatePlayer(player)) return null;
  const kdr = (player.kills / player.matches).toFixed(1);
  return (
    <div style={{
      background: "linear-gradient(160deg, #161616 0%, #1c1c1c 100%)",
      border: `1px solid ${player.color}44`, borderRadius: "14px", padding: "20px",
      position: "relative", overflow: "hidden", transition: "transform 0.2s, box-shadow 0.2s",
      cursor: "default"
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = `0 12px 32px ${player.color}33`; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}
    >
      <div style={{ position: "absolute", top: "-20px", right: "-20px", width: "100px", height: "100px", background: `radial-gradient(circle, ${player.color}22, transparent)`, borderRadius: "50%" }} />

      <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "16px" }}>
        <div style={{
          width: "52px", height: "52px", borderRadius: "50%", background: `linear-gradient(135deg, ${player.color}, ${player.color}88)`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "16px", fontWeight: 900, color: "#000", fontFamily: "monospace",
          boxShadow: `0 0 16px ${player.color}66`, flexShrink: 0
        }}>{player.avatar}</div>
        <div>
          <div style={{ fontSize: "16px", fontWeight: 700, color: "#f0f0f0", fontFamily: "'Bebas Neue', cursive", letterSpacing: "1px" }}>{player.name}</div>
          <div style={{ fontSize: "11px", color: player.color, fontFamily: "monospace", textTransform: "uppercase" }}>{player.role}</div>
        </div>
        <div style={{ marginLeft: "auto" }}>
          <span style={{
            fontSize: "10px", padding: "3px 10px", borderRadius: "20px", fontFamily: "monospace",
            background: player.status === "Active" ? "#22c55e22" : "#f59e0b22",
            color: player.status === "Active" ? "#22c55e" : "#f59e0b",
            border: `1px solid ${player.status === "Active" ? "#22c55e44" : "#f59e0b44"}`
          }}>{player.status}</span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", marginBottom: "16px" }}>
        {[["Kills", player.kills, player.color], ["Matches", player.matches, "#888"], ["KDR", kdr, "#22d3ee"]].map(([l, v, c]) => (
          <div key={l} style={{ background: "#111", borderRadius: "8px", padding: "10px", textAlign: "center" }}>
            <div style={{ fontSize: "18px", fontWeight: 900, color: c, fontFamily: "monospace" }}>{v}</div>
            <div style={{ fontSize: "9px", color: "#555", textTransform: "uppercase", letterSpacing: "1px" }}>{l}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: "8px" }}>
        <button onClick={() => onView(player)} style={{
          flex: 1, padding: "8px", borderRadius: "8px", border: `1px solid ${player.color}44`,
          background: `${player.color}11`, color: player.color, fontSize: "11px", fontFamily: "monospace",
          cursor: "pointer", textTransform: "uppercase", letterSpacing: "1px", transition: "background 0.2s"
        }}>View</button>
        <button onClick={() => onEdit(player)} style={{
          flex: 1, padding: "8px", borderRadius: "8px", border: `1px solid #22d3ee33`,
          background: "#22d3ee11", color: "#22d3ee", fontSize: "11px", fontFamily: "monospace",
          cursor: "pointer", textTransform: "uppercase", letterSpacing: "1px"
        }}>Edit Stats</button>
        <button onClick={() => onRemove(player.id)} style={{
          padding: "8px 12px", borderRadius: "8px", border: "1px solid #ff4d4d33",
          background: "#ff4d4d11", color: "#ff4d4d", fontSize: "11px", fontFamily: "monospace",
          cursor: "pointer", textTransform: "uppercase", letterSpacing: "1px"
        }}>✕</button>
      </div>
    </div>
  );
}

PlayerCard.propTypes = {
  player: PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    kills: PropTypes.number.isRequired,
    matches: PropTypes.number.isRequired,
    status: PropTypes.string.isRequired,
    avatar: PropTypes.string.isRequired,
    color: PropTypes.string.isRequired
  }).isRequired,
  onRemove: PropTypes.func.isRequired,
  onView: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired
};

// ─── MODAL ────────────────────────────────────────────────────────────────────
function PlayerModal({ player, onClose }) {
  useEffect(() => {
    const esc = e => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);
  if (!player) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "#000000cc", zIndex: 999, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }} onClick={onClose}>
      <div style={{ background: "#181818", border: `1px solid ${player.color}55`, borderRadius: "18px", padding: "32px", maxWidth: "400px", width: "90%", position: "relative" }} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={{ position: "absolute", top: "16px", right: "16px", background: "none", border: "none", color: "#666", fontSize: "20px", cursor: "pointer" }}>✕</button>
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <div style={{ width: "80px", height: "80px", borderRadius: "50%", background: `linear-gradient(135deg, ${player.color}, ${player.color}88)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px", fontWeight: 900, margin: "0 auto 12px", boxShadow: `0 0 32px ${player.color}66` }}>{player.avatar}</div>
          <div style={{ fontSize: "28px", fontWeight: 900, color: "#fff", fontFamily: "'Bebas Neue', cursive", letterSpacing: "2px" }}>{player.name}</div>
          <div style={{ color: player.color, fontFamily: "monospace", fontSize: "12px" }}>{player.role} • <span style={{ color: player.status === "Active" ? "#22c55e" : "#f59e0b" }}>{player.status}</span></div>
        </div>
        {[["Total Kills", player.kills], ["Matches Played", player.matches], ["Avg Kills/Match", (player.kills / player.matches).toFixed(2)], ["Win Contribution", `${((player.kills / 1586) * 100).toFixed(1)}%`]].map(([l, v]) => (
          <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid #222" }}>
            <span style={{ color: "#666", fontFamily: "monospace", fontSize: "12px" }}>{l}</span>
            <span style={{ color: "#fff", fontFamily: "monospace", fontWeight: 700 }}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function PlayerEditModal({ player, onClose, onSave }) {
  const [form, setForm] = useState({ kills: player.kills, matches: player.matches });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const esc = e => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  if (!player) return null;

  const validate = () => {
    const e = {};
    if (!form.kills || isNaN(form.kills) || form.kills < 0) e.kills = "Enter a valid kills count";
    if (!form.matches || isNaN(form.matches) || form.matches < 1) e.matches = "Enter a valid match count";
    return e;
  };

  const handleSave = () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave({ id: player.id, kills: Number(form.kills), matches: Number(form.matches) });
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "#000000cc", zIndex: 999, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }} onClick={onClose}>
      <div style={{ background: "#181818", border: `1px solid ${player.color}55`, borderRadius: "18px", padding: "32px", maxWidth: "420px", width: "90%", position: "relative" }} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={{ position: "absolute", top: "16px", right: "16px", background: "none", border: "none", color: "#666", fontSize: "20px", cursor: "pointer" }}>✕</button>
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <div style={{ width: "80px", height: "80px", borderRadius: "50%", background: `linear-gradient(135deg, ${player.color}, ${player.color}88)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px", fontWeight: 900, margin: "0 auto 12px", boxShadow: `0 0 32px ${player.color}66` }}>{player.avatar}</div>
          <div style={{ fontSize: "28px", fontWeight: 900, color: "#fff", fontFamily: "'Bebas Neue', cursive", letterSpacing: "2px" }}>{player.name}</div>
          <div style={{ color: player.color, fontFamily: "monospace", fontSize: "12px" }}>{player.role}</div>
        </div>
        <div style={{ display: "grid", gap: "18px" }}>
          {[["Total Kills", "kills", "number"], ["Matches Played", "matches", "number"]].map(([label, key, type]) => (
            <div key={key} style={{ display: "grid", gap: "6px" }}>
              <div style={{ fontSize: "11px", color: "#888", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "1px" }}>{label}</div>
              <input type={type} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: `1px solid ${errors[key] ? "#ff4d4d" : "#2a2a2a"}`, background: "#111", color: "#fff", fontFamily: "monospace", fontSize: "13px", outline: "none" }} />
              {errors[key] && <div style={{ fontSize: "10px", color: "#ff4d4d", fontFamily: "monospace" }}>{errors[key]}</div>}
            </div>
          ))}
          <button onClick={handleSave} style={{ width: "100%", padding: "14px", borderRadius: "12px", border: "none", background: "#22c55e", color: "#000", fontFamily: "monospace", fontWeight: 900, textTransform: "uppercase", cursor: "pointer" }}>Save Changes</button>
        </div>
      </div>
    </div>
  );
}

// ─── NAV WITH ROUTING ─────────────────────────────────────────────────────────
function Nav() {
  return (
    <nav style={{
      background: "#0d0d0d", borderBottom: "1px solid #1e1e1e", padding: "0 32px",
      display: "flex", alignItems: "center", gap: "0", position: "sticky", top: 0, zIndex: 100
    }}>
      <div style={{ fontSize: "22px", fontWeight: 900, color: "#ffd700", fontFamily: "'Bebas Neue', cursive", letterSpacing: "4px", marginRight: "40px", padding: "18px 0" }}>
        ⚡ TAG
      </div>
      <Link to="/" style={{ padding: "18px 16px", background: "none", border: "none", cursor: "pointer", color: "#555", fontSize: "11px", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "1.5px", borderBottom: "2px solid transparent", transition: "color 0.2s", textDecoration: "none" }}>Home</Link>
      <Link to="/players" style={{ padding: "18px 16px", background: "none", border: "none", cursor: "pointer", color: "#555", fontSize: "11px", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "1.5px", borderBottom: "2px solid transparent", transition: "color 0.2s", textDecoration: "none" }}>Players</Link>
      <Link to="/matches" style={{ padding: "18px 16px", background: "none", border: "none", cursor: "pointer", color: "#555", fontSize: "11px", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "1.5px", borderBottom: "2px solid transparent", transition: "color 0.2s", textDecoration: "none" }}>Match Stats</Link>
      <Link to="/analytics" style={{ padding: "18px 16px", background: "none", border: "none", cursor: "pointer", color: "#555", fontSize: "11px", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "1.5px", borderBottom: "2px solid transparent", transition: "color 0.2s", textDecoration: "none" }}>Analytics</Link>
      <Link to="/add-player" style={{ padding: "18px 16px", background: "none", border: "none", cursor: "pointer", color: "#555", fontSize: "11px", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "1.5px", borderBottom: "2px solid transparent", transition: "color 0.2s", textDecoration: "none" }}>Add Player</Link>
    </nav>
  );
}

// ─── PAGES ────────────────────────────────────────────────────────────────────
function HomePage({ players, matches }) {
  const totalKills = useMemo(() => players.reduce((s, p) => s + p.kills, 0), [players]);
  return (
    <div style={{ padding: "40px 32px", maxWidth: "1200px", margin: "0 auto" }}>
      {/* Hero - Using Class Component */}
      <WelcomeBanner teamName="TEAM" playerCount={players.length} />

      {/* Stats */}
      <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", marginBottom: "32px" }}>
        <StatCard icon="👥" label="Total Players" value={players.length} accent="#4daaff" trend="+2 this season" />
        <StatCard icon="🎮" label="Total Matches" value={matches.length} accent="#22d3ee" />
        <StatCard icon="💀" label="Total Kills" value={totalKills.toLocaleString()} accent="#ffd700" trend="+124 this week" />
      </div>

      {/* Recent Activity */}
      <div style={{ background: "#141414", border: "1px solid #222", borderRadius: "14px", padding: "24px" }}>
        <div style={{ fontSize: "13px", color: "#666", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "2px", marginBottom: "16px" }}>Recent Matches</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {matches.slice(0, 4).map(m => (
            <div key={m.id} style={{ display: "flex", alignItems: "center", gap: "16px", padding: "12px 16px", background: "#0f0f0f", borderRadius: "10px", border: "1px solid #1e1e1e" }}>
              <span style={{ fontSize: "12px", color: "#555", fontFamily: "monospace", width: "80px" }}>{m.match}</span>
              <span style={{ fontSize: "12px", color: "#ffd700", fontFamily: "monospace" }}>💀 {m.kills}</span>
              <span style={{ fontSize: "12px", color: "#888", fontFamily: "monospace" }}>Rank #{m.rank}</span>
              <span style={{ fontSize: "12px", color: "#555", fontFamily: "monospace" }}>⏱ {m.survival}</span>
              <span style={{ marginLeft: "auto", fontSize: "10px", padding: "2px 10px", borderRadius: "12px", fontFamily: "monospace",
                background: m.result === "WWCD" ? "#ffd70022" : m.result === "Win" ? "#22c55e22" : "#ff4d4d22",
                color: m.result === "WWCD" ? "#ffd700" : m.result === "Win" ? "#22c55e" : "#ff4d4d",
                border: `1px solid ${m.result === "WWCD" ? "#ffd70044" : m.result === "Win" ? "#22c55e44" : "#ff4d4d44"}`
              }}>{m.result}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PlayersPage({ players, dispatch }) {
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("All");
  const roles = ["All", ...new Set(players.map(p => p.role))];
  const filtered = useMemo(() =>
    players.filter(p =>
      p.name.toLowerCase().includes(search.toLowerCase()) &&
      (filterRole === "All" || p.role === filterRole)
    ), [players, search, filterRole]);

  return (
    <div style={{ padding: "40px 32px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ marginBottom: "28px" }}>
        <div style={{ fontSize: "36px", fontWeight: 900, color: "#fff", fontFamily: "'Bebas Neue', cursive", letterSpacing: "4px" }}>ROSTER</div>
        <div style={{ fontSize: "12px", color: "#555", fontFamily: "monospace" }}>{players.length} players registered</div>
      </div>

      <div style={{ display: "flex", gap: "12px", marginBottom: "24px", flexWrap: "wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search players..."
          style={{ flex: 1, minWidth: "200px", padding: "10px 16px", background: "#141414", border: "1px solid #2a2a2a", borderRadius: "8px", color: "#fff", fontSize: "12px", fontFamily: "monospace", outline: "none" }} />
        {roles.map(r => (
          <button key={r} onClick={() => setFilterRole(r)} style={{
            padding: "10px 16px", borderRadius: "8px", border: `1px solid ${filterRole === r ? "#ffd70066" : "#2a2a2a"}`,
            background: filterRole === r ? "#ffd70011" : "#141414", color: filterRole === r ? "#ffd700" : "#555",
            fontSize: "11px", fontFamily: "monospace", cursor: "pointer", textTransform: "uppercase"
          }}>{r}</button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "16px" }}>
        {filtered.map(p => <PlayerCard key={p.id} player={p}
          onRemove={id => dispatch({ type: "REMOVE_PLAYER", payload: id })}
          onView={setSelected}
          onEdit={setEditing}
        />)}
      </div>
      {filtered.length === 0 && <div style={{ textAlign: "center", color: "#333", fontFamily: "monospace", padding: "60px" }}>No players found</div>}
      {selected && <PlayerModal player={selected} onClose={() => setSelected(null)} />}
      {editing && <PlayerEditModal player={editing} onClose={() => setEditing(null)} onSave={update => { dispatch({ type: "UPDATE_PLAYER_STATS", payload: update }); setEditing(null); }} />}
    </div>
  );
}

function MatchStatsPage({ matches, onAddMatch }) {
  const [sort, setSort] = useState("id");
  const [order, setOrder] = useState("desc");
  const [filter, setFilter] = useState("All");
  const [newMatch, setNewMatch] = useState({ match: `Match #${matches.length + 1}`, kills: "", rank: "", survival: "", result: "WWCD" });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const validateNewMatch = () => {
    const e = {};
    if (!newMatch.match.trim()) e.match = "Match label is required";
    if (!newMatch.kills || isNaN(newMatch.kills) || Number(newMatch.kills) < 0) e.kills = "Enter valid kills";
    if (!newMatch.rank || isNaN(newMatch.rank) || Number(newMatch.rank) < 1) e.rank = "Enter valid rank";
    if (!newMatch.survival.trim()) e.survival = "Survival time is required";
    return e;
  };

  const handleAddMatch = () => {
    const e = validateNewMatch();
    setErrors(e);
    if (Object.keys(e).length) return;
    onAddMatch({
      match: newMatch.match,
      kills: Number(newMatch.kills),
      rank: Number(newMatch.rank),
      survival: newMatch.survival,
      result: newMatch.result
    });
    setSuccess(true);
    setTimeout(() => setSuccess(false), 1400);
    setNewMatch({ match: `Match #${matches.length + 2}`, kills: "", rank: "", survival: "", result: "WWCD" });
  };

  const sorted = useMemo(() => {
    let arr = [...matches].filter(m => filter === "All" || m.result === filter);
    arr.sort((a, b) => order === "desc" ? b[sort] - a[sort] : a[sort] - b[sort]);
    return arr;
  }, [matches, sort, order, filter]);

  const toggle = (s) => { if (sort === s) setOrder(o => o === "desc" ? "asc" : "desc"); else { setSort(s); setOrder("desc"); } };

  return (
    <div style={{ padding: "40px 32px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ marginBottom: "28px" }}>
        <div style={{ fontSize: "36px", fontWeight: 900, color: "#fff", fontFamily: "'Bebas Neue', cursive", letterSpacing: "4px" }}>MATCH HISTORY</div>
        <div style={{ fontSize: "12px", color: "#555", fontFamily: "monospace", marginTop: "6px" }}>Add a new match with full details and keep the history updated.</div>
      </div>

      <div style={{ background: "#141414", border: "1px solid #1e1e1e", borderRadius: "14px", padding: "24px", marginBottom: "24px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "18px" }}>
          <div>
            <div style={{ fontSize: "10px", color: "#888", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: "8px" }}>Match Label</div>
            <input value={newMatch.match} onChange={e => setNewMatch(m => ({ ...m, match: e.target.value }))} placeholder="Match #49"
              style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: `1px solid ${errors.match ? "#ff4d4d" : "#2a2a2a"}`, background: "#111", color: "#fff", fontFamily: "monospace", fontSize: "13px" }} />
            {errors.match && <div style={{ fontSize: "10px", color: "#ff4d4d", marginTop: "6px" }}>{errors.match}</div>}
          </div>
          <div>
            <div style={{ fontSize: "10px", color: "#888", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: "8px" }}>Survival Time</div>
            <input value={newMatch.survival} onChange={e => setNewMatch(m => ({ ...m, survival: e.target.value }))} placeholder="25:30"
              style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: `1px solid ${errors.survival ? "#ff4d4d" : "#2a2a2a"}`, background: "#111", color: "#fff", fontFamily: "monospace", fontSize: "13px" }} />
            {errors.survival && <div style={{ fontSize: "10px", color: "#ff4d4d", marginTop: "6px" }}>{errors.survival}</div>}
          </div>
          <div>
            <div style={{ fontSize: "10px", color: "#888", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: "8px" }}>Kills</div>
            <input type="number" value={newMatch.kills} onChange={e => setNewMatch(m => ({ ...m, kills: e.target.value }))} placeholder="24"
              style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: `1px solid ${errors.kills ? "#ff4d4d" : "#2a2a2a"}`, background: "#111", color: "#fff", fontFamily: "monospace", fontSize: "13px" }} />
            {errors.kills && <div style={{ fontSize: "10px", color: "#ff4d4d", marginTop: "6px" }}>{errors.kills}</div>}
          </div>
          <div>
            <div style={{ fontSize: "10px", color: "#888", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: "8px" }}>Rank</div>
            <input type="number" value={newMatch.rank} onChange={e => setNewMatch(m => ({ ...m, rank: e.target.value }))} placeholder="1"
              style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: `1px solid ${errors.rank ? "#ff4d4d" : "#2a2a2a"}`, background: "#111", color: "#fff", fontFamily: "monospace", fontSize: "13px" }} />
            {errors.rank && <div style={{ fontSize: "10px", color: "#ff4d4d", marginTop: "6px" }}>{errors.rank}</div>}
          </div>
          <div>
            <div style={{ fontSize: "10px", color: "#888", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: "8px" }}>Result</div>
            <select value={newMatch.result} onChange={e => setNewMatch(m => ({ ...m, result: e.target.value }))}
              style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: "1px solid #2a2a2a", background: "#111", color: "#fff", fontFamily: "monospace", fontSize: "13px" }}>
              {['WWCD', 'Win', 'Loss'].map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
        </div>
        <button onClick={handleAddMatch} style={{ marginTop: "18px", width: "100%", padding: "14px", borderRadius: "12px", border: "none", background: success ? "#22c55e" : "#ffd700", color: "#000", fontFamily: "monospace", fontWeight: 900, textTransform: "uppercase", cursor: "pointer" }}>
          {success ? "Match Added" : "Add Match"}
        </button>
      </div>

      <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
        <span style={{ fontSize: "11px", color: "#555", fontFamily: "monospace", alignSelf: "center" }}>FILTER:</span>
        {["All", "WWCD", "Win", "Loss"].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "8px 16px", borderRadius: "8px", border: `1px solid ${filter === f ? "#ffd70066" : "#2a2a2a"}`,
            background: filter === f ? "#ffd70011" : "#141414", color: filter === f ? "#ffd700" : "#555",
            fontSize: "11px", fontFamily: "monospace", cursor: "pointer"
          }}>{f}</button>
        ))}
        <span style={{ fontSize: "11px", color: "#555", fontFamily: "monospace", alignSelf: "center", marginLeft: "12px" }}>SORT:</span>
        {[["kills", "Kills"], ["rank", "Rank"]].map(([k, l]) => (
          <button key={k} onClick={() => toggle(k)} style={{
            padding: "8px 16px", borderRadius: "8px", border: `1px solid ${sort === k ? "#22d3ee66" : "#2a2a2a"}`,
            background: sort === k ? "#22d3ee11" : "#141414", color: sort === k ? "#22d3ee" : "#555",
            fontSize: "11px", fontFamily: "monospace", cursor: "pointer"
          }}>{l} {sort === k ? (order === "desc" ? "↓" : "↑") : ""}</button>
        ))}
      </div>

      <div style={{ background: "#141414", border: "1px solid #1e1e1e", borderRadius: "14px", overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 80px 80px 120px 100px", padding: "14px 20px", borderBottom: "1px solid #1e1e1e", fontSize: "10px", color: "#444", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "1px" }}>
          <span>Match</span><span>Kills</span><span>Rank</span><span>Survival</span><span>Result</span>
        </div>
        {sorted.map((m, i) => (
          <div key={m.id} style={{
            display: "grid", gridTemplateColumns: "1fr 80px 80px 120px 100px",
            padding: "16px 20px", borderBottom: "1px solid #0f0f0f", background: i % 2 ? "#111" : "#141414",
            alignItems: "center", transition: "background 0.15s"
          }}>
            <span style={{ color: "#ccc", fontFamily: "monospace", fontSize: "13px" }}>{m.match}</span>
            <span style={{ color: "#ffd700", fontFamily: "monospace", fontWeight: 700 }}>{m.kills}</span>
            <span style={{ color: m.rank <= 3 ? "#22c55e" : m.rank <= 8 ? "#f59e0b" : "#ff4d4d", fontFamily: "monospace", fontWeight: 700 }}>#{m.rank}</span>
            <span style={{ color: "#666", fontFamily: "monospace", fontSize: "12px" }}>⏱ {m.survival}</span>
            <span style={{
              fontSize: "10px", padding: "3px 12px", borderRadius: "12px", fontFamily: "monospace", display: "inline-block",
              background: m.result === "WWCD" ? "#ffd70022" : m.result === "Win" ? "#22c55e22" : "#ff4d4d22",
              color: m.result === "WWCD" ? "#ffd700" : m.result === "Win" ? "#22c55e" : "#ff4d4d",
              border: `1px solid ${m.result === "WWCD" ? "#ffd70044" : m.result === "Win" ? "#22c55e44" : "#ff4d4d44"}`
            }}>{m.result}</span>
          </div>
        ))}
      </div>
      <div style={{ marginTop: "12px", fontSize: "11px", color: "#444", fontFamily: "monospace", textAlign: "right" }}>{sorted.length} matches shown</div>
    </div>
  );
}

function AnalyticsPage({ players, matches }) {
  const killData = matches.slice().reverse().map(m => m.kills);
  const matchLabels = matches.slice().reverse().map((_, i) => `M${i + 1}`);
  const totalKills = players.reduce((s, p) => s + p.kills, 0);
  const wins = matches.filter(m => m.result !== "Loss").length;
  const avgKills = (matches.reduce((s, m) => s + m.kills, 0) / matches.length).toFixed(1);
  const avgRank = (matches.reduce((s, m) => s + m.rank, 0) / matches.length).toFixed(1);

  return (
    <div style={{ padding: "40px 32px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ marginBottom: "28px" }}>
        <div style={{ fontSize: "36px", fontWeight: 900, color: "#fff", fontFamily: "'Bebas Neue', cursive", letterSpacing: "4px" }}>PERFORMANCE ANALYTICS</div>
      </div>

      {/* KPI row */}
      <div style={{ display: "flex", gap: "14px", marginBottom: "28px", flexWrap: "wrap" }}>
        {[["Avg Kills/Match", avgKills, "#ffd700"], ["Avg Rank", avgRank, "#22d3ee"], ["Win Rate", `${((wins / matches.length) * 100).toFixed(0)}%`, "#22c55e"], ["Total Kills", totalKills, "#a855f7"]].map(([l, v, c]) => (
          <div key={l} style={{ flex: 1, minWidth: "140px", background: "#141414", border: `1px solid ${c}33`, borderRadius: "12px", padding: "20px", textAlign: "center" }}>
            <div style={{ fontSize: "32px", fontWeight: 900, color: c, fontFamily: "'Bebas Neue', cursive" }}>{v}</div>
            <div style={{ fontSize: "10px", color: "#555", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "1px" }}>{l}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "20px", marginBottom: "20px" }}>
        <div style={{ background: "#141414", border: "1px solid #1e1e1e", borderRadius: "14px", padding: "24px" }}>
          <div style={{ fontSize: "11px", color: "#666", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "2px", marginBottom: "4px" }}>Kills Per Match</div>
          <div style={{ marginBottom: "16px" }}><SparkLine data={killData} color="#ffd700" width={420} height={80} /></div>
          <BarChart data={killData} labels={matchLabels} color="#ffd700" />
        </div>
      </div>

      {/* Player contribution */}
      <div style={{ background: "#141414", border: "1px solid #1e1e1e", borderRadius: "14px", padding: "24px" }}>
        <div style={{ fontSize: "11px", color: "#666", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "2px", marginBottom: "20px" }}>Player Kill Contribution</div>
        <div style={{ display: "flex", gap: "32px", alignItems: "center", flexWrap: "wrap" }}>
          <DonutChart players={players} />
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "12px" }}>
            {(() => {
              const sortedPlayers = [...players].sort((a, b) => b.kills - a.kills);
              const contributions = sortedPlayers.map(p => ({
                ...p,
                rawPct: totalKills ? (p.kills / totalKills) * 100 : 0,
                pct: totalKills ? Number(((p.kills / totalKills) * 100).toFixed(1)) : 0
              }));
              const totalPct = contributions.reduce((sum, item) => sum + item.pct, 0);
              if (contributions.length > 0) {
                const diff = Number((100 - totalPct).toFixed(1));
                if (diff !== 0) {
                  const last = contributions[contributions.length - 1];
                  contributions[contributions.length - 1] = { ...last, pct: Number((last.pct + diff).toFixed(1)) };
                }
              }
              return contributions.map(p => (
                <div key={p.id} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: p.color, flexShrink: 0 }} />
                  <span style={{ fontSize: "12px", color: "#ccc", fontFamily: "monospace", width: "100px" }}>{p.name}</span>
                  <div style={{ flex: 1, height: "6px", background: "#1e1e1e", borderRadius: "3px", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${p.rawPct}%`, background: `linear-gradient(90deg, ${p.color}, ${p.color}88)`, borderRadius: "3px", transition: "width 0.8s ease" }} />
                  </div>
                  <span style={{ fontSize: "11px", color: p.color, fontFamily: "monospace", width: "50px", textAlign: "right" }}>{p.pct.toFixed(1)}%</span>
                </div>
              ));
            })()}
          </div>
        </div>
      </div>
    </div>
  );
}

function AddPlayerPage({ dispatch }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", role: "IGL", kills: "", matches: "", status: "Active" });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const roles = ["IGL", "Sniper", "Rusher", "Support", "Fragger", "Scout"];
  const previewPlayer = {
    ...form,
    kills: Number(form.kills),
    matches: Number(form.matches),
    id: 0,
    avatar: form.name.slice(0, 2).toUpperCase(),
    color: form.name ? `hsl(${Math.abs(Array.from(form.name).reduce((a, c) => a + c.charCodeAt(0), 0)) % 360},70%,60%)` : "#888"
  };
  const showPreview = form.name.trim() && !Number.isNaN(Number(form.kills)) && !Number.isNaN(Number(form.matches));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.kills || isNaN(form.kills) || form.kills < 0) e.kills = "Valid kills count required";
    if (!form.matches || isNaN(form.matches) || form.matches < 1) e.matches = "Valid match count required";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    dispatch({ type: "ADD_PLAYER", payload: { ...form, kills: Number(form.kills), matches: Number(form.matches) } });
    setSuccess(true);
    setTimeout(() => { setSuccess(false); navigate("/players"); }, 1200);
    setForm({ name: "", role: "IGL", kills: "", matches: "", status: "Active" });
  };

  const field = (label, key, type = "text", opts) => (
    <div style={{ marginBottom: "20px" }}>
      <label style={{ fontSize: "10px", color: "#666", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "1.5px", display: "block", marginBottom: "8px" }}>{label}</label>
      {opts ? (
        <select value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          style={{ width: "100%", padding: "12px 16px", background: "#141414", border: `1px solid ${errors[key] ? "#ff4d4d" : "#2a2a2a"}`, borderRadius: "8px", color: "#fff", fontSize: "13px", fontFamily: "monospace", outline: "none" }}>
          {opts.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input type={type} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} placeholder={label}
          style={{ width: "100%", padding: "12px 16px", background: "#141414", border: `1px solid ${errors[key] ? "#ff4d4d" : "#2a2a2a"}`, borderRadius: "8px", color: "#fff", fontSize: "13px", fontFamily: "monospace", outline: "none", boxSizing: "border-box" }} />
      )}
      {errors[key] && <div style={{ fontSize: "10px", color: "#ff4d4d", fontFamily: "monospace", marginTop: "4px" }}>⚠ {errors[key]}</div>}
    </div>
  );

  return (
    <div style={{ padding: "40px 32px", maxWidth: "600px", margin: "0 auto" }}>
      <div style={{ marginBottom: "28px" }}>
        <div style={{ fontSize: "36px", fontWeight: 900, color: "#fff", fontFamily: "'Bebas Neue', cursive", letterSpacing: "4px" }}>ADD PLAYER</div>
        <div style={{ fontSize: "12px", color: "#555", fontFamily: "monospace" }}>Register a new team member</div>
      </div>

      <div style={{ background: "#141414", border: "1px solid #1e1e1e", borderRadius: "16px", padding: "32px" }}>
        {field("Player Name", "name")}
        {field("Role", "role", "text", roles)}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          <div>{field("Total Kills", "kills", "number")}</div>
          <div>{field("Matches Played", "matches", "number")}</div>
        </div>
        {field("Status", "status", "text", ["Active", "Benched", "Inactive"])}

        <button onClick={handleSubmit} style={{
          width: "100%", padding: "14px", background: success ? "#22c55e" : "linear-gradient(135deg, #ffd700, #ff8c00)",
          border: "none", borderRadius: "10px", color: "#000", fontSize: "13px", fontFamily: "monospace",
          fontWeight: 900, textTransform: "uppercase", letterSpacing: "2px", cursor: "pointer",
          transition: "all 0.3s", boxShadow: success ? "0 0 20px #22c55e66" : "0 4px 20px #ffd70033"
        }}>
          {success ? "✓ Player Added!" : "Add to Roster"}
        </button>
      </div>
      {showPreview && (
        <div style={{ marginTop: "32px", background: "#141414", border: "1px solid #1e1e1e", borderRadius: "16px", padding: "24px" }}>
          <div style={{ fontSize: "14px", color: "#888", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "2px", marginBottom: "16px" }}>Preview New Player</div>
          <PlayerCard player={previewPlayer} onRemove={() => {}} onView={() => {}} onEdit={() => {}} />
        </div>
      )}
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [state, dispatch] = useReducer(teamReducer, { players: initialPlayers, matches: initialMatches });

  useEffect(() => {
    document.title = "TAG | Esports Dashboard";
  }, []);

  return (
    <TeamContext.Provider value={{ state, dispatch }}>
      <Router>
        <div style={{ minHeight: "100vh", background: "#0d0d0d", color: "#fff" }}>
          <style>{`
            @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=JetBrains+Mono:wght@400;700&display=swap');
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { background: #0d0d0d; }
            ::-webkit-scrollbar { width: 4px; }
            ::-webkit-scrollbar-track { background: #111; }
            ::-webkit-scrollbar-thumb { background: #ffd70044; border-radius: 2px; }
            select option { background: #141414; }
            button:focus { outline: 2px solid #ffd70066; outline-offset: 2px; }
          `}</style>
          <Nav />
          <Routes>
            <Route path="/" element={<HomePage players={state.players} matches={state.matches} />} />
            <Route path="/players" element={<PlayersPage players={state.players} dispatch={dispatch} />} />
            <Route path="/matches" element={<MatchStatsPage matches={state.matches} onAddMatch={match => dispatch({ type: "ADD_MATCH", payload: match })} />} />
            <Route path="/analytics" element={<AnalyticsPage players={state.players} matches={state.matches} />} />
            <Route path="/add-player" element={<AddPlayerPage dispatch={dispatch} />} />
          </Routes>
        </div>
      </Router>
    </TeamContext.Provider>
  );
}