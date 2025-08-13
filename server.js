// server.js
// server.js
require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 🔹 Context from your provided website content
const websiteContext = `
Omishtu-Joy Tech Solutions – Service Offerings

1. Custom Software Development
We specialize in designing and developing customized software solutions for businesses across industries. Every solution is scalable, user-friendly, and optimized for efficiency.
Offerings include:
- ERP Systems: Automate finance, HR, supply chain, procurement, inventory; real-time dashboards; AI predictive analytics.
- Web & Mobile Applications: Native and cross-platform iOS & Android apps; scalable web apps with modern UI/UX; integration with APIs (payment, logistics).
- E-learning & LMS: Platforms for schools, universities, corporate training; AI-based adaptive learning; quizzes, certifications, video conferencing.
- Workflow Automation: Billing, scheduling, reporting automation; AI chatbots for customer interaction.

2. AI & Data Solutions
We leverage AI and Big Data to optimize operations, automate processes, and improve decision-making.
Offerings include:
- AI Predictive Analytics: Forecast customer behavior, demand trends, risks.
- AI Soil Investigation & Crop Recommendation: Smart soil testing; AI crop recommendations; fertilizer optimization.
- AI Chatbots & Virtual Assistants: For customer support, healthcare, e-commerce; integration with CRM, ERP, social media.
- Machine Learning & Image Recognition: Document scanning, automated data entry; medical imaging for diagnostics.

About Us – The Journey of Omishtu-Joy Tech Solutions
Founded to leverage cutting-edge tech to solve challenges in agriculture, healthcare, business automation, and digital transformation. From research to recognized AI innovator, trusted by enterprises, healthcare institutions, and businesses in Ethiopia and beyond.
`;

// 🔹 Call Groq API
async function callGroqChat(systemPrompt, userPrompt) {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      max_tokens: 500
    })
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Groq API error: ${text}`);
  }

  const j = await res.json();
  return j.choices?.[0]?.message?.content ?? '';
}

app.post('/chat', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: 'Missing message' });

    const systemPrompt = `
You are a helpful assistant for Omishtu-Joy Tech Solutions.
Only answer using the context below.
If the question is outside of the context, say:
"I’m not sure, but I can connect you with a human representative."
Be concise and polite.

Context:
${websiteContext}
    `;

    const answer = await callGroqChat(systemPrompt, message);
    res.json({ answer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server running at http://localhost:${port}`));
