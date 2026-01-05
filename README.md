Autonomous Web Interaction Agent
Overview

This project is a semi-autonomous web interaction agent designed to explore real websites, observe their behavior, and generate meaningful insights without relying on rigid, scripted automation.

Instead of following predefined test scripts, the agent observes the browser state at runtime, analyzes page structure and UI elements, and decides what to do next based on reasoning logic. The goal of this project is not to build a full testing product, but to demonstrate decision-making, system design, and intelligent workflow handling under uncertainty.

This project was built as part of a hackathon-style challenge, with emphasis on clarity of thought, adaptability, and reasoning, rather than feature completeness.

Problem Motivation

Modern websites:

Change frequently

Have dynamic content

Break in subtle, non-deterministic ways

Traditional scripted UI tests often fail because they assume static DOM structures and predictable flows.
This project explores an alternative approach:

An agent that observes first, then decides what to do next.

What This Agent Does

At a high level, the agent performs the following loop:

Opens a real website using a real browser

Analyzes the current page (DOM, links, forms, buttons, headings)

Stores page state and execution history

Decides the next action (click, scroll, analyze, wait, etc.)

Executes the action safely

Learns from the outcome

Repeats until the goal is achieved or a step limit is reached

Key Design Goals

Non-scripted interaction
The agent does not rely on hard-coded selectors or fixed flows.

Runtime decision making
Decisions are made based on the current page state, not assumptions.

Fault tolerance
Browser crashes, navigation changes, and API failures do not crash the agent.

Explainability
Every action includes reasoning metadata explaining why it was chosen.

Architecture Overview
index.ts
   ↓
AgentOrchestrator
   ├── BrowserManager (Puppeteer control)
   ├── PageAnalyzer (DOM + state extraction)
   ├── DecisionAgent (decision making / fallback logic)
   ├── ActionExecutor (safe action execution)
   ├── Memory Systems
   │     ├── ConversationMemory
   │     ├── StateMemory
   │     └── LearningMemory
   └── InsightAgent (post-execution analysis)

Core Components Explained
1. BrowserManager

Launches Puppeteer (headed or headless)

Handles navigation

Takes safe screenshots that never crash the agent

Gracefully handles closed or unstable pages

2. PageAnalyzer

Extracts:

Interactive elements (buttons, inputs, links)

Forms and form fields

Page headings and structure

Basic performance metrics

Converts the browser state into a structured PageState object

3. DecisionAgent

Designed as an LLM-powered decision layer

Due to free-tier API restrictions, the agent currently uses:

Heuristic-based fallback decisions

The architecture cleanly supports plugging in:

OpenAI

Claude

Groq

Gemini (paid)

This separation demonstrates forward-compatible AI design.

4. ActionExecutor

Executes actions safely:

Click

Scroll

Type

Wait

Analyze

Retries when possible

Prevents crashes during DOM changes or navigation

5. Memory Systems

ConversationMemory: full execution history

StateMemory: snapshot of each page state

LearningMemory: records successful and failed actions

Example Use Case

Running the agent on Amazon:

npm run dev -- --headed


The agent:

Opens Amazon

Analyzes navigation menus

Observes search inputs and links

Logs usability observations

Stores screenshots and execution logs

Why LLM Calls Are Disabled by Default

Free LLM APIs (such as Gemini Free) do not allow backend server calls for text generation.

Instead of failing silently or breaking the agent, this project:

Detects LLM failures

Logs the issue clearly

Falls back to safe heuristic reasoning

This decision was intentional and demonstrates robust system design.

Limitations

No real login flows (intentionally avoided)

LLM decision making disabled on free tier

No visual reasoning (vision models)

What I Would Build Next

If given more time:

Plug in Groq or OpenAI for live decisions

Add visual element detection

Add cross-page goal tracking

Improve form interaction intelligence

Export structured UX reports

How to Run
Install dependencies
npm install

Run in headed mode
npm run dev -- --headed

Run headless
npm run dev

Final Notes

This project focuses on how an intelligent agent should think, not just how it should click.

Video Expalination -> https://drive.google.com/file/d/12L_sEvoFjs9oTBwY7hlxW7q7T09jfqWu/view

A partially autonomous system with strong reasoning and graceful failure handling is often more valuable than a brittle, over-scripted solution.
