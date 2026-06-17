export interface ChatMessage {
  id: string;
  role: "user" | "model";
  parts: string;
  timestamp: Date;
}

export interface SlideData {
  slideNumber: number;
  slideTitle: string;
  bulletPoints: string[];
  script: string;
  tip: string;
}

export interface PowerPointData {
  title: string;
  slides: SlideData[];
}

export interface ReportData {
  reportTitle: string;
  purpose: string;
  audience: string;
  preparation: string[];
  outline: {
    introduction: string;
    body: string;
    conclusion: string;
  };
  dittoMessage: string;
}
