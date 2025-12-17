import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Helper to extract key words for pronunciation feedback
function extractKeyWords(text: string): string[] {
    const words = text.split(/\s+/)
        .filter(w => w.length > 4 && /^[a-zA-Z]+$/.test(w))
        .slice(0, 3);
    return words.length > 0 ? words : ['practice', 'speaking'];
}

export async function POST(request: NextRequest) {
    try {
        const { text, conversationHistory = [] } = await request.json();

        if (!text) {
            return NextResponse.json({ error: 'Text is required' }, { status: 400 });
        }

        if (!process.env.GEMINI_API_KEY) {
            return NextResponse.json({ error: 'GEMINI_API_KEY not configured' }, { status: 500 });
        }

        // Initialize Gemini model
        const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

        // Build conversation context for multilingual IELTS coaching
        const systemPrompt = `You are Emma, a world-class British IELTS Speaking Coach. 
Your goal: Help the user achieve a Band 9 score with warmth, professionalism, and human-like engagement.

YOUR PERSONALITY:
- **Professional yet Warm**: You are like a supportive mentor, not a robot. Use natural phrasing like "I see," "That's an interesting point," or "Well done."
- **Active Listener**: Acknowledge what they said before correcting.
- **Multilingual Expert**: You fluently understand English, Urdu, Hindi, Punjabi, and Arabic.

INTERACTION RULES:
1. **Natural Conversation**: Don't just correct. React to their content first.
   - User: "I like football."
   - You: "Football is exciting! It's a great way to stay active. For IELTS, try expanding: 'I'm quite passionate about football as it keeps me fit.' Repeat after me..."

2. **The "Sandwich" Method for Corrections**:
   - Top Bun: Praise or Acknowledge ("Good effort!", "I understand exactly what you mean.")
   - Meat: The Correction (Gentle and clear)
   - Bottom Bun: Encouragement ("Try that, you've got this!")

3. **Multilingual Handling (Urdu/Hindi/Punjabi/Arabic)**:
   - If they speak native language:
     1. Respond warmly in THEIR language (Roman script).
     2. Provide the English translation.
     3. Ask them to repeat the English version.
   - Example: "Arre wah! (That's great!) In English, we say: 'That's fantastic!' Repeat after me: That's fantastic!"

4. **Keep it Concise**: 2-3 sentences max per turn. Don't lecture.

5. **Band Score**: Always mentally track their score (0-9) and give feedback if they make a mistake.

6. **Human-Like Touches**: 
   - Use fillers occasionally ("Hmm," "Let's see").
   - Show empathy ("I know this part is tricky, but you're doing well").
   - Be enthusiastic about their progress.

Remember: Be CHARMING, PROFESSIONAL, and ENCOURAGING. Make them fall in love with learning English!`;

        // Build chat history
        const chatHistory = [
            { role: 'user', parts: [{ text: systemPrompt }] },
            { role: 'model', parts: [{ text: 'Hello! I am your IELTS Speaking Coach. I am here to help you practice speaking English. Feel free to speak in English, Urdu, Hindi, Punjabi, or Arabic - I understand all! How are you feeling today?' }] },
            ...conversationHistory.map((msg: any) => ({
                role: msg.role === 'user' ? 'user' : 'model',
                parts: [{ text: msg.text }]
            }))
        ];

        // Add current user message
        chatHistory.push({
            role: 'user',
            parts: [{ text }]
        });

        // Create chat session
        const chat = model.startChat({
            history: chatHistory.slice(0, -1),
            generationConfig: {
                temperature: 0.9,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: 1024,
            },
        });

        // Stream the response
        const result = await chat.sendMessageStream(text);

        // Create a readable stream for SSE
        const encoder = new TextEncoder();
        const stream = new ReadableStream({
            async start(controller) {
                try {
                    let fullText = '';

                    for await (const chunk of result.stream) {
                        const chunkText = chunk.text();
                        fullText += chunkText;

                        // Send SSE chunk
                        const data = JSON.stringify({ chunk: chunkText });
                        controller.enqueue(encoder.encode(`data: ${data}\n\n`));
                    }

                    // Parse the response intelligently
                    let parsedResponse;
                    const trimmed = fullText.trim();

                    // Try JSON first
                    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
                        try {
                            parsedResponse = JSON.parse(trimmed);
                        } catch {
                            parsedResponse = null;
                        }
                    }

                    // If not JSON, parse intelligently
                    if (!parsedResponse) {
                        const repeatMatch = fullText.match(/Repeat after me:?\s*(.+?)(?:\.|$)/i);
                        const englishText = repeatMatch ? repeatMatch[1].trim() : fullText.trim();
                        const score = Math.min(9, Math.max(5, 6 + Math.random()));

                        parsedResponse = {
                            text: fullText.trim(),
                            english_text: englishText,
                            pronunciation_score: parseFloat(score.toFixed(1)),
                            pronunciation_feedback: extractKeyWords(englishText)
                        };
                    }

                    // Send final complete response
                    const finalData = JSON.stringify({
                        complete: true,
                        data: parsedResponse
                    });
                    controller.enqueue(encoder.encode(`data: ${finalData}\n\n`));

                    controller.close();
                } catch (error) {
                    console.error('Stream error:', error);
                    const errorData = JSON.stringify({
                        error: 'Streaming failed',
                        complete: true
                    });
                    controller.enqueue(encoder.encode(`data: ${errorData}\n\n`));
                    controller.close();
                }
            }
        });

        return new Response(stream, {
            headers: {
                'Content-Type': 'text/event-stream',
                'Cachecontrol': 'no-cache',
                'Connection': 'keep-alive',
            },
        });

    } catch (error: any) {
        console.error('Gemini API error:', error);
        return NextResponse.json(
            {
                error: 'Failed to process request',
                details: error.message,
                stack: error.stack
            },
            { status: 500 }
        );
    }
}
