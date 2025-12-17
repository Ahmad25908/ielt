import { io, Socket } from 'socket.io-client';

const PYTHON_BACKEND_URL = 'http://127.0.0.1:8000';

class LiveCoachService {
    socket: Socket | null = null;
    onResponseCallback: ((data: any) => void) | null = null;
    onErrorCallback: ((error: any) => void) | null = null;

    connect(onResponse: (data: any) => void, onError: (error: any) => void) {
        this.onResponseCallback = onResponse;
        this.onErrorCallback = onError;

        console.log(`Connecting to Python Coach at ${PYTHON_BACKEND_URL}...`);

        this.socket = io(PYTHON_BACKEND_URL, {
            transports: ['polling', 'websocket'], // Allow polling first for better compatibility
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
            autoConnect: true,
        });

        this.socket.on('connect_error', (err) => {
            console.error('Socket connection error:', err);
            if (this.onErrorCallback) this.onErrorCallback(err);
        });

        this.socket.on('connect', () => {
            console.log('Connected to Python Coach');
        });

        this.socket.on('coach_response', (data) => {
            if (this.onResponseCallback) this.onResponseCallback(data);
        });

        this.socket.on('error', (data) => {
            if (this.onErrorCallback) this.onErrorCallback(data);
        });

        this.socket.on('disconnect', () => {
            console.log('Disconnected from Python Coach');
        });
    }

    sendAudioText(text: string) {
        if (this.socket && this.socket.connected) {
            this.socket.emit('process_audio', { text });
        } else {
            console.warn('Socket not connected');
        }
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }
}

export const liveCoach = new LiveCoachService();
