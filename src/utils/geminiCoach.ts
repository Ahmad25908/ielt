/**
 * GeminiCoach - Frontend-only IELTS Speaking Coach
 * Uses Gemini API via Next.js API route (no WebSocket, no backend)
 */

interface Message {
    role: 'user' | 'model';
    text: string;
    native_text?: string;
    english_text?: string;
    correction?: string;
    pronunciation_score?: number;
    pronunciation_feedback?: string[];
}

interface CoachResponse {
    text: string;
    native_text?: string;
    english_text?: string;
    correction?: string;
    pronunciation_score?: number;
    pronunciation_feedback?: string[];
}

type ResponseCallback = (response: CoachResponse) => void;
type ErrorCallback = (error: string) => void;

class GeminiCoachService {
    private conversationHistory: Message[] = [];
    private onResponseCallback: ResponseCallback | null = null;
    private onErrorCallback: ErrorCallback | null = null;
    private abortController: AbortController | null = null;

    /**
     * Initialize the coach service
     */
    connect(onResponse: ResponseCallback, onError: ErrorCallback) {
        this.onResponseCallback = onResponse;
        this.onErrorCallback = onError;
        console.log('Gemini Coach initialized and ready');
    }

    /**
     * Send user message to Gemini and stream response
     */
    async sendMessage(userText: string) {
        if (!userText.trim()) {
            console.warn('Empty message, skipping');
            return;
        }

        // Cancel any ongoing request
        if (this.abortController) {
            this.abortController.abort();
        }

        this.abortController = new AbortController();

        // Add user message to history
        const userMessage: Message = {
            role: 'user',
            text: userText.trim()
        };
        this.conversationHistory.push(userMessage);

        try {
            // Call Gemini API route with SSE streaming
            const response = await fetch('/api/gemini-stream', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    text: userText,
                    conversationHistory: this.conversationHistory.slice(0, -1) // All except current
                }),
                signal: this.abortController.signal,
            });

            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }

            if (!response.body) {
                throw new Error('No response body');
            }

            // Process SSE stream
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';
            let fullResponse = '';

            while (true) {
                const { done, value } = await reader.read();

                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n\n');
                buffer = lines.pop() || '';

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const jsonStr = line.slice(6);
                        try {
                            const data = JSON.parse(jsonStr);

                            if (data.complete && data.data) {
                                // Final response with parsed data
                                const coachResponse = data.data;

                                // Add to conversation history
                                const modelMessage: Message = {
                                    role: 'model',
                                    text: coachResponse.text,
                                    native_text: coachResponse.native_text,
                                    english_text: coachResponse.english_text,
                                    correction: coachResponse.correction,
                                    pronunciation_score: coachResponse.pronunciation_score,
                                    pronunciation_feedback: coachResponse.pronunciation_feedback
                                };
                                this.conversationHistory.push(modelMessage);

                                // Trigger callback
                                if (this.onResponseCallback) {
                                    this.onResponseCallback(coachResponse);
                                }
                            } else if (data.chunk) {
                                // Streaming chunk (optional: for real-time display)
                                fullResponse += data.chunk;
                            } else if (data.error) {
                                throw new Error(data.error);
                            }
                        } catch (e) {
                            console.error('Failed to parse SSE data:', e);
                        }
                    }
                }
            }

        } catch (error: any) {
            if (error.name === 'AbortError') {
                console.log('Request cancelled');
                return;
            }

            console.error('Gemini coach error:', error);
            if (this.onErrorCallback) {
                this.onErrorCallback(error.message || 'Failed to get response');
            }
        }
    }

    /**
     * Clear conversation history
     */
    reset() {
        this.conversationHistory = [];
        console.log('Conversation history cleared');
    }

    /**
     * Get conversation history
     */
    getHistory(): Message[] {
        return [...this.conversationHistory];
    }

    /**
     * Disconnect (cleanup)
     */
    disconnect() {
        if (this.abortController) {
            this.abortController.abort();
            this.abortController = null;
        }
        this.conversationHistory = [];
        console.log('Gemini Coach disconnected');
    }
}

// Export singleton instance
export const geminiCoach = new GeminiCoachService();
export type { Message, CoachResponse };
