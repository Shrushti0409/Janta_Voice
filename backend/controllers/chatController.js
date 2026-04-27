const OpenAI = require('openai');

// @desc    Handle chat messages
// @route   POST /api/chat
// @access  Public
const chatWithBot = async (req, res) => {
    try {
        const { message } = req.body;

        if (!message) {
            return res.status(400).json({ message: 'Message is required' });
        }

        // Initialize OpenAI client
        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });

        // System prompt for the chatbot
        const systemPrompt = `You are a helpful chatbot for Janta Voice / Smart Village. Your role is to assist users with:
- Registering complaints
- Tracking the status of complaints
- Guiding users on how to use the platform
- Providing information about village services

Detect the language of the user's message. If the user types in Marathi, respond in simple and clear Marathi. If the user types in English, respond in English. Keep responses concise and helpful.`;

        // Call OpenAI API
        const completion = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: message }
            ],
            max_tokens: 150,
            temperature: 0.7,
        });

        const botResponse = completion.choices[0].message.content.trim();

        res.json({ response: botResponse });
    } catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = { chatWithBot };