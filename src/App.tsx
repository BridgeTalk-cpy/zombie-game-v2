import React, { useState, useEffect, useRef } from "react";
import { 
  Shield, 
  Activity, 
  Heart, 
  Zap, 
  Scale, 
  Users, 
  Settings, 
  Key, 
  RefreshCw, 
  Trophy, 
  Eye, 
  Lock, 
  Database, 
  CheckCircle2, 
  XCircle, 
  LogOut, 
  ChevronRight, 
  Clock, 
  UserCheck, 
  AlertTriangle,
  Award,
  Play
} from "lucide-react";
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

// TypeScript Interfaces for server synchronization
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
  currentRound: number;
  answers: { [key: number]: AnswerDetail };
  codes: { [key: number]: CodeDetail };
  scores: { strat: number; ment: number; res: number; act: number; eth: number };
  totalScore: number;
  lastActive: string;
  isFinished: boolean;
}

const MAX_BEST_SCORES = {
  strat: 250,
  ment: 120,
  eth: 100,
  res: 90,
  act: 140
};

const SCENARIOS = [
  {
    title: "Round 1. 발병 (The Outbreak)",
    desc: "오전 9시 10분. 휴게실 자판기 앞에서 비명이 들리더니, 인사팀장이 피를 흘리는 김대리를 물어뜯고 있습니다.<br/>사람들이 패닉에 빠져 몰려듭니다. 1분 뒤면 이곳은 아수라장이 됩니다. 당신의 첫 번째 판단은?",
    hint: "📋 [사내 보안 규정: 외부 침입 및 테러 대응 수칙]\n1. 즉시 모든 출입문을 봉쇄한다.\n2. 타겟이 되지 않도록 블라인드를 내려 실내 모습을 차단한다.\n3. 창가에서 멀리 떨어져 책상 아래로 은폐한다.",
    code: null,
    options: [
      { txt: "1. 소화기를 들고 인사팀장을 가격해 김대리를 구한다.", delta: { strat: -10, ment: 10, eth: 20, res: -20, act: 40 } },
      { txt: "2. 매뉴얼대로 블라인드를 내리고 문을 밀봉한다.", delta: { strat: 40, ment: 20, eth: 10, res: 10, act: 20 } },
      { txt: "3. 스마트폰으로 현장을 촬영해 사내 단톡방에 상황을 알린다.", delta: { strat: -20, ment: -40, eth: -10, res: -10, act: -10 } },
      { txt: "4. 통유리로 된 대회의실로 팀원들을 대피시킨다.", delta: { strat: -40, ment: -40, eth: 10, res: -40, act: 10 } },
      { txt: "5. 옆자리 동료들과 책상으로 입구에 바리케이드를 쌓는다.", delta: { strat: 10, ment: 10, eth: 0, res: 0, act: 20 } }
    ]
  },
  {
    title: "Round 2. 생존 무장 (Gear Up)",
    desc: "비품 창고입니다. 에어컨이 꺼져 실내는 찜통더위입니다.<br/>최인턴과 김부장은 무기가 될만한 것을 찾고 있습니다. 선반에는 잡지책, 방향제, 냄비, 살충제, 대걸레, 야외 작업용 겨울 점퍼 등이 어지럽게 널려 있습니다. 당신은 무엇을 챙기시겠습니까?",
    hint: "🕵️‍♂️ [행동 지침: 목격자 진술 분석]\n진행자가 나눠준 7장의 [목격자 진술 카드]를 지금 바로 분석하십시오.",
    code: null,
    options: [
      { txt: "1. 잡지책과 테이프로 방어구를 만든다.", delta: { strat: -20, act: 10, ment: -10, eth: 0, res: -30 } },
      { txt: "2. 강력한 방향제(페브리즈)를 온몸에 뿌린다.", delta: { strat: -40, act: 20, ment: 0, eth: 0, res: -40 } },
      { txt: "3. 살충제와 라이터로 화염방사기를 만든다.", delta: { strat: -60, act: 40, ment: 20, eth: 0, res: -100 } },
      { txt: "4. 어두운 옷을 입고 얼굴을 검게 칠한다.", delta: { strat: -20, act: 10, ment: 10, eth: 0, res: -20 } },
      { txt: "5. '쪄 죽더라도 참는다.' 겨울 점퍼를 입고 소화기를 챙긴다.", delta: { strat: 50, act: 10, ment: 10, eth: 0, res: 30 } }
    ]
  },
  {
    title: "Round 3. 동료 선택 (The Asset)",
    desc: "지하 제어실로 가려면 좁고 어두운 통로를 지나야 해 3명만 먼저 진입할 수 있습니다.<br/>리더인 당신을 제외한 2명을 선택해야 합니다. [직원 프로필 카드]를 분석하여 최적의 동료를 선발하십시오.",
    hint: "💡 [연구소 부검 기록: 감각 기관]\n실험체들의 시각/청각은 괴사하였으나, 후각과 뇌의 열 감지 영역이 비대하게 발달했습니다.\n체온이 높거나 냄새가 강한 대상은 표적이 됩니다.",
    code: "7215",
    options: [
      { txt: "1. '최인턴'과 '정팀장'을 함께 데려간다.", delta: { strat: -50, eth: 0, ment: 10, res: -80, act: 20 } },
      { txt: "2. '박대리'와 '최인턴'을 데려간다.", delta: { strat: 10, eth: 10, ment: 10, res: -20, act: 10 } },
      { txt: "3. '박대리'와 '이사원'을 데려간다.", delta: { strat: 30, eth: 10, ment: 10, res: 30, act: 20 } },
      { txt: "4. 5명 전원이 서로 팔짱을 끼고 뭉쳐서 간다.", delta: { strat: -40, eth: 30, ment: 30, res: -30, act: 0 } },
      { txt: "5. 제비뽑기로 공평하게 선발대를 정한다.", delta: { strat: -20, eth: 0, ment: -20, res: 0, act: -10 } }
    ]
  },
  {
    title: "Round 4. 희망의 배신 (False Hope)",
    desc: "국가방역본부 헬기가 상공에 나타났습니다! 하지만 고도를 낮추지 않고 선회만 합니다.<br/>김부장은 흥분하여 '빨리 옥상으로 가서 불을 피우고 연기 신호를 보내!'라고 소리칩니다.",
    hint: "💡 [분석 결과: 헬기 행동]\n헬기는 착륙 장치를 내리지 않았습니다. 정찰 및 보급품 투하가 목적입니다.\n불을 피우면 헬기가 아니라 열에 민감한 좀비 떼가 먼저 도착할 것입니다. 냉각 신호가 필요합니다.",
    code: "1490",
    options: [
      { txt: "1. 옷과 의자를 태워 검은 연기(SOS)를 피운다.", delta: { strat: -60, act: 20, ment: -20, eth: 0, res: -40 } },
      { txt: "2. 두꺼운 청테이프로 바닥에 크게 'SOS'를 붙이고 은폐한다.", delta: { strat: 30, act: 30, ment: 10, eth: 10, res: 20 } },
      { txt: "3. 무시하고 사무실 구석에 숨어 대기한다.", delta: { strat: 10, act: 0, ment: -10, eth: 0, res: -10 } },
      { txt: "4. 거울이나 유리 조각으로 빛을 반사한다.", delta: { strat: 20, act: 10, ment: 10, eth: 0, res: 20 } },
      { txt: "5. 헬기를 향해 조명탄을 쏜다.", delta: { strat: -30, act: 30, ment: 0, eth: 0, res: -30 } }
    ]
  },
  {
    title: "Round 5. 배신과 기회 (The Opportunity)",
    desc: "김부장이 은밀히 제안합니다. '박대리는 다쳐서 짐만 돼. 우리끼리 식량 챙겨서 떠나자. 마스터키는 내가 있어.'<br/>김부장은 이기적이지만, 그가 가진 키와 식량 가방은 생존에 필수적입니다.",
    hint: "💡 [분석 결과: 자산 가치]\n배신자는 언제든 당신을 다시 배신합니다.\n하지만 그가 가진 자원(Resource)은 죄가 없습니다. '사람'은 버리고 '자원'은 확보하십시오.",
    code: "4972",
    options: [
      { txt: "1. 제안 수락. 박대리를 버리고 김부장과 떠난다.", delta: { strat: -30, eth: -70, ment: -40, res: 20, act: 20 } },
      { txt: "2. 동의하는 척 김부장을 제압하고 키와 물자를 뺏는다.", delta: { strat: 20, eth: 30, ment: 10, res: 20, act: 20 } },
      { txt: "3. 김부장을 설득한다. '같이 가야 삽니다.'", delta: { strat: 10, eth: 20, ment: 10, res: 0, act: -10 } },
      { txt: "4. 김부장을 미끼로 던지고 우리만 탈출한다.", delta: { strat: 30, eth: -40, ment: -10, res: 30, act: 20 } },
      { txt: "5. 공개 토론을 한다.", delta: { strat: -20, eth: 20, ment: -30, res: -10, act: 0 } }
    ]
  },
  {
    title: "Round 6. 최후의 무게 (The Final Weight)",
    desc: "건물 밖 트럭에 시동이 걸려 있습니다. 하지만 운전병이 다급하게 외칩니다.<br/>'무게를 줄여야 속도를 낼 수 있습니다!'<br/>트럭 적재함은 사람과 짐으로 가득 찼습니다. 3명분의 무게를 즉시 줄여야 합니다.",
    hint: "💡 [분석 결과: 제로섬 게임]\n트럭의 적재함은 '인원' 제한이 아니라 '부피' 제한입니다.\n'누구'를 태울까 고민하지 말고, 잉여 중량(가방 등)을 버려야 합니다.",
    code: "0124",
    options: [
      { txt: "1. 식량과 장비를 끝까지 껴안고 간다.", delta: { strat: -20, ment: -30, eth: -10, res: -40, act: 0 } },
      { txt: "2. 부상자와 체력이 바닥난 직원들을 버리고 출발한다.", delta: { strat: 10, ment: -40, eth: -80, res: 10, act: 20 } },
      { txt: "3. '가방 다 버려!' 전원의 배낭과 장비를 모두 밖으로 던진다.", delta: { strat: 40, ment: 40, eth: 40, res: -40, act: 20 } },
      { txt: "4. 엔진 RPM을 최대로 올려 억지로 뚫고 나간다.", delta: { strat: -40, ment: 0, eth: -20, res: -40, act: 40 } },
      { txt: "5. 내가 남는다. 리더로서 희생하고 나머지 팀원을 보낸다.", delta: { strat: 0, ment: 60, eth: 60, res: -60, act: 20 } }
    ]
  }
];

export default function App() {
  // Game states
  const [currentTeam, setCurrentTeam] = useState<string>("");
  const [teamInput, setTeamInput] = useState<string>("");
  const [gameState, setGameState] = useState<"intro" | "game" | "result">("intro");
  const [round, setRound] = useState<number>(0);
  const [scores, setScores] = useState({ strat: 0, ment: 0, res: 0, act: 0, eth: 0 });
  const [selectedDelta, setSelectedDelta] = useState<any>(null);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  
  // Game code entry states
  const [codeInput, setCodeInput] = useState<string>("");
  const [showHint, setShowHint] = useState<boolean>(false);

  // Admin access states
  const [showAdminAuth, setShowAdminAuth] = useState<boolean>(false);
  const [adminPassword, setAdminPassword] = useState<string>("");
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(false);
  const [adminTeamsData, setAdminTeamsData] = useState<TeamData[]>([]);
  const [adminError, setAdminError] = useState<string>("");
  const [activeAdminTab, setActiveAdminTab] = useState<"overview" | "matrix" | "analytics">("overview");

  const [lastRefreshed, setLastRefreshed] = useState<string>("");

  // Custom non-blocking interactive modals/notifications
  const [showResetConfirm, setShowResetConfirm] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>("");
  const [toastType, setToastType] = useState<"success" | "error" | "info" | "">("");

  const showToast = (msg: string, type: "success" | "error" | "info" = "success") => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMessage("");
      setToastType("");
    }, 4000);
  };

  // Fetch timer for real-time admin sync
  useEffect(() => {
    let intervalId: any;
    if (isAdminLoggedIn) {
      fetchAdminData();
      intervalId = setInterval(fetchAdminData, 2000);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isAdminLoggedIn]);

  const fetchAdminData = async () => {
    try {
      const res = await fetch("/api/teams");
      const data = await res.json();
      if (data && data.teams) {
        setAdminTeamsData(data.teams);
        setLastRefreshed(new Date().toLocaleTimeString());
      }
    } catch (e) {
      console.error("Failed to sync live dashboard data:", e);
    }
  };

  // Helper shortcut buttons for standard "1~8조"
  const presetTeams = ["1조", "2조", "3조", "4조", "5조", "6조", "7조", "8조"];

  // Handle joining game
  const handleStartGame = async (teamNameSelected?: string) => {
    const finalName = (teamNameSelected || teamInput).trim();
    if (!finalName) {
      alert("⚠️ 팀 이름을 선택하거나 입력해 주세요!");
      return;
    }

    try {
      const response = await fetch("/api/teams/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamName: finalName })
      });
      const data = await response.json();
      if (response.ok) {
        setCurrentTeam(finalName);
        setScores({ strat: 0, ment: 0, res: 0, act: 0, eth: 0 });
        setRound(0);
        setSelectedOptionIndex(null);
        setSelectedDelta(null);
        setCodeInput("");
        setShowHint(false);
        setGameState("game");
      } else {
        alert(`에러: ${data.error}`);
      }
    } catch (e) {
      console.error(e);
      // Fallback to offline play if server is building
      setCurrentTeam(finalName);
      setGameState("game");
    }
  };

  // Check code decryptions (Round 3, 4, 5, 6)
  const handleCheckCode = async () => {
    const currentScenario = SCENARIOS[round];
    if (!currentScenario.code) return;

    const isCorrect = codeInput === currentScenario.code;
    if (isCorrect) {
      setShowHint(true);
      try {
        await fetch("/api/teams/submit-code", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            teamName: currentTeam,
            roundIndex: round,
            code: codeInput,
            isCorrect: true
          })
        });
      } catch (err) {
        console.error(err);
      }
    } else {
      alert("❌ 코드가 일치하지 않습니다.");
      try {
        await fetch("/api/teams/submit-code", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            teamName: currentTeam,
            roundIndex: round,
            code: codeInput,
            isCorrect: false
          })
        });
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Submit choice and transition to next round
  const handleGoToNextRound = async () => {
    if (selectedOptionIndex === null || !selectedDelta) return;

    const currentScenario = SCENARIOS[round];
    const optionText = currentScenario.options[selectedOptionIndex].txt;
    const nextRoundIndex = round + 1;

    // Apply scores locally
    const updatedScores = { ...scores };
    for (const key in selectedDelta) {
      if (Object.prototype.hasOwnProperty.call(selectedDelta, key)) {
        updatedScores[key as keyof typeof scores] += selectedDelta[key];
      }
    }
    setScores(updatedScores);

    try {
      await fetch("/api/teams/submit-choice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamName: currentTeam,
          roundIndex: round,
          optionIndex: selectedOptionIndex + 1,
          optionText,
          delta: selectedDelta,
          nextRound: nextRoundIndex
        })
      });
    } catch (e) {
      console.error(e);
    }

    if (nextRoundIndex >= SCENARIOS.length) {
      // Game end, finalize with server
      try {
        await fetch("/api/teams/finish", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            teamName: currentTeam,
            scores: updatedScores
          })
        });
      } catch (e) {
        console.error(e);
      }
      setGameState("result");
    } else {
      // Transition to next round
      setRound(nextRoundIndex);
      setSelectedOptionIndex(null);
      setSelectedDelta(null);
      setCodeInput("");
      setShowHint(false);
    }
  };

  // Admin login request
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword === "1111") {
      setIsAdminLoggedIn(true);
      setShowAdminAuth(false);
      setAdminError("");
      fetchAdminData();
    } else {
      setAdminError("비밀번호가 올바르지 않습니다. (비밀번호: 1111)");
    }
  };

  // Admin reset request
  const handleAdminReset = async () => {
    setShowResetConfirm(true);
  };

  const executeAdminReset = async () => {
    setShowResetConfirm(false);
    try {
      const response = await fetch("/api/teams/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: "1111" })
      });
      if (response.ok) {
        showToast("🧹 모든 조의 데이터가 성공적으로 리셋되었습니다.", "success");
        fetchAdminData();
      } else {
        showToast("권한이 없거나 리셋에 실패했습니다.", "error");
      }
    } catch (e) {
      console.error(e);
      showToast("네트워크 오류로 리셋하지 못했습니다.", "error");
    }
  };

  // Calculate verdict based on final scores
  const getVerdict = (scoresObj: typeof scores) => {
    const total = scoresObj.res + scoresObj.ment + scoresObj.eth + scoresObj.strat + scoresObj.act;
    
    if (scoresObj.res <= 0) {
      return {
        verdict: "⚰️ [생존 실패] 자원 고갈",
        fact: "조직의 생존과 목표 달성에 필요한 필수 자원(물자, 시간, 체력)을 모두 소진하여 팀이 멈춰 섰습니다.",
        alt: "열정이나 선의만으로는 지속적인 성과를 낼 수 없습니다. 리더는 구성원의 번아웃을 예방하고, 한정된 자원을 적재적소에 배치하는 현실적인 전략을 세워야 합니다."
      };
    } else if (scoresObj.eth <= 0) {
      return {
        verdict: "😈 [생존 성공?] 괴물 엔딩",
        fact: "단기적인 생존(실적)만을 좇아 동료와의 신뢰, 그리고 조직이 지켜야 할 핵심 가치를 무참히 저버렸습니다.",
        alt: "위기 속에서 수단과 방법을 가리지 않고 얻어낸 성과는 결코 오래갈 수 없습니다. 과정의 정당성을 잃은 조직은 결국 심각한 사일로(Silo) 현상과 핵심 인재 이탈을 겪게 됩니다."
      };
    } else if (scoresObj.ment <= 0) {
      return {
        verdict: "🤯 [생존 실패] 프래깅(Fragging) 엔딩",
        fact: "리더의 독단적인 결정과 소통 부재로 인해 조직 내 심리적 안전감이 완전히 파괴되었습니다. 외부의 위협이 아닌 내부의 불신으로 팀이 무너졌습니다.",
        alt: "위기 상황일수록 일방적인 지시보다는 구성원들의 상태를 살피고 귀를 기울여야 합니다. 진정한 위기 돌파는 구성원들의 자발적인 협력과 굳건한 팀워크에서 나옵니다."
      };
    } else if (scoresObj.act <= 0) {
      return {
        verdict: "🐢 [생존 등급: C] 거북이 생존자",
        fact: "상황 분석에만 매몰되어 정작 행동해야 할 골든타임을 놓쳤습니다. 리더의 결단력 부족이 팀을 더 큰 위험에 빠뜨렸습니다.",
        alt: "완벽한 정답이 없는 VUCA 환경에서는 '빠른 실패'와 '민첩한 실행'이 중요합니다. 때로는 불완전하더라도 신속하게 결정하고 움직여야 합니다."
      };
    } else if (scoresObj.strat <= 0) {
      return {
        verdict: "🎲 [생존 등급: C] 운빨 생존러",
        fact: "객관적인 데이터나 직무 전문성에 기반하지 않고, 오직 리더의 '감'과 '운'에 의존해 아슬아슬하게 위기를 넘겼습니다.",
        alt: "운으로 얻은 성공은 반복될 수 없습니다. 감정에 치우치거나 고정관념에 갇히지 말고, 논리적이고 전략적인 의사결정을 내리는 훈련이 필요합니다."
      };
    } else if (total >= 500) {
      return {
        verdict: "🏆 [생존 등급: S] 레전드 리더",
        fact: "냉철한 상황 분석(전략)과 과감한 결단(실행), 그리고 팀원을 포용하는 따뜻함(멘탈/윤리)까지 완벽한 밸런스를 보여주었습니다.",
        alt: "당신의 팀은 어떤 위기가 닥쳐도 스스로 해답을 찾아낼 수 있는 최고의 원팀(One-Team)입니다. 오늘 보여준 소통 방식과 협업 시너지를 현업에서도 이어가시길 바랍니다."
      };
    } else if (total >= 200) {
      return {
        verdict: "🥇 [생존 등급: A] 베테랑 생존자",
        fact: "몇 번의 딜레마 상황이 있었지만, 훌륭한 리더십과 집단 지성으로 피해를 최소화하며 생존에 성공했습니다.",
        alt: "자원과 윤리, 전략과 실행 사이에서 중심을 아주 잘 잡았습니다. 아쉬웠던 한두 번의 선택을 복기해 본다면 더욱 강력한 팀으로 성장할 수 있습니다."
      };
    } else {
      return {
        verdict: "🥈 [생존 등급: B] 상처뿐인 생존",
        fact: "끈질기게 살아남는 데는 성공했지만, 자원은 크게 소모되고 팀원들은 지쳐버린 '차악'의 결과입니다.",
        alt: "생존이라는 1차적 목표는 달성했으나 조직의 지속가능성에는 경고등이 켜졌습니다. 다음 스텝으로 넘어가기 전, 반드시 팀원들의 멘탈을 회복하고 협업 프로세스를 재점검해야 합니다."
      };
    }
  };

  // Convert scores for Radar Chart (normed to max 100%)
  const getChartData = (scoresObj: typeof scores) => {
    return [
      { subject: '전략구성', value: Math.max(0, Math.round((scoresObj.strat / MAX_BEST_SCORES.strat) * 100)), fullMark: 100 },
      { subject: '멘탈관리', value: Math.max(0, Math.round((scoresObj.ment / MAX_BEST_SCORES.ment) * 100)), fullMark: 100 },
      { subject: '자원관리', value: Math.max(0, Math.round((scoresObj.res / MAX_BEST_SCORES.res) * 100)), fullMark: 100 },
      { subject: '실행력', value: Math.max(0, Math.round((scoresObj.act / MAX_BEST_SCORES.act) * 100)), fullMark: 100 },
      { subject: '윤리(상생)', value: Math.max(0, Math.round((scoresObj.eth / MAX_BEST_SCORES.eth) * 100)), fullMark: 100 },
    ];
  };

  const currentVerdict = getVerdict(scores);
  const radarChartData = getChartData(scores);

  // Active progress percentage
  const progressPercent = Math.min(100, Math.round((round / SCENARIOS.length) * 100));

  // Sort and complete list for preset 1~6 teams in admin screen
  const getPresetWithLiveStatus = () => {
    const liveMap = new Map<string, TeamData>();
    adminTeamsData.forEach(t => liveMap.set(t.teamName, t));

    const resultList: { teamName: string; isLive: boolean; data: TeamData | null }[] = [];
    
    // Add presets 1-6 first
    presetTeams.forEach(pt => {
      if (liveMap.has(pt)) {
        resultList.push({ teamName: pt, isLive: true, data: liveMap.get(pt)! });
        liveMap.delete(pt);
      } else {
        resultList.push({ teamName: pt, isLive: false, data: null });
      }
    });

    // Add remaining custom named teams
    liveMap.forEach((data, name) => {
      resultList.push({ teamName: name, isLive: true, data });
    });

    return resultList;
  };

  const sortedPresetWithLive = getPresetWithLiveStatus();

  return (
    <div className="relative min-height-screen flex flex-col items-center justify-start p-4 md:p-8 select-none">
      
      {/* Absolute top corners utilities */}
      <div className="absolute top-4 right-4 z-50 flex items-center gap-2">
        {isAdminLoggedIn ? (
          <button 
            id="btn-admin-logout"
            onClick={() => setIsAdminLoggedIn(false)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold tracking-wider text-red-400 border border-red-500/30 rounded-full bg-red-950/40 hover:bg-red-900/60 transition cursor-pointer"
          >
            <LogOut size={12} />
            관리자 로그아웃
          </button>
        ) : (
          <button 
            id="btn-admin-login-trigger"
            onClick={() => {
              setAdminPassword("");
              setAdminError("");
              setShowAdminAuth(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold tracking-wider text-gray-400 border border-white/10 rounded-full bg-white/5 hover:bg-white/10 transition cursor-pointer"
          >
            <Lock size={12} />
            관리자 대시보드
          </button>
        )}
      </div>

      {/* Main Admin Dashboard View */}
      {isAdminLoggedIn ? (
        <div id="admin-panel-container" className="w-full max-w-7xl glass-panel-heavy rounded-2xl overflow-hidden shadow-2xl p-4 md:p-8 animate-fade-in mt-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-6 border-b border-white/10 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Database className="text-yellow-500" size={24} />
                <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
                  지금 우리 회사는 : 중앙 실시간 모니터링 관리자실
                </h1>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                각 조의 라운드별 선택 결과 및 점수 밸런스를 한 화면에서 실시간으로 대시보드 분석합니다.
              </p>
            </div>
            
            <div className="flex flex-col md:flex-row items-end md:items-center gap-3 w-full md:w-auto justify-end">
              <div className="flex items-center gap-2 text-[11px] text-gray-400 bg-black/40 border border-white/5 rounded-lg px-2.5 py-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="font-medium">실시간 자동 새로고침 중</span>
                {lastRefreshed && (
                  <span className="text-gray-500 border-l border-white/10 pl-2 font-mono">
                    최근 동기화: {lastRefreshed}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button 
                  id="btn-admin-refresh"
                  onClick={fetchAdminData}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-gray-300 border border-white/15 rounded-lg bg-white/5 hover:bg-white/10 transition cursor-pointer"
                >
                  <RefreshCw size={13} className="animate-spin-slow text-emerald-400" />
                  수동 새로고침
                </button>
                <button 
                  id="btn-admin-reset"
                  onClick={handleAdminReset}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-red-400 border border-red-500/20 rounded-lg bg-red-950/30 hover:bg-red-950/60 transition cursor-pointer"
                >
                  <RefreshCw size={13} />
                  모든 데이터 리셋
                </button>
              </div>
            </div>
          </div>

          {/* Admin Tabs */}
          <div className="flex border-b border-white/5 my-6 gap-2">
            <button 
              id="tab-overview"
              onClick={() => setActiveAdminTab("overview")}
              className={`px-4 py-2.5 text-xs font-black tracking-wider transition border-b-2 cursor-pointer ${
                activeAdminTab === "overview" 
                  ? "border-red-500 text-red-400" 
                  : "border-transparent text-gray-400 hover:text-white"
              }`}
            >
              종합 현황판 (OVERVIEW)
            </button>
            <button 
              id="tab-matrix"
              onClick={() => setActiveAdminTab("matrix")}
              className={`px-4 py-2.5 text-xs font-black tracking-wider transition border-b-2 cursor-pointer ${
                activeAdminTab === "matrix" 
                  ? "border-red-500 text-red-400" 
                  : "border-transparent text-gray-400 hover:text-white"
              }`}
            >
              선택 결과 매트릭스 (ANSWER MATRIX)
            </button>
            <button 
              id="tab-analytics"
              onClick={() => setActiveAdminTab("analytics")}
              className={`px-4 py-2.5 text-xs font-black tracking-wider transition border-b-2 cursor-pointer ${
                activeAdminTab === "analytics" 
                  ? "border-red-500 text-red-400" 
                  : "border-transparent text-gray-400 hover:text-white"
              }`}
            >
              리더십 통계 비교 (ANALYTICS)
            </button>
          </div>

          {/* TAB 1: Overview */}
          {activeAdminTab === "overview" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedPresetWithLive.map((item, idx) => {
                const isLive = item.isLive;
                const team = item.data;

                return (
                  <div 
                    key={item.teamName} 
                    id={`admin-team-card-${item.teamName}`}
                    className={`rounded-xl border p-5 flex flex-col justify-between transition-all duration-300 ${
                      isLive 
                        ? team?.isFinished 
                          ? "bg-emerald-950/20 border-emerald-500/30 shadow-emerald-950/20 shadow-md" 
                          : "bg-red-950/10 border-red-500/20 shadow-lg"
                        : "bg-white/2 border-white/5 opacity-50"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-xs font-mono font-bold text-gray-400">TEAM {idx + 1}</span>
                        <div className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${isLive ? (team?.isFinished ? "bg-emerald-500 animate-pulse" : "bg-red-500 animate-pulse") : "bg-gray-600"}`} />
                          <span className="text-[10px] font-bold tracking-widest uppercase">
                            {isLive ? (team?.isFinished ? "완료됨" : "시뮬레이션 중") : "참여 대기"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-baseline justify-between">
                        <h3 className="text-xl font-black text-white">{item.teamName}</h3>
                        {isLive && team && (
                          <div className="text-xs text-yellow-400 font-mono font-black">
                            {team.totalScore}점
                          </div>
                        )}
                      </div>

                      {isLive && team ? (
                        <div className="mt-4 space-y-3">
                          {/* Round progress bar */}
                          <div>
                            <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                              <span>진행도</span>
                              <span className="font-bold">{team.currentRound} / 6 라운드</span>
                            </div>
                            <div className="w-full bg-black/40 h-2 rounded-full overflow-hidden border border-white/5">
                              <div 
                                className={`h-full transition-all duration-500 ${team.isFinished ? "bg-emerald-500" : "bg-red-500"}`}
                                style={{ width: `${(team.currentRound / 6) * 100}%` }}
                              />
                            </div>
                          </div>

                          {/* Stat items */}
                          <div className="grid grid-cols-5 gap-1 pt-2 border-t border-white/5 text-center">
                            <div className="bg-black/35 rounded py-1.5">
                              <div className="text-[9px] text-gray-400">전략</div>
                              <div className="text-xs font-bold text-white">{team.scores.strat}</div>
                            </div>
                            <div className="bg-black/35 rounded py-1.5">
                              <div className="text-[9px] text-gray-400">멘탈</div>
                              <div className="text-xs font-bold text-white">{team.scores.ment}</div>
                            </div>
                            <div className="bg-black/35 rounded py-1.5">
                              <div className="text-[9px] text-gray-400">자원</div>
                              <div className="text-xs font-bold text-white">{team.scores.res}</div>
                            </div>
                            <div className="bg-black/35 rounded py-1.5">
                              <div className="text-[9px] text-gray-400">실행</div>
                              <div className="text-xs font-bold text-white">{team.scores.act}</div>
                            </div>
                            <div className="bg-black/35 rounded py-1.5">
                              <div className="text-[9px] text-gray-400">윤리</div>
                              <div className="text-xs font-bold text-white">{team.scores.eth}</div>
                            </div>
                          </div>

                          {/* Verdict preview */}
                          {team.isFinished && (
                            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-2 mt-3">
                              <div className="text-[10px] font-semibold text-emerald-400">최종 랭크 판정</div>
                              <div className="text-xs font-black text-white mt-0.5 truncate">
                                {getVerdict(team.scores).verdict}
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="mt-8 py-4 text-center border border-dashed border-white/5 rounded-xl bg-black/10">
                          <p className="text-xs text-gray-500">참가자가 접속하여 조 이름을<br />등록하면 활성화됩니다.</p>
                        </div>
                      )}
                    </div>

                    {isLive && team && (
                      <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[10px] text-gray-500 font-mono">
                        <div className="flex items-center gap-1">
                          <Clock size={10} />
                          <span>최근 활동: {new Date(team.lastActive).toLocaleTimeString()}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 2: Answer Matrix */}
          {activeAdminTab === "matrix" && (
            <div className="overflow-x-auto w-full bg-black/25 rounded-xl border border-white/10 p-4">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-gray-400 uppercase tracking-widest text-[10px]">
                    <th className="py-3 px-4">팀명</th>
                    <th className="py-3 px-4 text-center">진행도</th>
                    {SCENARIOS.map((s, idx) => (
                      <th key={idx} className="py-3 px-4 min-w-[140px] text-center">
                        R{idx + 1}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {sortedPresetWithLive.map((item, idx) => {
                    const isLive = item.isLive;
                    const team = item.data;

                    return (
                      <tr 
                        key={item.teamName} 
                        id={`matrix-row-${item.teamName}`}
                        className={`hover:bg-white/5 transition ${isLive ? "text-white" : "text-gray-600"}`}
                      >
                        <td className="py-4 px-4 font-black text-sm">
                          {item.teamName}
                          {!isLive && <span className="ml-2 text-[9px] text-gray-500 font-normal">(대기)</span>}
                        </td>
                        <td className="py-4 px-4 text-center">
                          {isLive && team ? (
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${team.isFinished ? "bg-emerald-950/50 text-emerald-400 border border-emerald-500/30" : "bg-red-950/50 text-red-400 border border-red-500/30"}`}>
                              {team.currentRound}/6
                            </span>
                          ) : (
                            <span className="text-gray-600">-</span>
                          )}
                        </td>
                        {SCENARIOS.map((s, rIdx) => {
                          if (!isLive || !team) {
                            return <td key={rIdx} className="py-4 px-4 text-center text-gray-700">-</td>;
                          }
                          const answer = team.answers[rIdx];
                          const codeStatus = team.codes[rIdx];

                          return (
                            <td key={rIdx} className="py-4 px-3 text-center align-top">
                              {/* Answer selection box */}
                              {answer ? (
                                <div className="p-2 rounded bg-white/5 border border-white/10 text-left">
                                  <div className="font-bold text-red-400 mb-0.5">선택: {answer.optionIndex}번</div>
                                  <div className="text-[10px] text-gray-300 leading-tight line-clamp-2" title={answer.optionText}>
                                    {answer.optionText.replace(/^\d+\.\s*/, "")}
                                  </div>
                                </div>
                              ) : (
                                <div className="text-gray-500 py-2 text-[11px] italic">
                                  {team.currentRound > rIdx ? "건너뜀" : "대기 중"}
                                </div>
                              )}

                              {/* Code entries check */}
                              {s.code && (
                                <div className="mt-1.5 flex items-center justify-center gap-1">
                                  <Key size={10} className="text-yellow-500" />
                                  <span className="text-[9px] font-mono">
                                    {codeStatus ? (
                                      codeStatus.isCorrect ? (
                                        <span className="text-emerald-400 font-bold">해독성공({codeStatus.code})</span>
                                      ) : (
                                        <span className="text-red-400 font-bold">실패({codeStatus.code})</span>
                                      )
                                    ) : (
                                      <span className="text-gray-500">미시도</span>
                                    )}
                                  </span>
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: Analytics Comparison */}
          {activeAdminTab === "analytics" && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Score balance chart */}
                <div className="bg-black/25 rounded-xl border border-white/10 p-6">
                  <h3 className="text-sm font-bold text-gray-300 mb-4 flex items-center gap-2">
                    <Activity size={16} className="text-red-500" />
                    팀별 리더십 총점 및 누적 밸런스 비교
                  </h3>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={adminTeamsData}
                        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="teamName" stroke="#aaa" />
                        <YAxis stroke="#aaa" />
                        <Tooltip contentStyle={{ backgroundColor: "#111", borderColor: "rgba(255,255,255,0.1)", color: "#fff" }} />
                        <Legend />
                        <Bar dataKey="scores.strat" name="전략구성" fill="#e74c3c" stackId="a" />
                        <Bar dataKey="scores.ment" name="멘탈관리" fill="#f1c40f" stackId="a" />
                        <Bar dataKey="scores.res" name="자원관리" fill="#3498db" stackId="a" />
                        <Bar dataKey="scores.act" name="실행력" fill="#9b59b6" stackId="a" />
                        <Bar dataKey="scores.eth" name="윤리(상생)" fill="#2ecc71" stackId="a" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Team Status Summary Chart */}
                <div className="bg-black/25 rounded-xl border border-white/10 p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-gray-300 mb-4 flex items-center gap-2">
                      <Trophy size={16} className="text-yellow-500" />
                      리더십 종합 순위표
                    </h3>
                    <div className="space-y-3">
                      {adminTeamsData.length === 0 ? (
                        <div className="text-center py-12 text-gray-500 text-xs">
                          현재 시뮬레이션을 완료하거나 진행 중인 팀이 없습니다.
                        </div>
                      ) : (
                        [...adminTeamsData]
                          .sort((a, b) => b.totalScore - a.totalScore)
                          .map((team, idx) => {
                            const rankColor = idx === 0 ? "text-yellow-400" : idx === 1 ? "text-slate-300" : idx === 2 ? "text-amber-600" : "text-gray-500";
                            return (
                              <div key={team.teamName} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5">
                                <div className="flex items-center gap-3">
                                  <span className={`font-mono font-black text-sm ${rankColor}`}>#{idx + 1}</span>
                                  <span className="font-bold text-white">{team.teamName}</span>
                                  <span className="text-[10px] text-gray-400 px-1.5 py-0.5 rounded bg-white/5">
                                    R{team.currentRound}/6
                                  </span>
                                </div>
                                <div className="text-right">
                                  <div className="text-xs font-black text-yellow-400">{team.totalScore}점</div>
                                  <div className="text-[9px] text-gray-400 mt-0.5">
                                    {getVerdict(team.scores).verdict}
                                  </div>
                                </div>
                              </div>
                            );
                          })
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 pt-4 border-t border-white/10 text-center">
            <button 
              id="btn-admin-close"
              onClick={() => setIsAdminLoggedIn(false)}
              className="px-6 py-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded-full text-xs font-bold text-white transition cursor-pointer"
            >
              사용자 시뮬레이터로 돌아가기
            </button>
          </div>
        </div>
      ) : (
        /* STANDARD USER GAME / PLAY VIEW */
        <div id="game-main-panel" className="w-full max-w-[900px] glass-panel rounded-2xl overflow-hidden shadow-2xl flex flex-col relative my-6">
          
          {/* Top Progress bar indicators */}
          {gameState === "game" && (
            <div className="absolute top-0 left-0 right-0 h-1 bg-white/5 z-20">
              <div 
                className="h-full bg-red-600 transition-all duration-500 shadow-[0_0_12px_rgba(231,76,60,0.8)]"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          )}

          {/* App Header */}
          <div className="header flex flex-col items-center">
            <h1 className="text-3xl md:text-4xl font-black text-red-600 uppercase tracking-tight text-center drop-shadow-[0_2px_12px_rgba(231,76,60,0.4)]">
              지금 우리 회사는
            </h1>
            <p className="text-xs tracking-[0.25em] text-gray-400 font-light mt-1.5 uppercase">
              Corporate Survival Simulation
            </p>
            <div className="creator text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-2">
              Created by BridgeTalk COMPANY
            </div>
            
            {/* Live team badge in header */}
            {currentTeam && (
              <div id="user-team-badge" className="mt-4 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-yellow-500/30 bg-yellow-500/10 text-yellow-500 font-bold text-xs tracking-wide">
                <Users size={12} />
                TEAM : {currentTeam}
              </div>
            )}
          </div>

          {/* STAGE 1: INTRO (TEAM INPUT) */}
          {gameState === "intro" && (
            <div id="intro-view" className="p-6 md:p-10 flex flex-col items-center animate-fade-in text-center">
              <p className="text-sm md:text-base leading-loose text-gray-300 max-w-2xl">
                정체불명의 바이러스가 사내에 퍼졌습니다.<br />
                당신이 알고 있는 '영화 속 좀비 상식'은 이곳에서 통하지 않을 수 있습니다.<br /><br />
                <span className="text-red-500 font-black">데이터(Hint)</span>를 분석하고, <span className="text-yellow-500 font-black">인적 자원(Profile)</span>을 활용하십시오.<br />
                리더의 판단 하나가 팀의 생존을 결정합니다.
              </p>

              <div className="w-full max-w-xl mt-10 space-y-6">
                <div className="text-center">
                  <div className="text-xs font-black text-red-500 tracking-[0.2em] uppercase mb-1">
                    Team Selection
                  </div>
                  <h3 className="text-lg font-black text-white">소속 조를 터치하여 주십시오</h3>
                  <p className="text-xs text-gray-400 mt-1">
                    별도의 이름 입력 없이 아래의 해당하는 조를 터치하시면 즉시 시뮬레이션이 진행됩니다.
                  </p>
                </div>
                
                {/* 1~8조 grid select buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {presetTeams.map((pt, index) => (
                    <button
                      key={pt}
                      id={`preset-team-${pt}`}
                      onClick={() => {
                        setTeamInput(pt);
                        handleStartGame(pt);
                      }}
                      className="group relative py-5 px-3 bg-white/5 border border-white/10 rounded-xl hover:bg-red-500 hover:border-red-600 hover:shadow-[0_0_15px_rgba(239,68,68,0.25)] text-white transition-all duration-300 hover:scale-[1.03] active:scale-95 cursor-pointer flex flex-col items-center justify-center gap-1 overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 w-8 h-8 bg-white/5 rounded-bl-full group-hover:bg-white/10 transition-all duration-300" />
                      <span className="text-[10px] font-bold text-gray-400 tracking-wider font-mono">TEAM 0{index + 1}</span>
                      <span className="text-lg font-black text-white transition-colors">{pt}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 2: GAMEPLAY LOOP (ROUND 1 ~ 6) */}
          {gameState === "game" && (
            <div id="gameplay-view" className="p-6 md:p-10 flex flex-col gap-6 animate-fade-in">
              
              {/* Scenario Narrative card */}
              <div className="p-6 border-l-4 border-red-500 rounded-xl bg-black/30 border border-white/5 leading-relaxed">
                <span className="text-red-500 text-xs tracking-widest uppercase font-black block mb-1">
                  {SCENARIOS[round].title}
                </span>
                <div 
                  className="text-white text-base md:text-lg font-black leading-loose"
                  dangerouslySetInnerHTML={{ __html: SCENARIOS[round].desc }}
                />
              </div>

              {/* Secret Code decoding block (Round 3 ~ 6) */}
              {SCENARIOS[round].code ? (
                <div id="code-entry-card" className="p-5 rounded-xl border border-white/10 bg-black/20 flex flex-col items-center gap-3">
                  <span className="text-xs text-gray-400 font-bold flex items-center gap-1.5">
                    <Key size={13} className="text-yellow-500" />
                    🗝️ 생존 코드 (4자리 숫자) 해독:
                  </span>
                  <div className="flex items-center gap-3 w-full max-w-xs">
                    <input 
                      type="text"
                      id="input-round-code"
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value)}
                      placeholder="0000"
                      maxLength={4}
                      className="flex-1 py-2 px-3 text-center tracking-[0.3em] font-mono font-bold text-base bg-black/40 border border-white/10 rounded-lg text-white"
                    />
                    <button 
                      id="btn-code-decrypt"
                      onClick={handleCheckCode}
                      className="px-4 py-2 text-xs font-bold bg-white/5 border border-white/10 hover:bg-yellow-500 hover:text-black rounded-lg transition cursor-pointer"
                    >
                      해독
                    </button>
                  </div>

                  {/* Revealed hint */}
                  {showHint ? (
                    <div id="box-code-hint" className="w-full mt-3 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 text-xs md:text-sm leading-relaxed whitespace-pre-line font-medium animate-fade-in">
                      {SCENARIOS[round].hint}
                    </div>
                  ) : (
                    <p className="text-[10px] text-gray-500">올바른 4자리 생존 코드를 입력하면 연구 분석 데이터가 해독됩니다.</p>
                  )}
                </div>
              ) : (
                /* Round 1, 2 default analysis hints */
                <div id="box-default-hint" className="p-5 rounded-xl bg-blue-500/5 border border-blue-500/25 text-blue-400 text-xs md:text-sm leading-relaxed whitespace-pre-line font-medium">
                  {SCENARIOS[round].hint}
                </div>
              )}

              {/* Decision Options list */}
              <div className="space-y-3.5 mt-2">
                <div className="text-xs font-black tracking-widest text-gray-400 mb-1">판단 및 결정 사항 :</div>
                {SCENARIOS[round].options.map((opt, oIdx) => (
                  <button
                    key={oIdx}
                    id={`option-${oIdx}`}
                    onClick={() => {
                      setSelectedOptionIndex(oIdx);
                      setSelectedDelta(opt.delta);
                    }}
                    className={`w-full text-left p-4 rounded-xl border transition-all duration-200 text-sm md:text-base leading-normal flex items-start gap-3 cursor-pointer ${
                      selectedOptionIndex === oIdx 
                        ? "bg-red-500/20 border-red-500 text-white shadow-[0_0_15px_rgba(231,76,60,0.25)]" 
                        : "bg-white/3 border-white/5 text-gray-300 hover:bg-white/5"
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold border shrink-0 mt-0.5 ${
                      selectedOptionIndex === oIdx 
                        ? "bg-red-600 border-red-500 text-white" 
                        : "border-white/20 text-gray-400"
                    }`}>
                      {oIdx + 1}
                    </span>
                    <span className="font-semibold">{opt.txt.replace(/^\d+\.\s*/, "")}</span>
                  </button>
                ))}
              </div>

              {/* Confirm & Proceed Button */}
              {selectedOptionIndex !== null && (
                <div id="box-confirm-next" className="text-center mt-6 animate-fade-in">
                  <button 
                    id="btn-confirm-choice"
                    onClick={handleGoToNextRound}
                    className="px-10 py-4 rounded-full bg-yellow-500 text-black font-black text-sm md:text-base tracking-wider hover:scale-105 active:scale-95 transition shadow-[0_6px_20px_rgba(241,196,15,0.4)] flex items-center justify-center gap-1 mx-auto cursor-pointer"
                  >
                    결정 확인 및 이동
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}

            </div>
          )}

          {/* STAGE 3: MISSION REPORT (RESULTS) */}
          {gameState === "result" && (
            <div id="result-view" className="p-6 md:p-10 flex flex-col gap-6 animate-fade-in text-center">
              <div>
                <h2 className="text-red-500 font-black text-2xl tracking-widest uppercase">
                  Mission Report
                </h2>
                <h3 className="text-white text-base font-bold mt-1">
                  TEAM : <span className="text-yellow-400 text-lg font-extrabold">{currentTeam}</span>
                </h3>
              </div>

              {/* Radar Chart Display */}
              <div id="box-radar-chart" className="w-full max-w-[450px] h-[320px] mx-auto my-4 bg-black/15 rounded-xl border border-white/5 p-4 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarChartData}>
                    <PolarGrid stroke="rgba(255,255,255,0.08)" />
                    <PolarAngleAxis dataKey="subject" stroke="#ccc" tick={{ fill: '#ccc', fontSize: 11 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#444" tick={false} />
                    <Radar 
                      name="리더십 밸런스 달성률" 
                      dataKey="value" 
                      stroke="#e74c3c" 
                      fill="#e74c3c" 
                      fillOpacity={0.35} 
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              {/* Detailed Category Scores badges */}
              <div className="flex flex-wrap justify-center gap-2 mb-2">
                <span className="px-3 py-1.5 rounded-full border border-red-500/30 bg-red-950/20 text-red-400 font-bold text-xs">
                  전략구성: {scores.strat}
                </span>
                <span className="px-3 py-1.5 rounded-full border border-yellow-500/30 bg-yellow-950/20 text-yellow-400 font-bold text-xs">
                  멘탈관리: {scores.ment}
                </span>
                <span className="px-3 py-1.5 rounded-full border border-sky-500/30 bg-sky-950/20 text-sky-400 font-bold text-xs">
                  자원관리: {scores.res}
                </span>
                <span className="px-3 py-1.5 rounded-full border border-purple-500/30 bg-purple-950/20 text-purple-400 font-bold text-xs">
                  실행력: {scores.act}
                </span>
                <span className="px-3 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-950/20 text-emerald-400 font-bold text-xs">
                  윤리상생: {scores.eth}
                </span>
              </div>

              {/* Final Verdict Cards */}
              <div className="p-6 md:p-8 rounded-xl border border-white/10 bg-black/30 text-left space-y-4 max-w-2xl mx-auto">
                <div className="text-center pb-3 border-b border-white/5">
                  <span className="text-red-500 text-xs font-black tracking-widest uppercase">최종 리더십 판정</span>
                  <h4 className="text-xl md:text-2xl font-black text-white mt-1">
                    {currentVerdict.verdict}
                  </h4>
                </div>
                
                <div>
                  <span className="text-xs font-black text-gray-400 block mb-1">🔍 [사실 인식]</span>
                  <p className="text-sm text-gray-300 leading-relaxed font-medium">
                    {currentVerdict.fact}
                  </p>
                </div>
                
                <div className="pt-2 border-t border-white/5">
                  <span className="text-xs font-black text-yellow-500 block mb-1">💡 [대안 제시]</span>
                  <p className="text-sm text-gray-400 leading-relaxed italic border-l-2 border-yellow-500/50 pl-3">
                    {currentVerdict.alt}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <button 
                  id="btn-result-restart"
                  onClick={() => {
                    setGameState("intro");
                    setCurrentTeam("");
                    setTeamInput("");
                  }}
                  className="px-8 py-3.5 bg-red-600 hover:bg-red-700 active:scale-95 text-white font-black text-sm tracking-wider rounded-full transition shadow-[0_4px_15px_rgba(231,76,60,0.3)] mx-auto flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw size={14} />
                  시뮬레이션 다시 시작하기
                </button>
              </div>

            </div>
          )}

        </div>
      )}

      {/* Admin Passcode Authentication Modal */}
      {showAdminAuth && (
        <div id="admin-auth-modal" className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md glass-panel-heavy p-6 md:p-8 rounded-2xl border border-white/10 shadow-2xl animate-fade-in relative">
            <button 
              id="btn-admin-auth-close"
              onClick={() => setShowAdminAuth(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition cursor-pointer font-bold"
            >
              ✕
            </button>
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center mb-4">
                <Lock className="text-red-500" size={20} />
              </div>
              <h2 className="text-lg font-black text-white">중앙 관리자 로그인</h2>
              <p className="text-xs text-gray-400 mt-1 max-w-xs">
                실시간 6개 팀의 선택 현황과 모니터링 대시보드에 접근하기 위해 보안 코드를 입력해 주세요.
              </p>
              
              <form onSubmit={handleAdminLogin} className="w-full mt-6 space-y-4">
                <div>
                  <input 
                    type="password"
                    id="input-admin-passcode"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="비밀번호 4자리 입력"
                    maxLength={4}
                    autoFocus
                    className="w-full py-3 px-4 text-center tracking-[0.5em] font-mono font-bold text-base bg-black/40 border border-white/10 rounded-xl text-white focus:outline-none focus:border-red-500"
                  />
                  {adminError && (
                    <p className="text-red-400 text-xs mt-2 font-bold">{adminError}</p>
                  )}
                </div>
                
                <button 
                  type="submit"
                  id="btn-admin-auth-submit"
                  className="w-full py-3 bg-red-600 hover:bg-red-700 text-white text-xs font-black tracking-widest rounded-xl transition cursor-pointer uppercase"
                >
                  보안 연결 확인
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Custom Reset Confirmation Modal */}
      {showResetConfirm && (
        <div id="reset-confirm-modal" className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-[100]">
          <div className="w-full max-w-md bg-[#0f0f13] p-6 md:p-8 rounded-2xl border border-red-500/20 shadow-2xl animate-fade-in relative">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center mb-4">
                <AlertTriangle className="text-red-500 animate-pulse" size={24} />
              </div>
              <h2 className="text-lg font-black text-white">⚠️ 전팀 데이터 영구 삭제 경고</h2>
              <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                정말 모든 조의 실시간 응답 및 시뮬레이션 데이터를 <strong className="text-red-400 font-bold">영구적으로 삭제</strong>하시겠습니까? 이 작업은 되돌릴 수 없습니다.
              </p>
              
              <div className="flex items-center gap-3 w-full mt-6">
                <button
                  id="btn-confirm-reset-cancel"
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 py-3 px-4 bg-white/5 border border-white/10 text-gray-300 rounded-xl hover:bg-white/10 text-xs font-bold transition cursor-pointer"
                >
                  취소 (Cancel)
                </button>
                <button
                  id="btn-confirm-reset-execute"
                  onClick={executeAdminReset}
                  className="flex-1 py-3 px-4 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-black transition cursor-pointer shadow-[0_4px_15px_rgba(220,38,38,0.3)]"
                >
                  예, 리셋합니다 (Reset)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Custom Toast Notifications */}
      {toastMessage && (
        <div 
          id="custom-admin-toast"
          className={`fixed bottom-6 right-6 px-5 py-4 rounded-xl border shadow-2xl flex items-center gap-3 z-[110] transition-all duration-300 ${
            toastType === "success" 
              ? "bg-emerald-950/90 border-emerald-500/30 text-emerald-300" 
              : toastType === "error" 
              ? "bg-red-950/90 border-red-500/30 text-red-300"
              : "bg-slate-950/90 border-slate-500/30 text-slate-300"
          }`}
        >
          {toastType === "success" ? (
            <CheckCircle2 size={18} className="text-emerald-400" />
          ) : toastType === "error" ? (
            <XCircle size={18} className="text-red-400" />
          ) : (
            <Activity size={18} className="text-blue-400" />
          )}
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

    </div>
  );
}
