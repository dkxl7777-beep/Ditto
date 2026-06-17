import React, { useState, useEffect } from "react";
import { 
  Sparkles, MessageSquare, Play, FileText, ChevronRight, 
  HelpCircle, Lightbulb, BookOpen, Stars, AlertCircle 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ChatMessage, PowerPointData, ReportData } from "./types";
import DittoChat from "./components/DittoChat";
import DittoSlides from "./components/DittoSlides";
import DittoReport from "./components/DittoReport";

const FUN_LOADING_MESSAGES = [
  "🤖 디토 로봇의 발표 인공지능 두뇌를 힘차게 회전하는 중...",
  "⚡ 발표 광선 레이저에 5학년 특급 비밀 연료를 채우는 중...",
  "✍️ 필기 소리가 가득한 노트 패드 위에 슬라이드 밑그림을 그리는 중...",
  "🏫 발표 단상 앞에 서서 친구들이 모두 손뼉 칠 기발한 유머를 구상하는 중...",
  "🌈 지식이 몽실몽실 자라는 구름 사다리를 타며 단어를 모으는 중...",
  "🎪 선생님과 교실 친구들이 눈을 똥그랗게 뜨고 집중할 비밀 작전 수립 중..."
];

export default function App() {
  const [topic, setTopic] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [hasStarted, setHasStarted] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "slides" | "report">("chat");

  // Core App Data States
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [slidesData, setSlidesData] = useState<PowerPointData | null>(null);
  const [reportData, setReportData] = useState<ReportData | null>(null);

  // States for API Wait Loaders
  const [loadingChat, setLoadingChat] = useState(false);
  const [loadingPPT, setLoadingPPT] = useState(false);
  const [loadingReport, setLoadingReport] = useState(false);
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);
  const [generalError, setGeneralError] = useState<string | null>(null);

  // Rotate custom loading cards if loading is in progress
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loadingPPT || loadingReport) {
      interval = setInterval(() => {
        setLoadingMsgIdx((prev) => (prev + 1) % FUN_LOADING_MESSAGES.length);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [loadingPPT, loadingReport]);

  // Initial welcome trigger when child specifies their topic
  const startPresentationMission = async (chosenTopic?: string) => {
    const finalTopic = chosenTopic || topic;
    if (!finalTopic.trim()) {
      setGeneralError("친구야! 발표하고 싶은 신나는 주제를 꼭 적어줘!");
      return;
    }
    setGeneralError(null);
    setHasStarted(true);
    setTopic(finalTopic);
    setActiveTab("chat");

    // Welcome message payload
    setLoadingChat(true);
    try {
      const response = await fetch("/api/ditto/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: finalTopic,
          history: [],
          message: `안녕 디토! 나는 오늘 '${finalTopic}' 주제로 멋진 발표를 성사시키고 싶어! 발표 계획의 첫걸음을 떼어줘!`
        }),
      });

      if (!response.ok) {
        throw new Error("서버와의 통신이 원활하지 않아 대답을 듣지 못했어요.");
      }

      const resJson = await response.json();
      const initialMessage: ChatMessage = {
        id: "wel-1",
        role: "model",
        parts: resJson.text,
        timestamp: new Date()
      };
      setChatHistory([initialMessage]);
    } catch (err: any) {
      console.error(err);
      setGeneralError(err.message || "디토 로봇과의 연결이 불안정합니다. 설정에서 비밀 키를 확인하고 다시 해 보세요!");
    } finally {
      setLoadingChat(false);
    }
  };

  // Chat message send handler
  const sendChatMessage = async (msgText: string) => {
    if (!msgText.trim()) return;
    setGeneralError(null);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      parts: msgText,
      timestamp: new Date()
    };

    setChatHistory((prev) => [...prev, userMsg]);
    setLoadingChat(true);

    try {
      const historyPayload = chatHistory.map((h) => ({
        role: h.role,
        parts: h.parts
      }));

      const response = await fetch("/api/ditto/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          history: historyPayload,
          message: msgText
        }),
      });

      if (!response.ok) {
        throw new Error("디토가 질문을 해독하지 못했습니다. 다시 조심히 전송해봐요.");
      }

      const resJson = await response.json();
      const dittoMsg: ChatMessage = {
        id: `d-${Date.now()}`,
        role: "model",
        parts: resJson.text,
        timestamp: new Date()
      };
      setChatHistory((prev) => [...prev, dittoMsg]);
    } catch (err: any) {
      console.error(err);
      setGeneralError(err.message || "서버 통신에 일시적인 지연이 일어났어요.");
    } finally {
      setLoadingChat(false);
    }
  };

  // Slide Deck generator
  const generateSlidesAction = async () => {
    setGeneralError(null);
    setLoadingPPT(true);
    setLoadingMsgIdx(0);

    try {
      const response = await fetch("/api/ditto/generate-ppt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, additionalNotes }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "슬라이드를 짜는 데 실패했어요.");
      }

      const parsedData: PowerPointData = await response.json();
      setSlidesData(parsedData);
      setActiveTab("slides");
    } catch (err: any) {
      console.error(err);
      setGeneralError(err.message || "슬라이드를 구축 중 로봇 칩에 오류가 발견되었습니다. 다시 한번 클릭해주세요.");
    } finally {
      setLoadingPPT(false);
    }
  };

  // Detailed Report printable card generator
  const generateReportAction = async () => {
    if (!slidesData) {
      setGeneralError("보고서를 작성하기 전에, 먼저 [📺 PPT/슬라이드 자료]를 생성해 줘! 그래야 뼈대를 갖출 수 있어.");
      return;
    }

    setGeneralError(null);
    setLoadingReport(true);
    setLoadingMsgIdx(3); // Start with fun classroom report quotes

    try {
      const response = await fetch("/api/ditto/generate-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, slides: slidesData.slides }),
      });

      if (!response.ok) {
        throw new Error("보고서 데이터를 설계하지 못했습니다.");
      }

      const parsedReport: ReportData = await response.json();
      setReportData(parsedReport);
      setActiveTab("report");
    } catch (err: any) {
      console.error(err);
      setGeneralError(err.message || "기획 레포트를 인쇄하려던 찰나 파일이 뭉개졌어요. 재시도 해주세요!");
    } finally {
      setLoadingReport(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-12 flex flex-col">
      {/* Visual Navigation Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 print:hidden shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-3xl animate-bounce select-none">🤖</span>
            <div>
              <span className="font-gaegu text-2xl font-black text-slate-900 tracking-wide">
                디토 5학년 발표 발전소
              </span>
              <span className="hidden sm:inline-block text-[10px] bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold px-2 py-0.5 rounded-full ml-2">
                초등 학습 코치
              </span>
            </div>
          </div>

          {hasStarted && (
            <div className="flex items-center gap-1.5 bg-slate-100/80 p-1 rounded-xl text-xs font-bold font-gaegu">
              <button
                onClick={() => setActiveTab("chat")}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all flex items-center gap-1 ${
                  activeTab === "chat" ? "bg-white text-indigo-600 shadow-3xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                💬 회의실
              </button>
              <button
                onClick={() => {
                  if (slidesData) setActiveTab("slides");
                  else generateSlidesAction();
                }}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all flex items-center gap-1 ${
                  activeTab === "slides" ? "bg-white text-indigo-600 shadow-3xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                📺 슬라이드 & PPT
              </button>
              <button
                onClick={() => {
                  if (reportData) setActiveTab("report");
                  else generateReportAction();
                }}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all flex items-center gap-1 ${
                  activeTab === "report" ? "bg-white text-indigo-600 shadow-3xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                📄 제출 계획서
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Container Area */}
      <main className="max-w-6xl mx-auto px-4 flex-1 py-8 w-full print:p-0 print:max-w-none">
        
        {/* Error notification board */}
        {generalError && (
          <div className="mb-6 bg-rose-50 border-2 border-rose-100 text-rose-800 p-4 rounded-2xl flex items-start gap-2.5 text-sm print:hidden">
            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">발표 대장 꼬마 경보!</p>
              <p className="opacity-90">{generalError}</p>
            </div>
          </div>
        )}

        {/* Phase A: Introductory Cover Dashboard (Triggered if hasStarted is false) */}
        {!hasStarted ? (
          <div className="max-w-2xl mx-auto my-6 space-y-8">
            <div className="text-center space-y-3">
              <motion.div
                initial={{ rotate: -10, scale: 0.8 }}
                animate={{ rotate: 0, scale: 1 }}
                className="w-24 h-24 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-3xl flex items-center justify-center text-5xl shadow-lg mx-auto"
              >
                🤖
              </motion.div>
              <h1 className="font-gaegu text-5xl font-black text-slate-900 tracking-tight">
                안녕! 너의 5학년 발표 파트너, <span className="text-indigo-600 underline">디토</span>야!
              </h1>
              <p className="text-slate-500 text-sm max-w-md mx-auto leading-relaxed">
                중요한 수업 발표를 앞두고 심장이 두근두근 떨리니? 나랑 같이 즐겁게 상상해봐! 클릭 한 번으로 대본 연습용 슬라이드와 만점 계획 보고서가 쏟아져!
              </p>
            </div>

            {/* Notebook style startup card */}
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="bg-white border-2 border-slate-200 rounded-4xl p-6 sm:p-8 shadow-sm space-y-6 relative"
            >
              <div className="absolute top-4 right-6 text-3xl select-none animate-pulse">💡</div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                    <Stars className="w-4 h-4 text-amber-500 animate-spin" />
                    1단계: 이번에 발표하고 싶은 가장 해보고 싶은 주제를 알려줘!
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="예: 독도를 지킨 안용복 대단해요!, 멸종위기 시베리아 호랑이 지키기"
                    className="w-full p-4 bg-slate-50 border-2 border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-base font-medium transition-all focus:outline-hidden text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-indigo-500" />
                    2단계: 발표 대본에 꼭 넣고 싶은 친구들 대상 요구사항이 있니? (선택)
                  </label>
                  <input
                    type="text"
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                    placeholder="예: 친구들이 박장대소할 재미있는 수수께끼 퀴즈나 삼행시를 한 줄 넣어줘!"
                    className="w-full p-3.5 bg-slate-50 border-2 border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-sm transition-all focus:outline-hidden text-slate-800"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => startPresentationMission()}
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-gaegu text-2xl font-bold py-4 px-6 rounded-2xl shadow-md cursor-pointer transition-all flex items-center justify-center gap-2 group"
                >
                  🚀 디토 소환하고 발표 수립 작전 시작!
                  <ChevronRight className="w-6 h-6 group-hover:translate-x-1.5 transition-transform" />
                </button>
              </div>

              {/* Sample Quick topics selector chips */}
              <div className="border-t border-slate-100 pt-5 space-y-2">
                <span className="text-xs text-slate-400 font-bold block">🔥 5학년 교과서 추천 주제로 빠르게 시작하기:</span>
                <div className="flex flex-wrap gap-2 text-xs">
                  <button
                    onClick={() => {
                      setTopic("기후 변화의 무서움과 탄소 감소 실천 방안 🌍");
                      startPresentationMission("기후 변화의 무서움과 탄소 감소 실천 방안 🌍");
                    }}
                    className="bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 px-3 py-1.5 rounded-full cursor-pointer transition-all text-slate-700 font-medium"
                  >
                    🌱 환경 오염의 기후 위기
                  </button>
                  <button
                    onClick={() => {
                      setTopic("임진왜란과 이순신의 거북선 비밀 ⚓");
                      startPresentationMission("임진왜란과 이순신의 거북선 비밀 ⚓");
                    }}
                    className="bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 px-3 py-1.5 rounded-full cursor-pointer transition-all text-slate-700 font-medium"
                  >
                    🛡️ 역사 이순신 장군 이야기
                  </button>
                  <button
                    onClick={() => {
                      setTopic("초등학생들의 바른 인터넷 윤리 수칙 💻");
                      startPresentationMission("초등학생들의 바른 인터넷 윤리 수칙 💻");
                    }}
                    className="bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 px-3 py-1.5 rounded-full cursor-pointer transition-all text-slate-700 font-medium"
                  >
                    👾 유익한 인터넷 에티켓
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        ) : (
          /* Phase B: Loaded Work Space (Tabs view container) */
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            
            {/* Left Sidebar: Progress & Ditto's Profile */}
            <aside className="w-full lg:w-80 bg-white border border-slate-200 rounded-3xl p-6 flex flex-col shrink-0 space-y-6 shadow-xs print:hidden">
              <div className="flex flex-col items-center">
                <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mb-4 ring-4 ring-indigo-50 shrink-0">
                  <div className="text-4xl animate-bounce">🤖</div>
                </div>
                <h1 className="text-2xl font-bold text-slate-900 font-gaegu">디토</h1>
                <p className="text-slate-500 font-medium text-xs mt-1">5학년 발표 마스터</p>
              </div>

              <div className="space-y-4">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">발표 단계 진도표</p>
                <div className="space-y-2">
                  {/* Step 1: Topic chosen */}
                  <div className="flex items-center gap-3 p-3 bg-indigo-50/60 rounded-xl border border-indigo-100">
                    <div className="w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xs font-bold font-mono shrink-0">1</div>
                    <div className="min-w-0">
                      <span className="font-bold text-xs text-indigo-900 block">1단계: 주제 결정</span>
                      <span className="block text-[10px] text-indigo-700/80 truncate max-w-[170px]">{topic}</span>
                    </div>
                  </div>

                  {/* Step 2: Chatting */}
                  <button
                    onClick={() => setActiveTab("chat")}
                    className={`w-full text-left flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                      activeTab === "chat"
                        ? "bg-indigo-50 border-indigo-200 text-indigo-900 font-bold shadow-2xs"
                        : "bg-white border-slate-100 hover:border-slate-200 text-slate-600"
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono shrink-0 ${
                      activeTab === "chat" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-400"
                    }`}>2</div>
                    <div>
                      <span className="font-bold text-xs block">2단계: 내용 대화방</span>
                      <span className="block text-[10px] font-medium text-slate-400">아이디어 주고받기</span>
                    </div>
                  </button>

                  {/* Step 3: PPT */}
                  <button
                    onClick={() => {
                      if (slidesData) setActiveTab("slides");
                      else generateSlidesAction();
                    }}
                    className={`w-full text-left flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                      activeTab === "slides"
                        ? "bg-indigo-50 border-indigo-200 text-indigo-900 font-bold shadow-2xs"
                        : "bg-white border-slate-100 hover:border-slate-200 text-slate-600"
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono shrink-0 ${
                      activeTab === "slides" ? "bg-indigo-600 text-white" : slidesData ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-400"
                    }`}>
                      {slidesData && activeTab !== "slides" ? "✓" : "3"}
                    </div>
                    <div>
                      <span className="font-bold text-xs block">3단계: 비법 PPT 장표</span>
                      <span className="block text-[10px] font-medium text-slate-400">
                        {slidesData ? "완성! 클릭보기" : "클릭하여 바로제작"}
                      </span>
                    </div>
                  </button>

                  {/* Step 4: Report */}
                  <button
                    onClick={() => {
                      if (reportData) setActiveTab("report");
                      else generateReportAction();
                    }}
                    className={`w-full text-left flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                      activeTab === "report"
                        ? "bg-indigo-50 border-indigo-200 text-indigo-900 font-bold shadow-2xs"
                        : "bg-white border-slate-100 hover:border-slate-200 text-slate-600"
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono shrink-0 ${
                      activeTab === "report" ? "bg-indigo-600 text-white" : reportData ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-400"
                    }`}>
                      {reportData && activeTab !== "report" ? "✓" : "4"}
                    </div>
                    <div>
                      <span className="font-bold text-xs block">4단계: 종합 보고서</span>
                      <span className="block text-[10px] font-medium text-slate-400">
                        {reportData ? "발행 완료! 출력하기" : "클릭하여 바로제작"}
                      </span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Tips block from the design specifications */}
              <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 text-xs">
                <p className="font-bold text-amber-800 mb-1 flex items-center gap-1">💡 디토의 똑똑 팁!</p>
                <p className="text-amber-700 leading-relaxed font-sans font-medium">
                  {activeTab === "chat" 
                    ? "\"친구들이 깜짝 놀랄 만한 재미있는 퀴즈와 사진을 많이 준비하면 발표가 훨씬 신나질 거야!\""
                    : activeTab === "slides"
                    ? "\"슬라이드는 대본이 보정된 16:9 템플릿이야! MS 파워포인트로 내려받아 제출해봐!\""
                    : "\"선생님이 깜짝 놀라고 친구들이 엄지를 치켜세우는 초특급 인쇄물이야! 인쇄 단추를 눌러봐!\""
                  }
                </p>
              </div>
            </aside>

            {/* Main Interaction Area on Right */}
            <div className="flex-1 w-full space-y-6">
              
              {/* Overview Widget Box - Title and Topic details */}
              <div className="bg-white border border-slate-200 rounded-3xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden shadow-3xs">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-slate-400">우리의 신나는 발표 목적지</div>
                  <h2 className="font-gaegu text-3xl font-extrabold text-slate-800">
                    💖 "{topic}"
                  </h2>
                  {additionalNotes && (
                    <p className="text-xs text-indigo-600 font-medium font-sans">
                      ★ 특별 주문 요령: "{additionalNotes}"
                    </p>
                  )}
                </div>

                {/* Instant Action buttons trigger in header */}
                <div className="flex flex-wrap gap-2 shrink-0">
                  {!slidesData && (
                    <button
                      onClick={generateSlidesAction}
                      disabled={loadingPPT}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2.5 text-xs rounded-xl cursor-pointer transition-all flex items-center gap-1.5 shadow-lg shadow-indigo-100"
                    >
                      <Play className="w-3.5 h-3.5" /> 📺 마법 슬라이드 생성
                    </button>
                  )}
                  {slidesData && !reportData && (
                    <button
                      onClick={generateReportAction}
                      disabled={loadingReport}
                      className="bg-sky-500 hover:bg-sky-600 text-white font-bold px-4 py-2.5 text-xs rounded-xl cursor-pointer transition-all flex items-center gap-1.5 shadow-lg shadow-sky-100"
                    >
                      <FileText className="w-3.5 h-3.5" /> 📄 완벽한 보고서 제작
                    </button>
                  )}
                </div>
              </div>

              {/* Workspace Main Tab Panels Rendered conditionally with cool transitions */}
              <AnimatePresence mode="wait">
                {activeTab === "chat" && (
                  <motion.div
                    key="chat"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
                  >
                    {/* Left Column: Chat Window */}
                    <div className="md:col-span-8">
                      <DittoChat
                        chatHistory={chatHistory}
                        isLoading={loadingChat}
                        onSendMessage={sendChatMessage}
                        topic={topic}
                        setTopic={setTopic}
                      />
                    </div>

                    {/* Right Column: Guide & Instruction Widget */}
                    <div className="md:col-span-4 space-y-4">
                      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-3xs space-y-4">
                        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                          <span className="p-1.5 bg-yellow-50 text-yellow-600 rounded-xl">
                            <Lightbulb className="w-5 h-5" />
                          </span>
                          <h4 className="font-gaegu text-xl font-bold text-slate-800">디토와 대화법 꿀팁!</h4>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed font-sans">
                          디토는 5학년 너의 가장 착한 단짝 친구야! 발표 장표 계획이나 말할 대본이 막히면 언제든 편히 질문해줘!
                        </p>
                        
                        <ul className="space-y-2 text-xs text-slate-600">
                          <li className="flex gap-1.5">
                            <span className="text-indigo-500 font-bold">✔</span>
                            <span>"서론에 쓸 재밌는 유머를 더 알려줘!"</span>
                          </li>
                          <li className="flex gap-1.5">
                            <span className="text-indigo-500 font-bold">✔</span>
                            <span>"본론에 들어갈 독도 퀴즈 하나 내줘!"</span>
                          </li>
                          <li className="flex gap-1.5">
                            <span className="text-indigo-500 font-bold">✔</span>
                            <span>"친구들이 놀랄 흥미진진한 삼행시 지어줘!"</span>
                          </li>
                        </ul>
                      </div>

                      {/* Quick presentation checklist */}
                      <div className="bg-slate-900 text-white rounded-3xl p-5 space-y-3 shadow-md">
                        <span className="text-[10px] font-bold text-amber-400 bg-amber-400/20 px-2.5 py-1 rounded-md uppercase tracking-wider">
                          발표 완성 3대 관철 미션
                        </span>
                        <h4 className="font-gaegu text-xl font-bold text-white">동영상 리허설 연습</h4>
                        
                        <div className="space-y-2 text-xs">
                          <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/10">
                            <span className="flex items-center gap-1.5 font-medium">💬 1. 아이디어 모으기</span>
                            <span className="text-[10px] font-bold text-emerald-400">완료 ✔</span>
                          </div>
                          <button
                            onClick={generateSlidesAction}
                            disabled={loadingPPT}
                            className="w-full text-left flex items-center justify-between p-2.5 rounded-xl bg-white/10 hover:bg-white/25 cursor-pointer text-slate-200 transition-colors"
                          >
                            <span className="flex items-center gap-1.5 font-medium">📺 2. 발표용 슬라이드 만들기</span>
                            <span className="text-[10px] font-bold text-amber-400">{slidesData ? "슬라이드 보기" : "시작하기 ♪"}</span>
                          </button>
                          <button
                            onClick={generateReportAction}
                            disabled={loadingReport}
                            className="w-full text-left flex items-center justify-between p-2.5 rounded-xl bg-white/10 hover:bg-white/25 cursor-pointer text-slate-200 transition-colors"
                          >
                            <span className="flex items-center gap-1.5 font-medium">📄 3. 완벽 제출 보고서 뽑기</span>
                            <span className="text-[10px] font-bold text-amber-400">{reportData ? "인쇄 가능!" : "시작하기 ♪"}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === "slides" && (
                  <motion.div
                    key="slides"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                  >
                    {slidesData ? (
                      <DittoSlides
                        slidesData={slidesData}
                        setSlidesData={setSlidesData}
                        topic={topic}
                      />
                    ) : (
                      <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 max-w-md mx-auto p-6 shadow-xs">
                        <div className="text-5xl mb-3">📺</div>
                        <h3 className="font-gaegu text-2xl font-bold text-slate-700">슬라이드가 비어있습니다</h3>
                        <p className="text-xs text-slate-400 max-w-xs mx-auto my-2">
                          디토가 멋진 슬라이드 마법 장표를 아직 만들지 못했대! 아래 버튼을 누르면 인공지능이 즉시 만들어줄 거야!
                        </p>
                        <button
                          onClick={generateSlidesAction}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-6 py-3 rounded-xl cursor-pointer mt-3 transition-colors shadow-lg shadow-indigo-100"
                        >
                          신비한 슬라이드 대형 장표열기
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTab === "report" && (
                  <motion.div
                    key="report"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                  >
                    {reportData ? (
                      <DittoReport reportData={reportData} />
                    ) : (
                      <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 max-w-md mx-auto p-6 shadow-xs">
                        <div className="text-5xl mb-3">📄</div>
                        <h3 className="font-gaegu text-2xl font-bold text-slate-700">보고서 기획안 자료가 없습니다</h3>
                        <p className="text-xs text-slate-400 max-w-xs mx-auto my-2">
                          슬라이드 데이터를 바탕으로 제출용 완벽 보고서를 구성해야 인쇄가 작동해!
                        </p>
                        <button
                          onClick={generateReportAction}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-6 py-3 rounded-xl cursor-pointer mt-3 transition-colors shadow-lg shadow-indigo-100"
                        >
                          고품격 보고서 발급받기
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          </div>
        )}
      </main>

      {/* Gamified full-screen loaders when API fetches */}
      <AnimatePresence>
        {(loadingPPT || loadingReport) && (
          <div className="fixed inset-0 bg-slate-900/70 z-50 flex items-center justify-center p-4 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border-4 border-indigo-400 text-slate-800 rounded-4xl p-8 max-w-md w-full shadow-2xl text-center space-y-6"
            >
              {/* Spinning/Animating icon */}
              <div className="relative w-20 h-20 mx-auto">
                <div className="absolute inset-0 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
                <div className="absolute inset-2 bg-indigo-50 rounded-full flex items-center justify-center text-3xl">
                  {loadingPPT ? "📺" : "📄"}
                </div>
              </div>

              {/* Loader Header copy */}
              <div className="space-y-2">
                <h3 className="font-gaegu text-3xl font-extrabold text-slate-900">
                  {loadingPPT ? "슬라이드 짓기를 시작할게요!" : "선생님 놀라게 할 대작 기획서 가공 중!"}
                </h3>
                
                {/* Dynamically rotating text messages */}
                <div className="h-12 flex items-center justify-center">
                  <p className="text-xs text-slate-500 font-semibold px-4 animate-pulse leading-relaxed">
                    {FUN_LOADING_MESSAGES[loadingMsgIdx]}
                  </p>
                </div>
              </div>

              {/* Friendly warning */}
              <div className="p-3 bg-indigo-50 rounded-2xl text-[11px] text-indigo-800 font-medium leading-relaxed font-sans">
                ⚠️ 서버에서 인공지능이 멋지게 JSON으로 만들고 있어! 창을 닫지 말고 3초만 기다려줘!
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
