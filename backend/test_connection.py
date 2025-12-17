import socketio
import asyncio
import time

# Create a Socket.IO client
sio = socketio.Client()

@sio.event
def connect():
    print("I'm connected!")
    # Send a test message
    sio.emit('process_audio', {'text': 'Hello, are you there?'})

@sio.event
def connect_error(data):
    print("The connection failed!")

@sio.event
def disconnect():
    print("I'm disconnected!")

@sio.on('coach_response')
def on_message(data):
    print('I received a message!')
    print(data)
    sio.disconnect()

def main():
    try:
        print("Attempting to connect to http://localhost:8000")
        sio.connect('http://localhost:8000')
        sio.wait()
    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == '__main__':
    main()
