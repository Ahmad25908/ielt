'use server'

export interface ChatResponse {
    text?: string
    native_text?: string
    english_text?: string
    correction?: string
    pronunciation_score?: number
    is_json: boolean
    language_code?: string
}

export async function chatWithCoach(history: any[], msg: string): Promise<ChatResponse> {
    return { text: "Deprecated. Use Python Backend.", is_json: false }
}
