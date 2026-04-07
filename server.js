const express = require("express");
const axios = require("axios");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const OPEN_TDB_BASE_URL = "https://opentdb.com";

app.use(express.static(path.join(__dirname, "public")));

function normalizeQuestion(rawQuestion) {
  const choices = [...rawQuestion.incorrect_answers, rawQuestion.correct_answer]
    .sort(() => Math.random() - 0.5)
    .map((choice) => decodeURIComponent(choice));

  return {
    id: decodeURIComponent(rawQuestion.question),
    category: decodeURIComponent(rawQuestion.category),
    difficulty: decodeURIComponent(rawQuestion.difficulty),
    type: decodeURIComponent(rawQuestion.type),
    question: decodeURIComponent(rawQuestion.question),
    correctAnswer: decodeURIComponent(rawQuestion.correct_answer),
    choices
  };
}

app.get("/api/categories", async (req, res) => {
  try {
    const response = await axios.get(`${OPEN_TDB_BASE_URL}/api_category.php`, {
      timeout: 10000
    });

    res.json({
      categories: response.data.trivia_categories || []
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to load quiz categories at the moment."
    });
  }
});

app.get("/api/quiz", async (req, res) => {
  const amount = Number.parseInt(req.query.amount, 10) || 10;
  const category = req.query.category;
  const difficulty = req.query.difficulty;
  const type = req.query.type;

  const params = {
    amount: Math.min(Math.max(amount, 1), 20),
    encode: "url3986"
  };

  if (category && category !== "any") {
    params.category = category;
  }

  if (difficulty && difficulty !== "any") {
    params.difficulty = difficulty;
  }

  if (type && type !== "any") {
    params.type = type;
  }

  try {
    const response = await axios.get(`${OPEN_TDB_BASE_URL}/api.php`, {
      params,
      timeout: 10000
    });

    if (response.data.response_code !== 0) {
      return res.status(400).json({
        message: "No quiz questions found with your selected filters. Try broader options."
      });
    }

    const questions = response.data.results.map(normalizeQuestion);

    return res.json({
      total: questions.length,
      questions
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch quiz questions right now. Please try again."
    });
  }
});

app.listen(PORT, () => {
  console.log(`Quiz app is running at http://localhost:${PORT}`);
});
