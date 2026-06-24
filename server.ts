import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

interface AnswerDetail {
  optionIndex: number;
  optionText: string;
  timestamp: string;
}

interface CodeDetail {
  code: string;
  isCorrect: boolean;
}

interface TeamData {
  teamName: string;
  currentRound: number; // 0 to 6 (6 is finished)
  answers: { [key: number]: AnswerDetail };
  codes: { [key: number]: CodeDetail };
  scores: { strat: number; ment: number; res: number; act: number; eth: number };
  totalScore: number;
  lastActive: string;
  isFinished: boolean;
}

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory data store for team survival statuses
let teamsStore: { [teamName: string]: TeamData } = {};

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Get all teams progress
app.get("/api/teams", (req, res) => {
  res.json({ teams: Object.values(teamsStore) });
});

// Create or update team details (start game / update state)
app.post("/api/teams/join", (req, res) => {
  const { teamName } = req.body;
  if (!teamName) {
    return res.status(400).json({ error: "Team name is required" });
  }

  const normalizedName = teamName.trim();
  if (!teamsStore[normalizedName]) {
    teamsStore[normalizedName] = {
      teamName: normalizedName,
      currentRound: 0,
      answers: {},
      codes: {},
      scores: { strat: 0, ment: 0, res: 0, act: 0, eth: 0 },
      totalScore: 0,
      lastActive: new Date().toISOString(),
      isFinished: false
    };
  } else {
    // Keep existing data, but update lastActive
    teamsStore[normalizedName].lastActive = new Date().toISOString();
  }

  res.json({ status: "success", team: teamsStore[normalizedName] });
});

// Submit round choice
app.post("/api/teams/submit-choice", (req, res) => {
  const { teamName, roundIndex, optionIndex, optionText, delta, nextRound } = req.body;
  if (!teamName) {
    return res.status(400).json({ error: "Team name is required" });
  }

  const normalizedName = teamName.trim();
  let team = teamsStore[normalizedName];
  if (!team) {
    // Auto join if not exists
    team = {
      teamName: normalizedName,
      currentRound: roundIndex,
      answers: {},
      codes: {},
      scores: { strat: 0, ment: 0, res: 0, act: 0, eth: 0 },
      totalScore: 0,
      lastActive: new Date().toISOString(),
      isFinished: false
    };
    teamsStore[normalizedName] = team;
  }

  // Update scores by applying delta
  if (delta) {
    for (const key in delta) {
      if (Object.prototype.hasOwnProperty.call(delta, key)) {
        team.scores[key as keyof typeof team.scores] = (team.scores[key as keyof typeof team.scores] || 0) + delta[key];
      }
    }
  }

  // Save selected option details
  team.answers[roundIndex] = {
    optionIndex,
    optionText,
    timestamp: new Date().toISOString()
  };

  team.currentRound = nextRound;
  team.lastActive = new Date().toISOString();
  team.totalScore = team.scores.strat + team.scores.ment + team.scores.res + team.scores.act + team.scores.eth;

  if (nextRound >= 6) {
    team.isFinished = true;
  }

  res.json({ status: "success", team });
});

// Submit code entry (whether team entered a code and if it was correct)
app.post("/api/teams/submit-code", (req, res) => {
  const { teamName, roundIndex, code, isCorrect } = req.body;
  if (!teamName) {
    return res.status(400).json({ error: "Team name is required" });
  }

  const normalizedName = teamName.trim();
  let team = teamsStore[normalizedName];
  if (!team) {
    team = {
      teamName: normalizedName,
      currentRound: roundIndex,
      answers: {},
      codes: {},
      scores: { strat: 0, ment: 0, res: 0, act: 0, eth: 0 },
      totalScore: 0,
      lastActive: new Date().toISOString(),
      isFinished: false
    };
    teamsStore[normalizedName] = team;
  }

  team.codes[roundIndex] = {
    code,
    isCorrect
  };
  team.lastActive = new Date().toISOString();

  res.json({ status: "success", team });
});

// Finish game and finalize scores
app.post("/api/teams/finish", (req, res) => {
  const { teamName, scores: finalScores } = req.body;
  if (!teamName) {
    return res.status(400).json({ error: "Team name is required" });
  }

  const normalizedName = teamName.trim();
  const team = teamsStore[normalizedName];
  if (team) {
    if (finalScores) {
      team.scores = finalScores;
      team.totalScore = finalScores.strat + finalScores.ment + finalScores.res + finalScores.act + finalScores.eth;
    }
    team.currentRound = 6;
    team.isFinished = true;
    team.lastActive = new Date().toISOString();
    res.json({ status: "success", team });
  } else {
    res.status(404).json({ error: "Team not found" });
  }
});

// Reset all team data (Admin function)
app.post("/api/teams/reset", (req, res) => {
  const { password } = req.body;
  if (password !== "1111") {
    return res.status(403).json({ error: "Unauthorized" });
  }
  teamsStore = {};
  res.json({ status: "success", message: "All team data reset successfully" });
});

// Vite middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
