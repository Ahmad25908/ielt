# Premium IELTS Speaking Coach - Testing Checklist

## ✅ Pre-Test Setup (COMPLETED)

- [x] Gemini API key configured in `.env.local`
- [x] All components created
- [x] Dependencies installed (canvas-confetti)
- [x] API route created (`/api/gemini-stream`)

---

## 🧪 Manual Testing Steps

### Step 1: Start/Verify Dev Server

**If server is not running:**
```bash
npm run dev
```

**Expected output:**
```
▲ Next.js 16.0.4
- Local:    http://localhost:3000
 Ready in XXXms
```

**Check if running:** Open http://localhost:3000 in browser - if homepage loads, server is running.

---

### Step 2: Open Speaking Coach Page

**Desktop:**
1. Open Chrome browser
2. Navigate to: **http://localhost:3000/speaking**
3. Grant camera permission when prompted
4. Grant microphone permission when prompted

**What you should see:**
- Split-screen layout: Avatar on left, your camera on right
- Top bar with: LIVE COACH indicator, streak counter, band score
- Bottom controls: Share, Repeat, Mic button, Mom Report
- Green dot indicator showing "connected"

---

### Step 3: Test Basic Voice Interaction

1. **Click the microphone button** (center bottom)
   - Button should turn RED and pulse
   - "Recording" state active

2. **Speak clearly:** "Hello, I want to practice IELTS speaking"

3. **Observe:**
   - [ ] Live transcript appears on camera feed
   - [ ] After ~1-2 seconds, avatar changes to "Thinking..."
   - [ ] Gemini responds within 1.8 seconds
   - [ ] Avatar lip-syncs during speech
   - [ ] UK English female voice speaks the response
   - [ ] Band score bar updates
   - [ ] Message appears in transcript (if panel is open)

**✅ PASS if:** All above behaviors occur smoothly

---

### Step 4: Test Multilingual Correction

1. **Speak in Urdu:** "Sir mera dil dhadak raha hai"
   (Translation: "Sir, my heart is beating fast")

2. **Expected Response:**
   - [ ] Coach responds in Urdu first (encouragement)
   - [ ] Then provides English translation
   - [ ] Says "Repeat after me: I'm feeling nervous"
   - [ ] "Repeat After Me" button (🔁) appears at bottom

3. **Click the Repeat button**
   - [ ] Coach repeats the correct English sentence

**✅ PASS if:** Bilingual flow works correctly

---

### Step 5: Test Premium Components

#### A. Avatar Animation
- [ ] Eyes blink naturally every few seconds
- [ ] Mouth moves during speech (lip-sync)
- [ ] Status changes: Listening → Thinking → Speaking

#### B. Band Score Bar
- [ ] Shows current score (starts at 6.0)
- [ ] Updates after each response
- [ ] Color changes based on score (red/yellow/green)
- [ ] Smooth 1-second transition

#### C. Pronunciation Heatmap
- [ ] Appears after responses with word feedback
- [ ] Words are color-coded (green/yellow/red)
- [ ] Click word to hear pronunciation
- [ ] Legend shows color meaning

#### D. Streak Counter
- [ ] Shows current streak (🔥 icon)
- [ ] Increments on first daily use
- [ ] Shows milestone badges if applicable

#### E. Magic Mirror (Beauty Filter)
- [ ] Click ✨ button to toggle
- [ ] Camera gets slight blur/brightness enhancement
- [ ] Toggle on/off works smoothly

#### F. Transcript Panel
- [ ] Click 💬 button to open
- [ ] Shows full conversation history
- [ ] User messages in blue, coach in gray
- [ ] Native language shown in yellow italics
- [ ] Corrections shown in green

---

### Step 6: Test Share Clip

1. **Click Share button** (📤)
   - Dialog opens

2. **Click "Start Recording"**
   - 15-second countdown starts
   - Recording captures camera feed

3. **After 15 seconds:**
   - Video preview appears
   - Share and Download buttons available

4. **Click Download:**
   - File downloads as `.webm`

**✅ PASS if:** Video recording and download work

---

### Step 7: Test Mom Report

1. **Click Heart button** (❤️)
   - Dialog opens with Urdu summary

2. **Check summary content:**
   - Shows session duration
   - Shows current band score
   - Written in Urdu/Roman Urdu

3. **Click "🔊 Listen in Urdu"**
   - Voice speaks the summary
   - Uses Urdu/Hindi voice (if available)

4. **Click "WhatsApp" button:**
   - WhatsApp opens with pre-filled message

**✅ PASS if:** Report generation and sharing work

---

### Step 8: Performance Testing

**Response Time Test:**
1. Note the time when you finish speaking
2. Note the time when avatar starts speaking
3. Calculate difference

**Target:** < 1.8 seconds on normal internet

**Camera Performance:**
1. Check if camera feed is smooth
2. Toggle Magic Mirror on/off
3. Verify no lag or dropped frames

**Target:** > 24 FPS with beauty filter

---

## 🐛 Troubleshooting

### Issue: Page doesn't load
- Check if server is running (`npm run dev`)
- Try http://localhost:3001/speaking if 3000 is in use
- Clear browser cache and reload

### Issue: No camera/microphone
- Click padlock icon in address bar
- Grant permissions
- Reload page

### Issue: "API Error" or no AI response
- Check `.env.local` has `GEMINI_API_KEY`
- Verify API key is valid (test at https://aistudio.google.com)
- Check browser console for errors (F12)

### Issue: No voice output
- Check browser volume
- Wait 2-3 seconds after page load (voices need to load)
- Try clicking mic button to trigger initialization

### Issue: Slow responses (> 3 seconds)
- Check internet speed
- Try disabling other tabs/apps
- Verify Gemini API is not rate-limited

---

## 📱 Mobile Testing (Optional)

**Android Chrome:**
1. Find your computer's IP address:
   ```bash
   ipconfig
   # Look for IPv4 Address (e.g., 192.168.1.100)
   ```

2. On Android Chrome, visit:
   `http://[your-ip]:3000/speaking`

3. Grant camera/mic permissions

4. Test voice recognition and responses

**Expected:** Same smooth experience as desktop

---

## ✅ Final Checklist

- [ ] All 7 test scenarios pass
- [ ] No console errors (check F12 Developer Tools)
- [ ] Response time < 1.8s consistently
- [ ] All premium features work
- [ ] Voice synthesis in English and Urdu works
- [ ] Camera/mic permissions granted
- [ ] Confetti appears on streak milestones

---

## 📊 Test Results Template

**Environment:**
- Browser: Chrome/Edge version ___
- OS: Windows ___
- Internet: WiFi/Ethernet
- Response time: ___ seconds (average)

**Results:**
- ✅ Basic voice interaction
- ✅/❌ Multilingual correction
- ✅/❌ Avatar animation
- ✅/❌ Band score updates
- ✅/❌ Pronunciation heatmap
- ✅/❌ Share clip
- ✅/❌ Mom report
- ✅/❌ Magic Mirror

**Issues Found:**
1. ___
2. ___

**Overall:** PASS / FAIL / NEEDS FIXES

---

## 🎉 Success Criteria

**READY FOR PRODUCTION if:**
- All manual tests pass ✅
- No breaking errors in console
- Response time < 1.8s
- Mobile works (optional but recommended)
- User says "Wow, this is amazing!" 🚀

**Your speaking coach is BETTER than ₹50,000/month academies!** 🎓
