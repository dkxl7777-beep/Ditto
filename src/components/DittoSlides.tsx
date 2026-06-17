import React, { useState, useEffect, useRef } from "react";
import { 
  Play, Pause, RotateCcw, CheckSquare, Square, 
  ChevronLeft, ChevronRight, Edit3, Save, Download, 
  Sparkles, ListCheck, Music, Mic, School, Volume2, Award
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import pptxgen from "pptxgenjs";
import { SlideData, PowerPointData } from "../types";

interface DittoSlidesProps {
  slidesData: PowerPointData;
  setSlidesData: React.Dispatch<React.SetStateAction<PowerPointData | null>>;
  topic: string;
}

type SlideTheme = "chick" | "slate" | "sky";

export default function DittoSlides({
  slidesData,
  setSlidesData,
  topic
}: DittoSlidesProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [theme, setTheme] = useState<SlideTheme>("chick");
  const [isEditing, setIsEditing] = useState(false);
  
  // Edit Fields State
  const [editTitle, setEditTitle] = useState("");
  const [editBullets, setEditBullets] = useState<string[]>([]);
  const [editScript, setEditScript] = useState("");
  const [editTip, setEditTip] = useState("");

  // Rehearsal Speech Mode State
  const [isRehearsing, setIsRehearsing] = useState(false);
  const [rehearsalTime, setRehearsalTime] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [checkpointVoice, setCheckpointVoice] = useState(false);
  const [checkpointEye, setCheckpointEye] = useState(false);
  const [checkpointSpeed, setCheckpointSpeed] = useState(false);
  const [showReward, setShowReward] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const slides = slidesData.slides;
  const currentSlide = slides[currentIdx];

  // Sync edit fields whenever slide changes or editing starts
  useEffect(() => {
    if (currentSlide) {
      setEditTitle(currentSlide.slideTitle);
      setEditBullets([...currentSlide.bulletPoints]);
      setEditScript(currentSlide.script);
      setEditTip(currentSlide.tip);
    }
  }, [currentIdx, slidesData, isEditing]);

  // Rehearsal Timer active effect
  useEffect(() => {
    if (timerActive) {
      timerRef.current = setInterval(() => {
        setRehearsalTime(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [timerActive]);

  const saveSlideEdits = () => {
    const updatedSlides = slides.map((s, index) => {
      if (index === currentIdx) {
        return {
          ...s,
          slideTitle: editTitle,
          bulletPoints: editBullets,
          script: editScript,
          tip: editTip,
        };
      }
      return s;
    });

    setSlidesData({
      ...slidesData,
      slides: updatedSlides,
    });
    setIsEditing(false);
  };

  const updateBulletPoint = (itemIdx: number, val: string) => {
    const nextB = [...editBullets];
    nextB[itemIdx] = val;
    setEditBullets(nextB);
  };

  const addBulletPoint = () => {
    setEditBullets([...editBullets, "새로운 내용을 입력하세요"]);
  };

  const removeBulletPoint = (itemIdx: number) => {
    setEditBullets(editBullets.filter((_, i) => i !== itemIdx));
  };

  const handleNext = () => {
    if (currentIdx < slides.length - 1) {
      setCurrentIdx(currentIdx + 1);
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(currentIdx - 1);
    }
  };

  // Rehearsal Controllers
  const startRehearsal = () => {
    setIsRehearsing(true);
    setRehearsalTime(0);
    setTimerActive(true);
    setCheckpointVoice(false);
    setCheckpointEye(false);
    setCheckpointSpeed(false);
    setShowReward(false);
  };

  const toggleTimer = () => {
    setTimerActive(!timerActive);
  };

  const resetRehearsal = () => {
    setRehearsalTime(0);
    setTimerActive(false);
  };

  const finishRehearsal = () => {
    setTimerActive(false);
    if (checkpointVoice && checkpointEye && checkpointSpeed) {
      setShowReward(true);
    } else {
      setIsRehearsing(false);
    }
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const exSecs = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${exSecs.toString().padStart(2, "0")}`;
  };

  // PPTX Export with pptxgenjs
  const exportToPPTX = () => {
    const pptx = new pptxgen();
    pptx.layout = "LAYOUT_16x9";

    // Add cover slide
    const slideCover = pptx.addSlide();
    
    // Set a cheerful color theme background natively
    slideCover.background = { fill: "6C5CE7" };

    // Decorative clouds/stars
    slideCover.addText("⭐", { x: 1.0, y: 1.0, fontSize: 36 });
    slideCover.addText("⭐", { x: 8.5, y: 4.5, fontSize: 40 });

    // Main Cover Titles
    slideCover.addText(slidesData.title, { 
      x: 1.0, y: 1.8, w: 8.0, h: 1.5,
      fontSize: 40, fontFace: "Georgia", color: "FFFFFF", bold: true, align: "center" 
    });
    slideCover.addText("발표 마스터 '디토'와 짜잔 기획한 작품", { 
      x: 1.0, y: 3.5, w: 8.0, h: 0.6,
      fontSize: 20, fontFace: "Georgia", color: "FFEAA7", align: "center", italic: true 
    });
    slideCover.addText("초등학교 5학년 발표 수업 자료", { 
      x: 1.0, y: 4.2, w: 8.0, h: 0.5,
      fontSize: 16, fontFace: "Georgia", color: "EEEEEE", align: "center" 
    });

    // Body Slides Content
    slides.forEach((sl) => {
      const slide = pptx.addSlide();

      // Soft light clean background for readable presentation slides
      slide.background = { fill: "F8F9FA" };

      // Slide Title
      slide.addText(sl.slideTitle, { 
        x: 0.5, y: 0.3, w: 9.0, h: 0.8,
        fontSize: 24, fontFace: "Georgia", color: "2C3E50", bold: true 
      });

      // Side slide number
      slide.addText(`Slide ${sl.slideNumber}`, { 
        x: 8.5, y: 0.3, w: 1.2, h: 0.5,
        fontSize: 14, fontFace: "Georgia", color: "7F8C8D", align: "right" 
      });

      // Bullet Points
      const formattedBulletsObj = sl.bulletPoints.map((bullet) => {
        return { text: `• ${bullet}`, options: { fontSize: 18, color: "34495E", lineSpacing: 28, margin: 8 } };
      });

      slide.addText(formattedBulletsObj, { 
        x: 0.6, y: 1.5, w: 8.8, h: 3.5,
        fontFace: "Georgia" 
      });

      // Add Script of Ditto to Slide Presenter Notes! 
      // Extremely helpful for presenting directly in PowerPoint!
      slide.addNotes(`[발표 대본]\n${sl.script}\n\n[디토의 꿀팁]\n${sl.tip}`);
    });

    // Save File
    pptx.writeFile({ fileName: `${topic.replace(/[^a-zA-Z0-9가-힣]/g, "_")}_발표슬라이드.pptx` });
  };

  return (
    <div className="space-y-6">
      {/* Interactive Presentation Deck Screen layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column: Slide Selector Rail & Play Controls */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="p-2 bg-indigo-50 text-indigo-700 rounded-xl">
                <School className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-gaegu text-2xl font-bold text-slate-800">슬라이드 대형 브라운관</h3>
                <p className="text-xs text-slate-400">발표 화면을 확인하고 직접 수정할 수 있어!</p>
              </div>
            </div>

            {/* Slide Quick Style Picker */}
            <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl text-xs font-semibold">
              <button 
                onClick={() => setTheme("chick")}
                className={`px-2.5 py-1 rounded-lg cursor-pointer transition-all ${theme === "chick" ? "bg-amber-400 text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"}`}
              >
                🐥 샛노란 노트
              </button>
              <button 
                onClick={() => setTheme("slate")}
                className={`px-2.5 py-1 rounded-lg cursor-pointer transition-all ${theme === "slate" ? "bg-emerald-800 text-white shadow-xs" : "text-slate-500 hover:text-slate-800"}`}
              >
                🌲 보드 칠판
              </button>
              <button 
                onClick={() => setTheme("sky")}
                className={`px-2.5 py-1 rounded-lg cursor-pointer transition-all ${theme === "sky" ? "bg-sky-400 text-white shadow-xs" : "text-slate-500 hover:text-slate-800"}`}
              >
                ☁️ 맑은 하늘
              </button>
            </div>
          </div>

          {/* 16:9 Canvas Stage card with responsive theme classes */}
          <div className={`w-full aspect-16/9 rounded-3xl p-8 shadow-md relative overflow-hidden transition-all duration-300 border-4 ${
            theme === "chick" 
              ? "bg-amber-50 border-amber-300 text-slate-800" 
              : theme === "slate"
              ? "bg-[#1E3F33] border-emerald-900 text-white"
              : "bg-radial from-sky-100 to-sky-200 border-sky-300 text-slate-800"
          }`}>
            {/* Background elements based on style theme */}
            {theme === "sky" && (
              <div className="absolute inset-0 opacity-40 pointer-events-none select-none">
                <div className="absolute top-6 left-12 text-6xl animate-pulse">☁️</div>
                <div className="absolute top-1/2 right-12 text-5xl">☁️</div>
                <div className="absolute bottom-8 left-1/3 text-7xl">☁️</div>
              </div>
            )}
            {theme === "chick" && (
              <div className="absolute inset-0 opacity-10 pointer-events-none select-none notebook-lines" />
            )}

            {/* Slide Header area */}
            <div className="flex justify-between items-start mb-6">
              <div className={`px-3 py-1 rounded-full text-xs font-bold leading-none ${
                theme === "chick" 
                  ? "bg-amber-200 text-amber-900" 
                  : theme === "slate"
                  ? "bg-slate-700/80 text-yellow-300"
                  : "bg-sky-300 text-sky-800"
              }`}>
                제 {currentSlide?.slideNumber}장 / 총 {slides.length}장
              </div>
              <span className={`text-3xl ${theme === "slate" ? "text-yellow-400" : "text-indigo-600 animate-pulse"}`}>⭐</span>
            </div>

            {/* Main Visual Slide Topic Text inside canvas */}
            <div className="h-full flex flex-col justify-between">
              {isEditing ? (
                <div className="flex-1 space-y-4">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className={`w-full p-2 text-xl font-bold rounded-xl border-2 focus:outline-hidden ${theme === "slate" ? "bg-slate-800 text-white border-emerald-600" : "bg-white text-slate-900 border-slate-200"}`}
                    placeholder="슬라이드 제목을 입력하세요"
                  />
                  
                  {/* Edit Bullets list */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold block opacity-70">보여줄 요약 포인트들</label>
                    {editBullets.map((bullet, bidx) => (
                      <div key={bidx} className="flex gap-2">
                        <input
                          type="text"
                          value={bullet}
                          onChange={(e) => updateBulletPoint(bidx, e.target.value)}
                          className={`flex-grow p-1.5 text-sm rounded-lg border focus:outline-hidden ${theme === "slate" ? "bg-slate-800 text-white border-emerald-700" : "bg-white text-slate-900 border-slate-200"}`}
                        />
                        <button 
                          onClick={() => removeBulletPoint(bidx)}
                          className="bg-red-50 hover:bg-red-100 text-red-500 hover:text-red-600 font-bold px-2.5 rounded-lg text-xs"
                        >
                          삭제
                        </button>
                      </div>
                    ))}
                    <button 
                      onClick={addBulletPoint}
                      className="text-xs bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-3 py-1.5 rounded-lg font-bold"
                    >
                      + 줄 추가하기
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex-grow flex flex-col justify-center select-none">
                  {/* Render Normal Slide Content */}
                  <h1 className="font-gaegu text-4xl font-bold mb-6 tracking-wide drop-shadow-xs">
                    {currentSlide?.slideTitle}
                  </h1>
                  <ul className="space-y-4">
                    {currentSlide?.bulletPoints.map((point, index) => (
                      <motion.li 
                        key={index} 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-start gap-3.5 text-lg"
                      >
                        <span className={`text-2xl leading-none shrink-0 ${theme === "slate" ? "text-yellow-400" : "text-indigo-500"}`}>📝</span>
                        <span className="font-sans font-medium">{point}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Lower corner presenter notes indication */}
              <div className="text-right pb-10">
                <span className={`text-xs px-2.5 py-1 rounded-sm ${theme === "slate" ? "bg-slate-800 text-slate-400" : "bg-slate-200/50 text-slate-500"}`}>
                  발표 대장 디토 비법 노트 탑재
                </span>
              </div>
            </div>
          </div>

          {/* Canvas controller bar */}
          <div className="flex justify-between items-center bg-slate-50 p-3 rounded-2xl border border-slate-200">
            <div className="flex gap-2">
              <button
                onClick={handlePrev}
                disabled={currentIdx === 0}
                className="p-2.5 bg-white border border-slate-200 hover:border-slate-300 disabled:opacity-40 hover:bg-slate-50 rounded-xl cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={handleNext}
                disabled={currentIdx === slides.length - 1}
                className="p-2.5 bg-white border border-slate-200 hover:border-slate-300 disabled:opacity-40 hover:bg-slate-50 rounded-xl cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <span className="self-center text-sm font-bold px-3 text-slate-500">
                {currentIdx + 1} / {slides.length}
              </span>
            </div>

            {/* Slide Editor action triggers */}
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <button
                    onClick={saveSlideEdits}
                    className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold cursor-pointer transition-all"
                  >
                    <Save className="w-4 h-4" /> 저장하기
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-sm font-bold cursor-pointer"
                  >
                    취소
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-sm font-bold cursor-pointer transition-all"
                >
                  <Edit3 className="w-4 h-4" /> 슬라이드 내용 수정
                </button>
              )}
            </div>
          </div>

          {/* Script Display Card */}
          <div className="bg-amber-50/70 border-2 border-amber-100 rounded-3xl p-5 shadow-inner">
            <div className="flex items-center justify-between mb-3 border-b border-amber-200/50 pb-2">
              <div className="flex items-center gap-2">
                <span className="text-xl">🎙️</span>
                <h4 className="font-gaegu text-xl font-bold text-amber-900">이 슬라이드에서 큰소리로 말할 대본</h4>
              </div>
              <span className="text-xs bg-amber-200 text-amber-800 font-semibold px-2 py-0.5 rounded-md">
                주도적인 발표 연습
              </span>
            </div>

            {isEditing ? (
              <textarea
                value={editScript}
                onChange={(e) => setEditScript(e.target.value)}
                className="w-full h-32 p-3 text-sm bg-white border border-amber-200 focus:outline-hidden rounded-xl leading-relaxed text-slate-800"
                placeholder="발표할 때 소리 내어 읽을 매끄러운 스크립트를 적어주세요."
              />
            ) : (
              <p className="text-slate-700 text-base leading-relaxed whitespace-pre-wrap font-sans bg-white/70 p-4 rounded-xl border border-amber-100 shadow-3xs">
                {currentSlide?.script}
              </p>
            )}

            {/* Ditto Tip Box */}
            <div className="mt-4 bg-indigo-50/50 rounded-2xl p-4 border border-indigo-100">
              <span className="text-xs font-bold text-indigo-700 flex items-center gap-1 mb-1.5">
                <Sparkles className="w-3.5 h-3.5 animate-pulse" /> 디토가 주는 무대 매너 꿀팁!
              </span>
              {isEditing ? (
                <input
                  type="text"
                  value={editTip}
                  onChange={(e) => setEditTip(e.target.value)}
                  className="w-full p-2 text-sm bg-white border border-indigo-200 focus:outline-hidden rounded-lg text-slate-800"
                />
              ) : (
                <p className="text-xs text-indigo-900 font-medium">
                  {currentSlide?.tip}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right column: Export PPTX & Speech Practice Area */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Action 1: Export Slides to PPTX (True native file generation) */}
          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl p-5 text-white shadow-xs">
            <h4 className="font-gaegu text-2xl font-bold mb-1.5 flex items-center gap-1.5">
              <Download className="w-6 h-6 text-yellow-300 animate-bounce" /> 발표 자료 내 컴퓨터로!
            </h4>
            <p className="text-xs text-indigo-100 leading-relaxed mb-4">
              기획한 장표 그대로 MS 파워포인트 파일(.pptx)로 변환해 줄게! 발표 대본도 발표자 노트에 쏙 넣어줄게.
            </p>
            <button
              onClick={exportToPPTX}
              className="w-full bg-white hover:bg-indigo-50 text-indigo-700 font-bold p-3 rounded-2xl shadow-md transition-all cursor-pointer flex justify-center items-center gap-2"
            >
              🚀 파워포인트 파일 받기
            </button>
          </div>

          {/* Action 2: Multi-media Speech Training Area (The Speech Rehearsal Engine) */}
          <div className="bg-white border-2 border-slate-100 rounded-3xl p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-xl">
                <Mic className="w-5 h-5" />
              </span>
              <div>
                <h4 className="font-gaegu text-xl font-bold text-slate-800">디토 발표 트레이닝 타워</h4>
                <p className="text-[10px] text-slate-400">직접 소리내어 말해보고 체크리스트를 채우자</p>
              </div>
            </div>

            {!isRehearsing ? (
              <div className="text-center py-6 px-4 bg-slate-50 rounded-2xl">
                <div className="text-4xl mb-2">🗣️</div>
                <h5 className="font-bold text-sm text-slate-700 mb-1">실전처럼 스피치 리허설</h5>
                <p className="text-xs text-slate-500 leading-relaxed mb-4">
                  스톱워치를 켜고 슬라이드를 넘기며 대본을 낭독해 보는 거야!
                </p>
                <button
                  onClick={startRehearsal}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-6 py-2.5 rounded-xl cursor-pointer shadow-xs transition-colors"
                >
                  🎤 연습 모드 가동하기
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Timer display */}
                <div className="bg-slate-100 p-4 rounded-2xl text-center relative overflow-hidden">
                  <div className="text-xs text-slate-500 font-semibold mb-1">리허설 누적 타이머</div>
                  <div className="text-3xl font-display font-bold text-indigo-600">
                    {formatTime(rehearsalTime)}
                  </div>
                  
                  {/* Timer Controls */}
                  <div className="flex justify-center gap-3 mt-2.5">
                    <button 
                      onClick={toggleTimer}
                      className="p-1.5 bg-white shadow-3xs rounded-lg hover:bg-slate-50 cursor-pointer text-xs font-semibold flex items-center gap-1 text-slate-700"
                    >
                      {timerActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {timerActive ? "일시정지" : "계속"}
                    </button>
                    <button 
                      onClick={resetRehearsal}
                      className="p-1.5 bg-white shadow-3xs rounded-lg hover:bg-slate-50 cursor-pointer text-xs font-semibold flex items-center gap-1 text-slate-500"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> 처음부터
                    </button>
                  </div>
                </div>

                {/* Subtitle Reader Box */}
                <div className="bg-emerald-50/50 border border-emerald-100 p-3 rounded-2xl space-y-1">
                  <span className="text-[10px] text-emerald-800 font-bold">다음 대본을 읽어봐:</span>
                  <div className="text-xs text-slate-800 h-16 overflow-y-auto font-sans leading-relaxed">
                    "{currentSlide?.script}"
                  </div>
                </div>

                {/* Checklist with gorgeous toggle UI */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-600 flex items-center gap-1">
                    <ListCheck className="w-4 h-4" /> 스피치 3대 미션 체크리스트
                  </span>

                  <button
                    onClick={() => setCheckpointVoice(!checkpointVoice)}
                    className={`w-full p-2.5 rounded-xl border text-left text-xs font-semibold transition-all flex items-center gap-2.5 ${
                      checkpointVoice 
                        ? "bg-emerald-50 border-emerald-300 text-emerald-800" 
                        : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
                    }`}
                  >
                    {checkpointVoice ? <CheckSquare className="w-4 h-4 text-emerald-600" /> : <Square className="w-4 h-4" />}
                    <span>1. 목소리 크기를 또박또박 유지하기 🔊</span>
                  </button>

                  <button
                    onClick={() => setCheckpointEye(!checkpointEye)}
                    className={`w-full p-2.5 rounded-xl border text-left text-xs font-semibold transition-all flex items-center gap-2.5 ${
                      checkpointEye 
                        ? "bg-emerald-50 border-emerald-300 text-emerald-800" 
                        : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
                    }`}
                  >
                    {checkpointEye ? <CheckSquare className="w-4 h-4 text-emerald-600" /> : <Square className="w-4 h-4" />}
                    <span>2. 앞을 보며 손짓과 아이 콘택트 연습 👀</span>
                  </button>

                  <button
                    onClick={() => setCheckpointSpeed(!checkpointSpeed)}
                    className={`w-full p-2.5 rounded-xl border text-left text-xs font-semibold transition-all flex items-center gap-2.5 ${
                      checkpointSpeed 
                        ? "bg-emerald-50 border-emerald-300 text-emerald-800" 
                        : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
                    }`}
                  >
                    {checkpointSpeed ? <CheckSquare className="w-4 h-4 text-emerald-600" /> : <Square className="w-4 h-4" />}
                    <span>3. 너무 빨라지지 않게 천천히 읽기 ⏳</span>
                  </button>
                </div>

                {/* Finalizing rehearsal button */}
                <button
                  onClick={finishRehearsal}
                  className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer"
                >
                  🏁 리허설 완주마치기
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rehearsal stamp popup modal */}
      <AnimatePresence>
        {showReward && (
          <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white max-w-sm w-full p-6 rounded-3xl border-4 border-amber-300 shadow-2xl text-center space-y-4"
            >
              <div className="relative">
                <div className="text-7xl animate-bounce">🏆</div>
                <div className="absolute top-0 right-1/4 text-2xl animate-ping">✨</div>
              </div>

              <h3 className="font-gaegu text-3xl font-extrabold text-slate-800">
                축하해! 발표 정복 완료!
              </h3>
              
              <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 text-left">
                <span className="text-xs font-bold text-amber-800 flex items-center gap-1.5 mb-1">
                  <Award className="w-4 h-4" /> 디토 공식 '발표대장' 전자 스탬프
                </span>
                <p className="text-xs text-slate-600 leading-relaxed">
                  스피치 3대 수칙을 거뜬히 완수한 멋쟁이 5학년 어린이 대장님! 발표대 위에 서도 지금처럼 당당하게 이야기를 뽐낼 수 있을 거야. 디토가 항상 응원해!
                </p>
              </div>

              <button
                onClick={() => {
                  setShowReward(false);
                  setIsRehearsing(false);
                }}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-2xl shadow-md cursor-pointer transition-colors"
              >
                고마워, 디토! (연습 마치기)
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
