import express from 'express';
import bodyParser from 'body-parser';
import axios from 'axios';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();

const app = express();

app.use(cors());
app.use(bodyParser.json());

const API_KEY = process.env.XAI_API_KEY;

app.post('/draftemail', async (req, res) => {
  const lead = req.body;

  if (!lead) {
    return res.status(400).json({ error: 'Missing lead data' });
  }

  const prompt = `
Given the following lead information and notes, provide:
A personalized email draft for outreach including their name, company, interactions with them and any relevant details.

Lead Info:
${JSON.stringify(lead, null, 2)}


Format your response as JSON:
{
  "email_draft": "<email content>"
}
`;

  try {
    const response = await axios.post(
      'https://api.x.ai/v1/chat/completions',
      {
        model: 'grok-4-latest',
        messages: [
          { role: 'system', content: 'You are Grok, a smart sales development representative assistant.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.4,
        stream: false,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${API_KEY}`,
        },
      }
    );

    
    const grokResponse = response.data.choices[0].message.content;

    let parsed;
    try {
      parsed = JSON.parse(grokResponse);
    } catch (e) {
      return res.status(500).json({ error: 'Error parsing Grok API response', detail: e.message, rawResponse: grokResponse });
    }

    return res.json(parsed);

  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.post('/providescore', async (req, res) => {
  const lead = req.body;

  if (!lead) {
    return res.status(400).json({ error: 'Missing lead or notes data' });
  }

  const prompt = `
Given the following lead information with name, company and interactions and more, provide:
1) A lead qualification score (0-100) with reasons.


Lead Info:
${JSON.stringify(lead, null, 2)}

Notes:

Format your response as JSON:
{
  "score": <number>,
  "reason": "<explanation>"
}
`;

  try {
    const response = await axios.post(
      'https://api.x.ai/v1/chat/completions',
      {
        model: 'grok-4-latest',
        messages: [
          { role: 'system', content: 'You are Grok, a smart sales development representative assistant.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.4,
        stream: false,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${API_KEY}`,
        },
      }
    );

    
    const grokResponse = response.data.choices[0].message.content;

    let parsed;
    try {
      parsed = JSON.parse(grokResponse);
    } catch (e) {
      return res.status(500).json({ error: 'Error parsing Grok API response', detail: e.message, rawResponse: grokResponse });
    }

    return res.json(parsed);

  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});
