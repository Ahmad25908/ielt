'use server'

import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export interface SpeakingResult {
    bandScore?: number
    fluency?: number
    vocabulary?: number
    grammar?: number
    pronunciation?: number
    feedback?: string
    error?: string
}

export async function gradeSpeaking(transcript: string): Promise<SpeakingResult> {
    if (!transcript || transcript.trim().length < 10) {
        return {
            error: 'Transcript too short. Please speak more.'
        }
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-001" })

    const prompt = `
    Act as an expert IELTS speaking examiner. Analyze the following transcript from a student's speaking test.
    
    Transcript: "${transcript}"
    
    Provide detailed scoring and feedback in the following JSON format ONLY (no markdown):
    {
      "bandScore": number (overall band 0-9),
      "fluency": number (fluency & coherence 0-9),
      "vocabulary": number (lexical resource 0-9),
      "grammar": number (grammatical range 0-9),
      "pronunciation": number (estimated based on word choice 0-9),
      "feedback": "string (2-3 specific tips in natural spoken English, as if you're speaking to them)"
    }
    
    Make the feedback warm, encouraging, and specific. Include phrases like:
    - "I noticed you used..."
    - "Try to..."
    - "Your use of... was excellent"
    - "Consider practicing..."
  `

    try {
        const result = await model.generateContent(prompt)
        const response = await result.response
        const text = response.text()

        // Clean up the response
        const jsonString = text
            .replace(/```json/g, '')
            .replace(/```/g, '')
            .trim()

        const parsed = JSON.parse(jsonString)

        return {
            bandScore: parsed.bandScore || 7.0,
            fluency: parsed.fluency || 7.0,
            vocabulary: parsed.vocabulary || 7.0,
            grammar: parsed.grammar || 7.0,
            pronunciation: parsed.pronunciation || 7.0,
            feedback: parsed.feedback || 'Great job! Keep practicing to improve further.'
        }
    } catch (error) {
        console.error("Error grading speaking:", error)
        return {
            error: "Failed to analyze speech. Please try again."
        }
    }
}
