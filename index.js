import dotenv from "dotenv";
import express from "express";
import createAgent from "./utility/agent.js";
import cors from "cors";

dotenv.config();

const app = express();
const PORT = 3000;
app.use(cors());
app.use(express.json());

let runAgent;

(async () => {
  runAgent = await createAgent();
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

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
