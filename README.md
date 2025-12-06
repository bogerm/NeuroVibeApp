# NeuroVibe

A React-based cognitive enhancement prototype powered by Google's Gemini 3 Pro model.

## Features

- **Cognitive Profiling**: Analyzes your learning style and interests.
- **Memory Palaces**: Generates vivid spatial memory journeys tailored to your profile.
- **Reading Drills**: Creates comprehension quizzes from any text to improve retention.

## Installation

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```

## Configuration

This project requires a Google Gemini API Key.

1. Create a `.env` file in the root directory.
2. Add your API key:
   ```
   VITE_GEMINI_API_KEY=your_api_key_here
   ```
   *Note: In the provided prototype code, `process.env.API_KEY` is used to strictly adhere to the AI generation platform constraints. For local Vite development, ensure you update `services/geminiService.ts` to use `import.meta.env.VITE_GEMINI_API_KEY`.*

## Running Development Server

```bash
npm run dev
```

## Structure

- `/components`: Reusable UI components.
- `/pages`: Route-specific components.
- `/hooks`: Custom React hooks (including `useGemini`).
- `/services`: API interaction logic.
- `/store.tsx`: Global state management.
