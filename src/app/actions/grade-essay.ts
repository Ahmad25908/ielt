'use server'

import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export interface GradeResult {
    band: number;
    feedback: string;
    improvedVersion: string;
    taskResponse: number;
    coherenceCohesion: number;
    lexicalResource: number;
    grammaticalRange: number;
}

export async function gradeEssay(essay: string, taskType: 'task1' | 'task2'): Promise<GradeResult> {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
    Act as an expert IELTS examiner. Grade the following ${taskType === 'task1' ? 'Task 1' : 'Task 2'} essay.
    
    Essay:
    "${essay}"

    Provide the output in the following JSON format ONLY (no markdown code blocks):
    {
      "band": number,
      "taskResponse": number,
      "coherenceCohesion": number,
      "lexicalResource": number,
      "grammaticalRange": number,
      "feedback": "string (comprehensive feedback)",
      "improvedVersion": "string (a band 9 version of the essay)"
    }
  `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Clean up potential markdown code blocks
        const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();

        return JSON.parse(jsonString) as GradeResult;
    } catch (error) {
        console.error("Error grading essay:", error);
        throw new Error("Failed to grade essay. Please try again.");
    }
}
