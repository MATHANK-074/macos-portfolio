// AI Service for MATHAN's macOS Dev Portfolio
// Uses Google Gemini API with smart offline fallback
import { codingStats } from "../data/codingStats.js";
import { developerProfile } from "../data/developerProfile.js";
import { projects } from "../data/projects.js";
import { socialLinks } from "../data/socialLinks.js";
import { achievements } from "../data/achievements.js";

const PROJECT_LIST_TEXT = projects
  .map((p, i) => `${i + 1}. ${p.name}${p.subtitle ? ` (${p.subtitle})` : ""}: ${p.description}`)
  .join("\n");

const ACHIEVEMENT_LIST_TEXT = achievements
  .map((a) => `- ${a.title}: ${a.description}`)
  .join("\n");

const MATHAN_KNOWLEDGE_BASE = `
You are "Ask MATHAN AI", a helpful virtual assistant embedded in MATHAN's macOS-themed developer portfolio.
Answer questions about MATHAN and this portfolio naturally, briefly, and accurately.

=== MATHAN'S PROFILE & DETAILS ===
- Name: ${developerProfile.shortName} (${developerProfile.name})
- Role: ${developerProfile.role}
- Education: B.Tech ${developerProfile.education.degree} student at ${developerProfile.education.college} (${developerProfile.education.location}, graduating ${developerProfile.education.graduation}, CGPA: ${developerProfile.education.cgpa}).
- Focus: ${developerProfile.interests.join(" • ")}

=== TECHNICAL SKILLS ===
C, Python, Java, JavaScript, React.js, HTML, CSS, React Native, Expo, Node.js, Express.js, REST APIs, MySQL, MongoDB, SQLite, Machine Learning, Deep Learning, Computer Vision, RAG, Agentic AI, NLP, Power BI, Data Visualization, VS Code, Git, GitHub, ChatGPT, Codex, Antigravity, MCP Servers, n8n, Vercel, Render.

=== PROJECTS ===
${PROJECT_LIST_TEXT}

=== ACHIEVEMENTS ===
${ACHIEVEMENT_LIST_TEXT}

=== CONTACT & LINKS ===
- Email: ${socialLinks.email}
- GitHub: ${socialLinks.github}
- LinkedIn: ${socialLinks.linkedin}
- LeetCode: ${socialLinks.leetcode}

=== STRICT RULES ===
- Answer naturally and briefly (1 to 3 short paragraphs or bullet points).
- Never claim MATHAN has experience, achievements, projects, or technologies that are not listed above.
- If information is unavailable, say that it is not included in the portfolio.
- Do not mention any other developer.
`;

// Smart offline fallback logic if no API key is provided
function getOfflineFallbackResponse(userMessage) {
  const query = userMessage.toLowerCase().trim();

  if (/crop-care-crew|crop care|crop/i.test(query)) {
    return `### 🌾 CROP-CARE-CREW
**CROP-CARE-CREW** is an AI-enabled smart-farming solution for crop monitoring and management. It also won **First Prize** at the CROP CARE CREW project presentation.`;
  }

  if (/project|work|build|app|repo|weld|rural/i.test(query)) {
    return `### 🚀 MATHAN's Projects
1. **CROP-CARE-CREW** — AI-enabled smart-farming solution for crop monitoring and management.
2. **AI Vision Weld** — Vision-based welding quality inspection using AI.
3. **Healthcare for Rural Areas** — Platform delivering basic health services to remote communities.`;
  }

  if (/skill|tech|stack|language|framework/i.test(query)) {
    return `### 🛠️ MATHAN's Skills
* **Languages:** Python, Java, C
* **Web / MERN:** React.js, Node.js, Express.js, MongoDB, MySQL
* **AI & ML:** Machine Learning, Deep Learning, Computer Vision, TensorFlow, PyTorch
* **Tools:** Git / GitHub`;
  }

  if (/achievement|award|prize|hackathon|leetcode/i.test(query)) {
    return `### 🏆 Achievements\n${achievements
      .map((a) => `* **${a.title}** — ${a.description}`)
      .join("\n")}`;
  }

  if (/focus|focusing|goal/i.test(query)) {
    return `### 🎯 Current Focus
MATHAN is focusing on **AI Systems • MERN Applications**, combining Machine Learning, Deep Learning, and Computer Vision with full-stack web development.`;
  }

  if (/contact|email|reach|hire|linkedin|github|leetcode|message/i.test(query)) {
    return `### 📬 Contact MATHAN
* **Email:** [mathankumark.28aid@gmail.com](mailto:mathankumark.28aid@gmail.com)
* **GitHub:** [MATHANK-074](https://github.com/MATHANK-074)
* **LinkedIn:** [Mathankumar K](https://www.linkedin.com/in/mathankumar-k-438834348/)
* **LeetCode:** [mathankumar_k](https://leetcode.com/u/mathankumar_k)`;
  }

  if (/who|about|education|college|mathank/i.test(query)) {
    return `### 👋 Meet MATHAN
**MATHAN** is an **Aspiring AI Engineer / MERN Stack Developer** and a **Pre-Final Year Artificial Intelligence & Data Science student at Kongu Engineering College**, focusing on **AI Systems • MERN Applications**.`;
  }

  return `Hello! I'm **Ask MATHAN AI**. I can answer questions about MATHAN's:
- 🚀 **Projects** (CROP-CARE-CREW, AI Vision Weld, Healthcare for Rural Areas)
- 🛠️ **Skills** (Python, Java, MERN, ML/DL, Computer Vision)
- 🏆 **Achievements** (Hackathon winner, First Prize, ${codingStats.problemsSolved} LeetCode)
- 📬 **Contact & Links**

What would you like to know?`;
}

/**
 * Send message to Gemini API with conversational history
 * @param {Array<{ role: 'user' | 'model', text: string }>} conversationHistory
 * @returns {Promise<string>}
 */
export async function sendChatMessage(conversationHistory) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  const lastUserMessage = conversationHistory[conversationHistory.length - 1]?.text || "";

  if (!apiKey || apiKey.trim() === "" || apiKey === "your_gemini_api_key_here") {
    await new Promise((r) => setTimeout(r, 600));
    return getOfflineFallbackResponse(lastUserMessage);
  }

  const contents = conversationHistory.map((item) => ({
    role: item.role === "model" ? "model" : "user",
    parts: [{ text: item.text }],
  }));

  const models = ["gemini-3.8-flash", "gemini-2.5-flash", "gemini-1.5-flash", "gemini-2.0-flash"];

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: MATHAN_KNOWLEDGE_BASE }],
          },
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 600,
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.warn(`Gemini API error with model ${model}:`, errorData);
        continue;
      }

      const data = await response.json();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (reply) {
        return reply;
      }
    } catch (err) {
      console.warn(`Fetch error with model ${model}:`, err);
    }
  }

  return getOfflineFallbackResponse(lastUserMessage);
}
