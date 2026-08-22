# LearnOS

**"Don't adapt the learner to the lesson. Adapt the lesson to the learner."**

LearnOS is a human-centered adaptive learning platform that discovers how an individual understands information, builds a dynamic Learning Profile, and continuously changes the teaching method based on demonstrated understanding.

Built for the UK AI Agents Lab Hackathon (Best Hybrid AI & Human-Centric Utility).

## The Problem
Traditional education gives everyone the exact same lesson, even though people understand things differently. 

## The Solution
LearnOS creates a dynamic model of how a learner is responding and continuously adapts the teaching strategy. It uses a hybrid intelligence architecture: local lightweight models for state analysis, and cloud heavy models for content transformation.

## Features
- **Adaptive Learning Loop**: Learn → Measure → Adapt → Practice → Teach Back
- **Teach Me Another Way**: Instantly swap teaching strategies (Visual, Analogy, Step-by-Step, etc.) when confused.
- **Teach-Back Mode**: Prove mastery by explaining the concept back to the AI.
- **Hybrid AI Architecture**: Gemini 3.7 Flash for heavy cloud reasoning, Gemma 4 for private local intelligence.
- **Dynamic Learning Profile**: Continuous tracking of effective learning strategies, not fixed personality tests.
- **Developer Observability Panel**: Live view of model interactions and latency.

## Architecture
- **Gemma 4 (Local/Abstracted)**: Evaluates learner confusion, tracks state privately, decides if a fast adaptation is needed.
- **Gemini 3.7 Flash (Cloud)**: Parses material into Knowledge Graphs, generates markdown lessons tailored to the specific learning strategy, and evaluates free-text "Teach Backs".
- **Adaptive Engine**: The control plane that orchestrates between Gemma and Gemini.

## Tech Stack
- Frontend: Next.js 15 (App Router), React, Tailwind CSS v4, Motion
- AI: Google GenAI SDK (Gemini), Gemma Local Abstraction
- State: Zustand (Local Persistence)

## Privacy Policy (Local-First Architecture)
LearnOS is designed with a strict privacy boundary:
1. **User Data Remains On-Device**: The Learner Profile, response patterns, confidence scores, and historical progress are stored securely in local storage on the user's device. 
2. **Local Inference via Gemma 4**: Routine state updates, confusion detection, and lightweight strategy adaptations are performed locally using the Gemma 4 abstraction, meaning learner behavioral data does not need to be sent to the cloud.
3. **Cloud AI (Gemini) Usage**: Gemini is used *only* for stateless content generation and evaluation. When content is sent to Gemini (e.g., for evaluating a "Teach Back" response), it is stripped of PII. The cloud model does not store or train on the individual's learning profile.

## Setup
1. Clone the repository
2. Run \`npm install\`
3. Copy \`.env.example\` to \`.env\` and add your \`GEMINI_API_KEY\`
4. Run \`npm run dev\`

## Demo Mode
Click "START HACKATHON DEMO" on the home page to launch a pre-configured learning session on Blockchain Consensus. Try getting confused, clicking "Teach me another way", and passing the Teach-Back evaluation!

## License
MIT License
