import React from "react";
import { Printer, Sparkles, BookOpen, Quote, Target, ListChecks, FileText } from "lucide-react";
import { motion } from "motion/react";
import { ReportData } from "../types";

interface DittoReportProps {
  reportData: ReportData;
}

export default function DittoReport({ reportData }: DittoReportProps) {
  const triggerPrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Upper header - Hidden during physical print */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 print:hidden">
        <div>
          <h3 className="font-gaegu text-2xl font-bold text-slate-800 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" /> 종합 발표 기획 보고서 인쇄소
          </h3>
          <p className="text-xs text-slate-500">
            학교 선생님이나 어른들께 제출할 수 있는 멋진 보고서 양식이야. 종이로 인쇄하거나 PDF로 저장해봐!
          </p>
        </div>
        
        <button
          onClick={triggerPrint}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5 shadow-sm text-sm transition-all shrink-0"
        >
          <Printer className="w-4 h-4" /> 종이로 무료 인쇄 / PDF 저장
        </button>
      </div>

      {/* Styled Printable Portfolio document - styling optimized for A4/Standard letter paper print */}
      <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 sm:p-10 shadow-xs relative overflow-hidden print:shadow-none print:border-none print:p-0">
        
        {/* Binder circles decorator - visual representation only, hidden in print */}
        <div className="absolute top-0 left-0 right-0 h-4 bg-indigo-50/50 flex justify-around items-center px-8 border-b border-indigo-100 print:hidden">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="w-3 h-3 rounded-full bg-slate-300 shadow-inner" />
          ))}
        </div>

        <div className="pt-6">
          {/* Cover Header */}
          <div className="text-center border-b-4 border-double border-indigo-200 pb-6 mb-8 text-slate-800">
            <div className="font-gaegu text-lg font-bold text-indigo-600 tracking-wider mb-1">
              🏫 5학년 기획 수행평가 보고서
            </div>
            <h1 className="font-gaegu text-4xl sm:text-5xl font-extrabold text-slate-950 mb-3 tracking-tight">
              {reportData.reportTitle || "종합 발표 보고서"}
            </h1>
            <div className="h-1 w-20 bg-indigo-600 mx-auto rounded-full mb-3" />
            <div className="text-xs text-slate-400 font-medium">
              기획 파트너: 디토 학습 로봇 & 5학년 발표자 어린이
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Box A: Purpose */}
            <div className="bg-slate-50/60 p-5 rounded-2xl border border-slate-100 space-y-2">
              <h3 className="text-sm font-bold text-slate-700 flex items-center gap-1.5 border-b border-slate-200/50 pb-1.5">
                <Target className="w-4 h-4 text-rose-500" /> 1. 기획 목적 & 선정이유
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed font-sans whitespace-pre-wrap">
                {reportData.purpose}
              </p>
            </div>

            {/* Box B: Strategy */}
            <div className="bg-slate-50/60 p-5 rounded-2xl border border-slate-100 space-y-2">
              <h3 className="text-sm font-bold text-slate-700 flex items-center gap-1.5 border-b border-slate-200/50 pb-1.5">
                <ListChecks className="w-4 h-4 text-emerald-500" /> 2. 우리 친구들 맞춤 관전 포인트
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed font-sans whitespace-pre-wrap">
                {reportData.audience}
              </p>
            </div>
          </div>

          {/* Preparations list */}
          <div className="mb-8 bg-indigo-50/30 p-5 rounded-2xl border border-indigo-100/50 space-y-2">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 pb-1.5">
              <BookOpen className="w-4 h-4 text-indigo-600" /> 3. 사전 수집 및 학습 참고 자료 목록
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
              {reportData.preparation.map((prep, index) => (
                <li key={index} className="flex items-center gap-2 font-sans bg-white px-3 py-2 rounded-xl border border-slate-100">
                  <span className="text-indigo-500 font-bold shrink-0">[{index + 1}]</span>
                  <span className="truncate">{prep}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Outline Box */}
          <div className="mb-8 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-200 pb-2">
              <Quote className="w-4 h-4 text-indigo-600" /> 4. 서론-본론-결론 3단계 발표 연출 설계
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Intro */}
              <div className="bg-slate-50 p-4.5 rounded-xl border border-slate-200/60 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-extrabold text-rose-500 bg-rose-50 px-2 py-0.5 rounded-md mb-2 inline-block">
                    서론 (인사 & 흥미끌기)
                  </span>
                  <p className="text-xs text-slate-600 leading-relaxed font-sans">
                    {reportData.outline.introduction}
                  </p>
                </div>
              </div>

              {/* Body */}
              <div className="bg-slate-50 p-4.5 rounded-xl border border-slate-200/60 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-extrabold text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-md mb-2 inline-block">
                    본론 (핵심 근거 전달)
                  </span>
                  <p className="text-xs text-slate-600 leading-relaxed font-sans">
                    {reportData.outline.body}
                  </p>
                </div>
              </div>

              {/* Conclusion */}
              <div className="bg-slate-50 p-4.5 rounded-xl border border-slate-200/60 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md mb-2 inline-block">
                    결론 (여운 정리 & 질문법)
                  </span>
                  <p className="text-xs text-slate-600 leading-relaxed font-sans">
                    {reportData.outline.conclusion}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Ditto message paper card - styled beautifully like a handwriting notebook card */}
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-dashed border-amber-300 rounded-3xl p-6 relative">
            <div className="absolute top-4 right-4 text-4xl select-none animate-bounce">💌</div>
            <h4 className="font-gaegu text-xl font-bold text-amber-900 flex items-center gap-1 mb-2">
              <Sparkles className="w-4 h-4 text-amber-500" /> 발표장 들어가기 전 디토의 시크릿 손편지!
            </h4>
            
            {/* Handwriting custom font container */}
            <p className="font-pen text-2xl text-indigo-900 leading-normal whitespace-pre-wrap font-normal p-1">
              {reportData.dittoMessage}
            </p>
            <div className="text-right font-pen text-xl text-amber-800 -mt-2">
              — 너를 가장 응원하는 단짝로봇 디토가 보냄 🤖
            </div>
          </div>

          {/* Teacher Signature placeholder for realistic physical homework feel! */}
          <div className="mt-8 border-t border-slate-200 pt-6 flex justify-between items-center text-xs text-slate-400">
            <div>
              수행일자: {new Date().toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" })}
            </div>
            <div className="flex items-center gap-3">
              <span>지도교사 확인 서명:</span>
              <div className="w-20 h-8 border-b-2 border-slate-200 flex items-end justify-center">
                <span>(인)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
