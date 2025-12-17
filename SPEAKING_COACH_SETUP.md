# IELTS Speaking Coach - Setup Guide

## 🎯 Quick Start (5 Minutes)

This premium IELTS Speaking Coach uses Gemini AI and runs 100% from your browser - no backend server required!

### Prerequisites
- Node.js 18+ installed
- Chrome or Edge browser (for Web Speech API)
- Gemini API key (free tier: 1,000 requests/day)

---

## 📋 Step-by-Step Setup

### 1. Get Your Free Gemini API Key

1. Visit: **https://aistudio.google.com/app/apikey**
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Copy the generated key (starts with `AIza...`)

⚠️ **Important**: Keep this key private! Never commit it to GitHub.

---

### 2. Configure Environment Variables

1. Copy the example environment file:
   ```bash
   cp .env.example .env.local
   ```

2. Open `.env.local` and add your Gemini API key:
   ```env
   GEMINI_API_KEY=AIzaSy...your-actual-key-here
   ```

3. (Optional) Configure other services if needed:
   - Supabase (for user data)
   - Stripe (for payments)

---

### 3. Install Dependencies

```bash
npm install
```

This will install:
- `@google/generative-ai` - Gemini SDK
- `canvas-confetti` - Celebration animations
- All other Next.js and UI dependencies

---

### 4. Run the Development Server

```bash
npm run dev
```

The app will start at: **http://localhost:3000**

---

### 5. Run the Python Backend (Required for Dashboard)

The **Live Coach** feature (Dashboard) requires a Python backend for advanced real-time processing.

1.  **Install Python Dependencies:**
    ```bash
    npm run install:backend
    # OR manually: pip install -r backend/requirements.txt
    ```

2.  **Start the Backend Server:**
    ```bash
    npm run backend
    # OR manually: cd backend && python main.py
    ```

    The backend will start at: **http://localhost:8000**

> [!NOTE]
> The standard Speaking page (`/speaking`) works without this backend, but the Dashboard (`/dashboard/speaking`) requires it.

---

## 🚀 Using the Speaking Coach

### Desktop (Chrome/Edge)

1. Navigate to: **http://localhost:3000/speaking**
2. Grant camera and microphone permissions when prompted
3. Click the microphone button to start speaking
4. The AI coach will respond in real-time!

### Mobile (Android Chrome)

1. Open Chrome on your Android device
2. Visit: **http://[your-computer-ip]:3000/speaking**
   - Find your IP: Run `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
   - Example: `http://192.168.1.100:3000/speaking`
3. Grant permissions
4. Start practicing!

---

## 🎨  Features Overview

### Premium Components

1. **Animated Avatar** 🎭
   - Blinking eyes
   - Lip-sync during speech
   - Status indicators (Listening/Thinking/Speaking)

2. **Live Band Score** 📊
   - Real-time IELTS score (0-9)
   - Color-coded progress bar
   - Updates after each response

3. **Pronunciation Heatmap** 🌡️
   - Color-coded words (green/yellow/red)
   - Click any word to hear pronunciation
   - Visual feedback on pronunciation quality

4. **Daily Streak Counter** 🔥
   - Tracks consecutive days of practice
   - Milestone badges (7 days, 30 days, 100 days)
   - Confetti celebrations on achievements

5. **Share Clip** 📹
   - Record 15-second practice clips
   - Share on social media
   - Download as video file

6. **Mom Report** 💕
   - 30-second Urdu summary of session
   - Voice playback in Urdu
   - WhatsApp sharing for family

7. **Magic Mirror** ✨
   - Beauty filter for camera
   - Enhanced lighting and contrast
   - Toggle on/off

---

## 🌍 Multilingual Support

The coach understands and responds in:
- **English** (British accent)
- **Urdu** (اردو)
- **Hindi** (हिंदी)
- **Punjabi** (ਪੰਜਾਬੀ)
- **Arabic** (العربية)

### How It Works

When you speak in Urdu/Hindi, the coach:
1. Responds in your language first (encouragement)
2. Provides the correct English translation
3. Asks you to repeat the English sentence

**Example:**
```
You: "Sir mera dil dhadak raha hai"
Coach: "Arre tension na lo! Dil ka dhadakna normal hai. 
       English mein: I'm feeling nervous. 
       Repeat after me: I'm feeling nervous."
```

---

## 🔧 Troubleshooting

### Camera/Microphone Not Working

**Chrome:**
1. Click the padlock icon in the address bar
2. Enable camera and microphone permissions
3. Refresh the page

**Mobile:**
1. Go to Chrome Settings → Site Settings → Camera/Microphone
2. Allow permissions for your site
3. Reload the page

### Voice Not Speaking

**Issue:** No audio from coach

**Solution:**
1. Check browser volume
2. Wait 2-3 seconds after opening the page (voices need to load)
3. Try clicking the mic button once to trigger voice initialization

### Slow Response Time

**Expected:** < 1.8 seconds on normal internet

**If slower:**
1. Check your internet speed
2. Close other tabs/applications
3. Restart the browser
4. Verify Gemini API key is correct

### "API Error"

**Possible causes:**
1. API key not set in `.env.local`
2. API key invalid or expired
3. Free tier limit exceeded (1,000 requests/day)

**Solution:**
1. Verify API key in `.env.local`
2. Generate a new API key if needed
3. Wait 24 hours if limit exceeded

---

## 📱 Mobile-Specific Tips

### Best Practices for Mobile
- Use headphones for better audio quality
- Practice in a quiet environment
- Keep phone stable (use a stand if possible)
- Enable "Do Not Disturb" mode

### Android Chrome Settings
1. Enable "Desktop site" for better layout (optional)
2. Turn on "High quality" camera (Settings → Camera)
3. Disable battery saver during practice

---

## 🎯 Performance Benchmarks

### Target Metrics
- **Response time:** < 1.8s (Pakistan internet)
- **Camera FPS:** > 24fps with beauty filter
- **Zero connection errors**
- **Lip-sync accuracy:** < 100ms delay

### If Performance Issues
1. Disable Magic Mirror (reduces processing)
2. Close transcript panel
3. Use WiFi instead of mobile data
4. Update Chrome to latest version

---

## 🔐 Security & Privacy

- **API Key:** Never shared with client, stays server-side
- **Camera:** Used locally, never uploaded to servers
- **Audio:** Processed in browser, sent only as text to Gemini
- **Data:** No conversation data stored unless you use Supabase

---

## 🆘 Support

### Common Questions

**Q: Is this really free?**
A: Yes! Gemini free tier gives 1,000 requests/day. For typical use (20-30 min/day), you won't hit the limit.

**Q: Does it work offline?**
A: No, requires internet for Gemini API calls.

**Q: Can I use Safari?**
A: Safari has limited Web Speech API support. Chrome/Edge recommended.

**Q: Will my parents understand the Mom Report?**
A: Yes! It's in simple Urdu with voice playback.

---

## 🚢 Deployment (Optional)

### Deploy to Vercel

1. Push code to GitHub
2. Visit https://vercel.com
3. Import your repository
4. Add `GEMINI_API_KEY` to environment variables
5. Deploy!

Your coach will be live at: `https://your-app.vercel.app/speaking`

---

## 📚 Additional Resources

- Gemini API Docs: https://ai.google.dev/docs
- Web Speech API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API
- Next.js Docs: https://nextjs.org/docs

---

**Ready to become an IELTS Speaking Master? Let's go! 🚀**

*This coach is better than ₹50,000/month British academies - and it's FREE!* 🎉
