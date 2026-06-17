import React, { useRef, useEffect } from "react";
import { Send, Sparkles, MessageCircle, RefreshCw, Compass } from "lucide-react";
import { motion } from "motion/react";
import { ChatMessage } from "../types";

interface DittoChatProps {
  chatHistory: ChatMessage[];
  isLoading: boolean;
  onSendMessage: (text: string) => void;
  topic: string;
  setTopic: (text: string) => void;
}

const RECOMMEND_TOPICS = [
  { text: "지구를 지키는 탄소 중립 이야기 🌍", label: "기후/환경" },
  { text: "독도는 우리 땅! 역사 이야기 ⚓", label: "역사" },
  { text: "우리 고장의 자랑거리 소개하기 🏡", label: "우리 고장" },
  { text: "알아보자: 인공지능과 메타버스 🤖", label: "과학/기술" },
  { text: "조선 시대 과학자 장영실의 발명품 ⏰", label: "역사/과학" },
];

export default function DittoChat({
  chatHistory,
  isLoading,
  onSendMessage,
  topic,
  setTopic,
}: DittoChatProps) {
  const [inputText, setInputText] = React.useState("");
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText("");
  };

  const selectRecommendation = (recText: string) => {
    setTopic(recText);
    onSendMessage(`안녕 디토! 나는 오늘 '${recText}' 주제로 발표를 준비하고 싶어. 개요를 짤 수 있게 도와줘!`);
  };

  return (
    <div className="flex flex-col h-[600px] bg-white border-2 border-indigo-100 rounded-3xl overflow-hidden shadow-sm">
      {/* Head Panel */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-4 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center border-2 border-purple-200 overflow-hidden shadow-inner shrink-0">
            <span className="text-2xl animate-bounce">🤖</span>
          </div>
          <div>
            <h3 className="font-gaegu text-2xl font-bold tracking-wide">디토와 비밀 작전 회의</h3>
            <p className="text-xs text-indigo-100 font-sans">여기서 발표 흐름을 재미있게 다듬자!</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs bg-white/20 px-3 py-1.5 rounded-full font-gaegu backdrop-blur-xs">
          <Sparkles className="w-3.5 h-3.5 text-yellow-300 animate-pulse" />
          발표 도우미 작동 중
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 bg-slate-50 relative">
        {chatHistory.length === 0 ? (
          <div className="h-full flex flex-col justify-center items-center p-6 text-center">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="max-w-md bg-white p-6 rounded-2xl border border-slate-100 shadow-xs"
            >
              <div className="text-5xl mb-4">✨🤖✨</div>
              <h4 className="font-gaegu text-2xl font-bold text-slate-800 mb-2">하늘을 나는 발표 대장 디토 등장!</h4>
              <p className="text-slate-600 text-sm leading-relaxed mb-4">
                "안녕! 나는 너의 발표 짝꿍 미션 로봇 <strong>디토</strong>야! 5학년 발표를 가장 쉽게 준비하도록 비법을 모두 알려줄게. 아래 추천 상자를 누르거나, 네가 하고 싶은 자유로운 주제를 말해봐!"
              </p>

              <div className="grid grid-cols-1 gap-2 text-left">
                <span className="text-xs text-slate-400 font-bold flex items-center gap-1 mb-1">
                  <Compass className="w-3.5 h-3.5" /> 이런 멋진 발표 주제는 어때?
                </span>
                {RECOMMEND_TOPICS.map((rec, idx) => (
                  <button
                    key={idx}
                    onClick={() => selectRecommendation(rec.text)}
                    className="text-left text-xs bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 p-2.5 rounded-xl transition-all cursor-pointer flex justify-between items-center group text-slate-700"
                  >
                    <span className="font-medium group-hover:text-indigo-600 truncate">{rec.text}</span>
                    <span className="shrink-0 bg-indigo-100 text-indigo-700 font-bold px-2 py-0.5 rounded-md text-[10px]">
                      {rec.label}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        ) : (
          <div className="space-y-4">
            {chatHistory.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
              >
                {/* Avatar */}
                <div className="shrink-0">
                  {msg.role === "user" ? (
                    <div className="w-8 h-8 rounded-full bg-indigo-100 border border-indigo-200 text-indigo-700 flex items-center justify-center text-sm font-bold">
                      나
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-amber-100 border border-amber-200 flex items-center justify-center text-base shadow-xs">
                      🤖
                    </div>
                  )}
                </div>

                {/* Content Bubble */}
                <div className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-indigo-600 text-white rounded-tr-none shadow-xs"
                    : "bg-white text-slate-800 border border-slate-200 rounded-tl-none shadow-xs"
                }`}>
                  <div className="whitespace-pre-wrap font-sans">
                    {msg.parts}
                  </div>
                  <span className="block text-[9px] mt-1 text-right text-slate-400 opacity-80">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              </motion.div>
            ))}

            {isLoading && (
              <div className="flex gap-2.5">
                <div className="w-8 h-8 rounded-full bg-amber-100 border border-amber-200 flex items-center justify-center text-base shadow-xs animate-spin">
                  ⚙️
                </div>
                <div className="bg-amber-50 text-slate-600 border border-amber-100 px-4 py-3 rounded-2xl text-xs rounded-tl-none flex items-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-500" />
                  디토가 기발한 생각을 단어로 정리하는 중... 잠시만 기다려줘!
                </div>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>
        )}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-slate-100 flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isLoading}
          placeholder={topic ? "회의 이어가기... 예: '슬라이드 첫 번째 장은 퀴즈로 채울래!'" : "여기다 발표하고 싶은 주제를 말해줘! 디토가 도와줄게."}
          className="flex-grow p-3 bg-slate-50 border-2 border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-sm transition-all focus:outline-hidden text-slate-800"
        />
        <button
          type="submit"
          disabled={isLoading || !inputText.trim()}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white px-4 rounded-2xl flex items-center justify-center cursor-pointer transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
