const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post('/', async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // List models for debugging
    const modelsList = await genAI.listModels().catch(e => { console.error('List Models failed:', e); return null; });
    if (modelsList) {
      console.log('Available models:', modelsList.models.map(m => m.name));
    }

    const model = genAI.getGenerativeModel({ model: "models/gemini-1.5-flash" });

    // System prompt to keep the AI focused on career advice
    const systemPrompt = `You are the CareerForge AI Tutor. User Query: ${message}`;

    console.log('Gemini API Key present:', !!process.env.GEMINI_API_KEY);
    
    const result = await model.generateContent(systemPrompt);
    const response = await result.response;
    const text = response.text();

    console.log('Gemini response received');
    res.json({ response: text });
  } catch (error) {
    console.error('Gemini API Error Detail:', error);
    res.status(500).json({ 
      error: 'Failed to get response from AI', 
      details: error.message,
      stack: error.stack,
      status: error.status,
      statusText: error.statusText
    });
  }
});

module.exports = router;
