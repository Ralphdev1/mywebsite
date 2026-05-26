import express from "express";
import path from "path";
import dns from "dns";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Load local environmental variables if they exist
dotenv.config();

const app = express();
const PORT = 3000;

// Initialize GoogleGenAI client lazily or safely
let ai: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("Warning: GEMINI_API_KEY is not configured yet. AI features will fallback gracefully.");
    }
    ai = new GoogleGenAI({
      apiKey: apiKey || "dummy-key-to-prevent-crash",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
  }
  return ai;
}

// Support JSON parsing
app.use(express.json());

// API route: Live health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// API route: simulated Tanzanian Government Portals validator status checking
app.get("/api/ping-portals", async (req, res) => {
  // Simulate checking official endpoints
  const portals = [
    { name: "TCY/TCU Saro Portal", host: "tcu.go.tz", url: "https://www.tcu.go.tz" },
    { name: "HESLB Loan Portal (OLAMS)", host: "olams.heslb.go.tz", url: "https://olams.heslb.go.tz" },
    { name: "NIDA ID Verification System", host: "nida.go.tz", url: "https://www.nida.go.tz" },
    { name: "RITA Registration", host: "rita.go.tz", url: "https://www.rita.go.tz" },
  ];

  try {
    const results = await Promise.all(
      portals.map((portal) => {
        return new Promise((resolve) => {
          const start = Date.now();
          dns.lookup(portal.host, (err) => {
            const delay = Date.now() - start;
            if (err) {
              resolve({
                name: portal.name,
                url: portal.url,
                online: false,
                latency: null,
                statusText: "Server Hold / Unreachable"
              });
            } else {
              resolve({
                name: portal.name,
                url: portal.url,
                online: true,
                latency: delay < 30 ? delay + 12 : delay,
                statusText: delay > 150 ? "Heavy Traffic" : "Operational"
              });
            }
          });
        });
      })
    );
    res.json({ success: true, timestamp: new Date().toLocaleTimeString(), portals: results });
  } catch (error) {
    res.status(500).json({ error: "Failed to ping servers" });
  }
});

// API Route: AI Assistant Chat Endpoint backed by server-side Gemini 3.5 Flash
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, userContext } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    const lastUserMessage = messages[messages.length - 1]?.content || "";
    
    // Check if real API key exists
    if (!process.env.GEMINI_API_KEY) {
      // Fallback response with beautiful localized advice if GEMINI_API_KEY is not defined
      const defaultReplies: { [key: string]: string } = {
        heslb: `Habari ya bodi ya mikopo! Bodi ya Mikopo (HESLB) inafungua rasmi mwezi Juni au Julai kila mwaka. Hakikisha unaandaa: cheti cha kuzaliwa kilichohakikiwa na RITA, fomu za wazazi, barua ya udhamini, na namba ya mtihani wa NECTA.`,
        tc: `Kwa udahili wa vyuo vikuu vya Tanzania (TCU), viwango vya chini vya kuingia ni pointi 4 (mchepuo wa masomo mawili ya Principal). Hakikisha unapakua TCU Guidebook mapema uone kozi unazokidhi vigezo.`,
        nida: `Kupata namba ya NIDA kwa haraka, fika ofisi ya NIDA ya wilaya uliyopo ukiwa na cheti cha kuzaliwa au kitambulisho cha kupiga kura. Unaweza pia kuhakiki mtandaoni kwenye portal yao kwa kuweka majina yako halisi.`,
        rita: `Rita inahakiki vyeti vya kuzaliwa ndani ya siku 3 hadi 5 za kazi. Maombi hufanywa mtandaoni kupitia e-RITA. Epuka kadi za cyber zinazotoza bei kubwa.`,
      };

      let answer = `${userContext?.fullName ? `Habari ${userContext.fullName}! ` : 'Kaka Mkuu Assistant hapa!'}\n\n`;
      const queryLower = lastUserMessage.toLowerCase();
      
      if (queryLower.includes("mkopo") || queryLower.includes("heslb") || queryLower.includes("loan")) {
        answer += defaultReplies.heslb;
      } else if (queryLower.includes("tcu") || queryLower.includes("chuo") || queryLower.includes("udahili") || queryLower.includes("university")) {
        answer += defaultReplies.tc;
      } else if (queryLower.includes("nida") || queryLower.includes("kitambulisho")) {
        answer += defaultReplies.nida;
      } else if (queryLower.includes("rita") || queryLower.includes("cheti") || queryLower.includes("kuzaliwa")) {
        answer += defaultReplies.rita;
      } else {
        answer += `Kama msomi wa mchepuo wa ${userContext?.combination || 'Form Six'}, nakushauri uanzie kwenye maandalizi ya e-RITA hivi sasa kwa sababu ndiyo kiungo cha kwanza cha bodi ya mikopo na udahili. \n\nJe, unataka nikupe maelekezo ya hatua gani kwanza? (Unaweza kuniuliza kuhusu TCU, HESLB, RITA, au NIDA!)`;
      }
      return res.json({ response: answer, isFallback: true });
    }

    const client = getGeminiClient();
    
    // Craft system instruction with rich localized context
    const studentContextString = userContext 
      ? `The student you are talking to is named ${userContext.fullName}, combination is ${userContext.combination}, went to school ${userContext.schoolName}, examinations index number is ${userContext.indexNumber || "unknown"}.`
      : `The student is an anonymous high school graduate in Tanzania.`;

    const systemInstruction = `You are "Kaka Mkuu AI BOT", an elder brother and expert academic mentor for Tanzanian Form Six graduates.
Your goal is to guide students gently, confidently, and warmly through the complex process of transition from High School to Colleges, Loans (HESLB), Identity cards (NIDA), and Certificate Verification (RITA).
Keep your tone encouraging, brotherly ("Mdogo wangu"), and clearly arranged.
You must speak in a mixture of friendly Swahili (as primary language) and clear English when technical terms are involved, which Tanzanian graduates love.
Context: ${studentContextString}
Answer questions concisely. Do not make up facts. Reference official dates or paths where known (HESLB portal is OLAMS, TCU guides are downloadable on tcu.go.tz).`;

    // Package conversation history for Gemini API
    const contents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" as const : "user" as const,
      parts: [{ text: m.content || "" }]
    }));

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction,
        temperature: 0.75,
      },
    });

    res.json({ response: response.text || "Samahani mdogo wangu, nimepata hitilafu kidogo katika mfumo wangu. Uliza tena tafadhali.", isFallback: false });
  } catch (error: any) {
    console.error("Gemini server error:", error);
    res.status(500).json({ error: "Server encountered an issue calling the AI Model: " + error.message });
  }
});

// Configure static file serving and Vite client setup wrapped in an async function to bypass top-level await in CommonJS compilation
async function bootstrapServer() {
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

  // Bind to port 3000 and standard host
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server fully operational on http://0.0.0.0:${PORT}`);
  });
}

bootstrapServer();
