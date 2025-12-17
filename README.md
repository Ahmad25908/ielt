# IELTS Writing & Speaking Checker SaaS

A production-ready SaaS for IELTS preparation targeting Pakistani students. Features AI-powered grading for writing and speaking, bilingual support (Urdu/English), and subscription management via Stripe.

## Features

- **AI Grading**: Instant band scores and feedback for Writing (Task 1 & 2) and Speaking using Google Gemini.
- **Bilingual**: Full Urdu/English toggle support.
- **Dashboard**: Progress tracking with charts and recent activity.
- **Speaking Recorder**: Browser-based audio recording and analysis.
- **PDF Export**: Download detailed score reports.
- **Payments**: Stripe subscription integration (Basic/Pro plans).
- **Admin Panel**: Basic revenue and user stats.

## Tech Stack

- **Framework**: Next.js 15.1 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Shadcn/UI
- **Auth & DB**: Supabase
- **Payments**: Stripe
- **AI**: Google Gemini API

## Getting Started

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/yourusername/ielts-checker.git
    cd ielts-checker
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Environment Setup**:
    Copy `.env.example` to `.env.local` and fill in your keys:
    ```bash
    cp .env.example .env.local
    ```
    Required keys:
    - `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY`
    - `STRIPE_SECRET_KEY` & `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
    - `GEMINI_API_KEY`

4.  **Run the development server**:
    ```bash
    npm run dev
    ```

5.  **Open http://localhost:3000**

## Deployment

### Vercel

1.  Push to GitHub.
2.  Import project in Vercel.
3.  Add Environment Variables in Vercel Settings.
4.  Deploy!

## Testing

Run unit tests with Jest:
```bash
npm test
```
