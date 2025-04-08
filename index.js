import dotenv from "dotenv";
import express from "express";
import openaiAgent from "./utility/openaiAgent.js";
import geminiAgent from "./utility/geminiAgent.js";
import cors from "cors";

dotenv.config();

const app = express();
const PORT = 3000;
app.use(cors());
app.use(express.json());

let runAgent;
let runAgent2;

(async () => {
  runAgent = await openaiAgent();
  runAgent2 = await geminiAgent();
})();

app.post("/chat", async (req, res) => {
  const { message } = req.body;
  if (!runAgent) return res.status(503).send("Agent not ready.");

  try {
    const response = await runAgent(message);
    res.json({ response });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/gemini-chat", async (req, res) => {
  const { message } = req.body;
  if (!runAgent2) return res.status(503).send("Agent not ready.");

  try {
    const response = await runAgent2(message);
    res.json({ response });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
