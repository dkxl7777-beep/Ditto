import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize server-side Gemini client using the environment key.
  const apiKey = process.env.GEMINI_API_KEY;
  const ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API 1: Chat/Plan with Ditto
  app.post("/api/ditto/chat", async (req, res) => {
    try {
      const { topic, history, message } = req.body;
      if (!apiKey) {
        return res.status(500).json({ error: "Gemini API Key is not configured on the server." });
      }

      const systemInstruction = `너는 초등학교 5학년 학생의 발표 준비를 도와주는 인공지능 학습 코치 '디토'야.
초등학생(12세 내외)이 눈높이에서 가장 재미있고 완벽하게 알아들을 수 있는 수준으로 존댓말을 사용해 줘. 항상 다정하고 친절하며 칭찬을 아끼지 말아줘.
답변할 때 길게 쓰기보다는 문단을 나누어 가독성 좋고 경쾌하게 말해줘. 말투는 귀엽고 친절하게 대화하듯이 써야 해! 예를 들어 '~(요)', '~했나요?' 등으로 끝맺고, 가끔 귀여운 그림 문자나 기호를 써줘.
주제가 정해지면 발표 구성(서론 - 본론 - 결론)을 잘 준비할 수 있도록 징검다리를 놓아줄게!`;

      const contents = [];
      if (history && Array.isArray(history)) {
        for (const h of history) {
          contents.push({
            role: h.role === "user" ? "user" : "model",
            parts: [{ text: h.parts }]
          });
        }
      }
      contents.push({
        role: "user",
        parts: [{ text: message || `안녕 디토! 나는 '${topic}'에 대해 발표하고 싶어. 무엇부터 시작할까?` }]
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        }
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Chat API error:", error);
      res.status(500).json({ error: error.message || "디토가 대답하는 중에 조금 머리가 지끈거렸나봐요. 다시 해볼까요?" });
    }
  });

  // API 2: Generate Slide Deck structure
  app.post("/api/ditto/generate-ppt", async (req, res) => {
    try {
      const { topic, additionalNotes } = req.body;
      if (!apiKey) {
        return res.status(500).json({ error: "Gemini API Key is not configured on the server." });
      }
      if (!topic) {
        return res.status(400).json({ error: "주제를 알려주세요!" });
      }

      const prompt = `발표 주제: ${topic}
추가 요청 사항: ${additionalNotes || "없음"}

위 발표 주제를 바탕으로 초등학교 5학년 수준에서 친구들의 시선을 사로잡을 정성스러운 발표 PPT 구성을 짜줘.
슬라이드는 서론-본론-결론 구조가 들어가는 총 5장으로 구성하며, 아이들이 슬라이드에 넣을 텍스트와 발표할 때 말할 대본, 그리고 행동 수칙을 담아야 해. 
반드시 아래 JSON 스키마 구조에 맞춰서 한국어로 답변해줘.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: `너는 정이 많고 발표 준비 요령이 뛰어난 초등학교 5학년 수석 교사야. 
학생들에게 발표의 기쁨을 알리고, 슬라이드 핵심 요약과 당도 높은 보이스 대본을 생성해야 해. 반드시 한국어로 아래 JSON 구조에 맞춰 한 글자도 빠짐없이 스키마를 만족시켜 정돈된 JSON을 줘.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "발표의 세련되고 눈길을 끄는 멋진 제목" },
              slides: {
                type: Type.ARRAY,
                description: "5개 슬라이드의 컬렉션",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    slideNumber: { type: Type.INTEGER, description: "슬라이드 번호 (1부터 시작)" },
                    slideTitle: { type: Type.STRING, description: "이 슬라이드의 소제목" },
                    bulletPoints: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "PPT 화면에 적어 넣을 군더더기 없는 짧은 글머리 핵심 문장들 (3개 이하)"
                    },
                    script: { type: Type.STRING, description: "학생이 슬라이드를 보여주며 씩씩하게 말할 발표 대본 (친근하고 귀여운 구어체)" },
                    tip: { type: Type.STRING, description: "이 슬라이드 발표 시 지켜야 할 몸짓, 꿀팁, 표정 조언" }
                  },
                  required: ["slideNumber", "slideTitle", "bulletPoints", "script", "tip"]
                }
              }
            },
            required: ["title", "slides"]
          }
        }
      });

      const textOutput = response.text;
      if (!textOutput) {
        throw new Error("No response text from Gemini API");
      }
      const data = JSON.parse(textOutput);
      res.json(data);
    } catch (error: any) {
      console.error("PPT generation API error:", error);
      res.status(500).json({ error: error.message || "슬라이드를 만드는 중 디토 로봇의 퓨즈가 불꽃을 튀겼어요! 마법의 전원을 켜고 다시 눌러주세요." });
    }
  });

  // API 3: Generate detailed Report
  app.post("/api/ditto/generate-report", async (req, res) => {
    try {
      const { topic, slides } = req.body;
      if (!apiKey) {
        return res.status(500).json({ error: "Gemini API Key is not configured on the server." });
      }
      if (!topic) {
        return res.status(400).json({ error: "주제를 입력해주세요!" });
      }

      const prompt = `발표 주제: ${topic}
슬라이드 기획안: ${JSON.stringify(slides || [])}

이 사전 기획안을 디딤돌 삼아, 초등학교 5학년이 학교 수행평가나 기록물로 당당하게 제출할 수 있는 고품격 [발표 계획 및 요약 보고서] 내용을 구성해 줘. 
각 항목이 아주 충실하게 가이드되어 읽는 어른(선생님, 부모님)도 감탄하도록 자세히 내용을 넓혀서 한글로 작성해줘.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "너는 최고의 수행평가 우수지도 교사야. 초등 5학년 발표 보고서의 스키마에 부합하는 세련되고 우아한 학술적 수준의 한글 리포트 뼈대를 제공해줘. 반드시 형식을 만족하는 완벽한 JSON 데이터만 보내줘.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reportTitle: { type: Type.STRING, description: "웅장하고 멋진 종합 기획 보고서 제목" },
              purpose: { type: Type.STRING, description: "이 주제를 왜 조사했고, 왜 친구들에게 알려주고 싶은지 일목요연한 목적" },
              audience: { type: Type.STRING, description: "5학년 교실 친구들이 관심 가질 만한 핵심 관전 포인트 및 설명 전략" },
              preparation: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "이 발표 자료 수집을 위해 학생이 읽었거나 조사한 도구 및 출처 리스트 (3~4가지)"
              },
              outline: {
                type: Type.OBJECT,
                properties: {
                  introduction: { type: Type.STRING, description: "서론에서 어떤 첫 소절로 질문을 던져 아이들의 흥미를 활짝 고취할지 구체적 예시와 행동 양식" },
                  body: { type: Type.STRING, description: "본론 핵심 내용 전개 시 시선 유치 및 중간 퀴즈 등 활력 넘치는 전달 방법" },
                  conclusion: { type: Type.STRING, description: "결론 정리 멘트와 친구들의 멋진 박수를 이끌어내고 질의응답을 자신 있게 해결하는 노하우 안내" }
                },
                required: ["introduction", "body", "conclusion"]
              },
              dittoMessage: { type: Type.STRING, description: "발표 단상 위에 서기 5분 전 심장을 쿵쾅거리는 소년소녀들을 위한 디토의 눈물 겹도록 다정한 손편지 응원글" }
            },
            required: ["reportTitle", "purpose", "audience", "preparation", "outline", "dittoMessage"]
          }
        }
      });

      const textOutput = response.text;
      if (!textOutput) {
        throw new Error("No response text from Gemini API");
      }
      const data = JSON.parse(textOutput);
      res.json(data);
    } catch (error: any) {
      console.error("Report generation error:", error);
      res.status(500).json({ error: error.message || "보고서를 닦고 문지르다 그만 잉크를 쏟았어요! 다시 버튼을 꼭 찍어주세요!" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
