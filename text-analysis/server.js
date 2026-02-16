const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const compromise = require("compromise");

const app = express();
const port = 4000;

app.use(cors());
app.use(bodyParser.json());

app.post("/analyze", (req, res) => {
  const text = req.body.text;
  if (!text) {
    return res.status(400).json({ error: "متن ورودی الزامی است" });
  }

  const doc = compromise(text);
  const verbs = doc.verbs().out("array");
  const nouns = doc.nouns().out("array");

  const steps = [];
  const edges = [];

  let currentStepId = 0;
  let isInIfElse = false;

  nouns.forEach((word, index) => {
    if (word.toLowerCase() === "if" || word.toLowerCase() === "else") {
      steps.push({
        id: `step${currentStepId}`,
        label: `${word.toUpperCase()} statement`,
      });
      currentStepId++;

      isInIfElse = true;
    } else {
      if (isInIfElse) {
        steps.push({
          id: `step${currentStepId}`,
          label: word,
        });
        currentStepId++;
        isInIfElse = false;
      } else {
        steps.push({
          id: `step${currentStepId}`,
          label: word,
        });
        currentStepId++;
      }
    }

    if (index > 0) {
      edges.push({
        from: `step${currentStepId - 2}`,
        to: `step${currentStepId - 1}`,
      });
    }
  });

  res.json({ steps, edges });
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

