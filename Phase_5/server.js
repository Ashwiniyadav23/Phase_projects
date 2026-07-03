const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Gemini setup
const genAI = new GoogleGenerativeAI(process.env.API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

// Route
app.post('/ask-gemini', async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({
        error: "Question is required"
      });
    }

    // Ask Gemini
    const result = await model.generateContent(question);
    const response = await result.response;
    const answer = response.text();

    res.json({
      answer: answer
    });

  } catch (error) {
  console.error("FULL GEMINI ERROR:");
  console.error(error);

  res.status(500).json({
    error: error.message
  });
}
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});