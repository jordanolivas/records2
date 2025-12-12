# EIGENSTATE Pizza - Recipe Logging System

A Next.js application for logging and tracking pizza cooking sessions with AI-powered assistance.

## Features

- **Recipe Checklist**: Complete 29-step checklist for the EIGENSTATE 32-hour pH-stabilized pizza production system
- **Cook Logging**: Track each cooking session with step completion, measurements, and notes
- **AI Chat**: Get real-time help and advice from an AI assistant that understands pizza science
- **AI Summaries**: Generate summaries of your cooking sessions highlighting observations and recommendations
- **Session History**: Review past cooking sessions and their notes
- **Ingredient Calculator**: Automatically calculate ingredient quantities based on pizza count

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up your environment variables:
   ```bash
   cp .env.example .env.local
   ```
   Then add your OpenAI API key to `.env.local`

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Security

- API keys are stored server-side only (in `.env.local`)
- AI chat requests are proxied through secure API routes
- No sensitive data is exposed to the client

## Tech Stack

- Next.js 16 with App Router
- TypeScript
- Tailwind CSS
- OpenAI API (GPT-4o-mini)
- localStorage for client-side data persistence
