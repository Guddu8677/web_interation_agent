// import { GoogleGenerativeAI } from "@google/generative-ai";
// import { PageState, AgentAction, ActionType, AgentStrategy } from "../types/Agent.types";
// import { Logger } from "../utils/Logger";
// import { DECISION_PROMPT } from "../config/prompts";

// /**
//  * DecisionAgent - LLM-powered decision maker (Gemini FREE)
//  */
// export class DecisionAgent {
//   private model;
//   private logger: Logger;

//   constructor(apiKey: string) {
//     const genAI = new GoogleGenerativeAI(apiKey);
//     this.model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
//     this.logger = new Logger("DecisionAgent");
//   }

//   /**
//    * Decide next action based on current state and goal
//    */
//   async decideNextAction(
//     state: PageState,
//     goal: string,
//     strategy: AgentStrategy,
//     pastActions: AgentAction[]
//   ): Promise<AgentAction> {
//     this.logger.info("Analyzing page state and deciding next action...");

//     try {
//       const context = this.buildContext(state, goal, strategy, pastActions);

//       const result = await this.model.generateContent({
//         contents: [
//           {
//             role: "user",
//             parts: [
//               {
//                 text: DECISION_PROMPT(context),
//               },
//             ],
//           },
//         ],
//       });

//       const text = result.response.text();
//       const decision = this.parseDecision(text);

//       this.logger.info(
//         `Decision made: ${decision.type} - ${decision.reasoning.whyChosen}`
//       );

//       return decision;
//     } catch (error) {
//       this.logger.error("Failed to decide action", error);

//       return {
//         type: "analyze",
//         reasoning: {
//           goal,
//           observation: "Gemini failed, fallback analyze",
//           alternativesConsidered: [],
//           whyChosen: "Safe fallback",
//           confidence: 0.3,
//           expectedOutcome: "Gather more information",
//         },
//       };
//     }
//   }

//   /**
//    * Build context for AI decision making (UNCHANGED)
//    */
//   private buildContext(
//     state: PageState,
//     goal: string,
//     strategy: AgentStrategy,
//     pastActions: AgentAction[]
//   ): string {
//     const interactiveElements = state.dom.interactiveElements
//       .filter(el => el.visible)
//       .slice(0, 20)
//       .map(
//         (el, idx) =>
//           `${idx + 1}. [${el.type}] "${el.text}" (selector: ${el.selector})`
//       )
//       .join("\n");

//     const pastActionsStr = pastActions
//       .slice(-5)
//       .map((a, i) => `${i + 1}. ${a.type} - ${a.reasoning?.whyChosen}`)
//       .join("\n");

//     return `
// Goal:
// ${goal}

// Strategy:
// ${strategy.steps.map((s, i) => `${i + 1}. ${s.description}`).join("\n")}

// Current Page:
// URL: ${state.url}
// Title: ${state.title}

// Interactive Elements:
// ${interactiveElements || "None"}

// Past Actions:
// ${pastActionsStr || "None"}

// Respond ONLY in valid JSON:
// {
//   "type": "click | type | scroll | wait | analyze | complete",
//   "target": "string",
//   "value": "string (optional)",
//   "reasoning": {
//     "whyChosen": "string",
//     "confidence": number
//   }
// }
//     `.trim();
//   }

//   /**
//    * Parse Gemini response
//    */
//   private parseDecision(text: string): AgentAction {
//     try {
//       const match = text.match(/\{[\s\S]*\}/);
//       if (!match) throw new Error("No JSON found");

//       const parsed = JSON.parse(match[0]);
//       return this.validateAction(parsed);
//     } catch {
//       return {
//         type: "analyze",
//         reasoning: {
//           goal: "Recover",
//           observation: text.slice(0, 200),
//           alternativesConsidered: [],
//           whyChosen: "Parsing failed",
//           confidence: 0.4,
//           expectedOutcome: "Stabilize",
//         },
//       };
//     }
//   }

//   /**
//    * Validate action structure
//    */
//   private validateAction(action: any): AgentAction {
//     const validTypes: ActionType[] = [
//       "navigate",
//       "click",
//       "type",
//       "select",
//       "scroll",
//       "wait",
//       "screenshot",
//       "analyze",
//       "complete",
//     ];

//     if (!validTypes.includes(action.type)) {
//       throw new Error("Invalid action type");
//     }

//     return {
//       type: action.type,
//       target: action.target || "",
//       value: action.value || "",
//       reasoning: {
//         goal: "LLM decision",
//         observation: "Parsed from Gemini",
//         alternativesConsidered: [],
//         whyChosen: action.reasoning?.whyChosen || "Gemini decision",
//         confidence: action.reasoning?.confidence ?? 0.6,
//         expectedOutcome: "Progress goal",
//       },
//     };
//   }
// }






import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  PageState,
  AgentAction,
  ActionType,
  AgentStrategy,
} from "../types/Agent.types";
import { Logger } from "../utils/Logger";
import { DECISION_PROMPT } from "../config/prompts";

/**
 * DecisionAgent
 * --------------
 * LLM-powered decision maker using Gemini FREE (Google Generative AI)
 */
export class DecisionAgent {
  private model: any;
  private logger: Logger;

  constructor(apiKey: string) {
    const genAI = new GoogleGenerativeAI(apiKey);

    // ✅ IMPORTANT: full model path is REQUIRED
    this.model = genAI.getGenerativeModel({
      model: "gemini-pro",
    });

    this.logger = new Logger("DecisionAgent");
  }

  /**
   * Decide the next action based on page state and goal
   */
  async decideNextAction(
    state: PageState,
    goal: string,
    strategy: AgentStrategy,
    pastActions: AgentAction[]
  ): Promise<AgentAction> {
    this.logger.info("Analyzing page state and deciding next action...");

    try {
      const context = this.buildContext(
        state,
        goal,
        strategy,
        pastActions
      );

      const result = await this.model.generateContent({
        contents: [
          {
            role: "user",
            parts: [{ text: DECISION_PROMPT(context) }],
          },
        ],
      });

      const responseText = result.response.text();
      const decision = this.parseDecision(responseText);

      this.logger.info(
        `Decision made: ${decision.type} — ${decision.reasoning.whyChosen}`
      );

      return decision;
    } catch (error) {
      this.logger.error("Failed to decide action", error);

      // ✅ SAFE FALLBACK (prevents crash loops)
      return {
        type: "analyze",
        reasoning: {
          goal,
          observation: "Gemini decision failed",
          alternativesConsidered: [],
          whyChosen: "Fallback to stabilize agent",
          confidence: 0.3,
          expectedOutcome: "Recover and continue",
        },
      };
    }
  }

  /**
   * Build context string for Gemini
   */
  private buildContext(
    state: PageState,
    goal: string,
    strategy: AgentStrategy,
    pastActions: AgentAction[]
  ): string {
    const interactiveElements = state.dom.interactiveElements
      .filter(el => el.visible)
      .slice(0, 20)
      .map(
        (el, i) =>
          `${i + 1}. [${el.type}] "${el.text}" (selector: ${el.selector})`
      )
      .join("\n");

    const pastActionsStr = pastActions
      .slice(-5)
      .map(
        (a, i) =>
          `${i + 1}. ${a.type} — ${a.reasoning?.whyChosen}`
      )
      .join("\n");

    return `
Goal:
${goal}

Strategy:
${strategy.steps.map((s, i) => `${i + 1}. ${s.description}`).join("\n")}

Current Page:
URL: ${state.url}
Title: ${state.title}

Interactive Elements:
${interactiveElements || "None detected"}

Past Actions:
${pastActionsStr || "None yet"}

Respond ONLY with valid JSON in this format:
{
  "type": "click | type | scroll | wait | analyze | complete",
  "target": "string",
  "value": "string (optional)",
  "reasoning": {
    "whyChosen": "string",
    "confidence": number
  }
}
    `.trim();
  }

  /**
   * Parse Gemini response into AgentAction
   */
  private parseDecision(text: string): AgentAction {
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("No JSON found in Gemini response");
      }

      const parsed = JSON.parse(jsonMatch[0]);
      return this.validateAction(parsed);
    } catch (error) {
      this.logger.warn("Failed to parse Gemini output, using analyze fallback");

      return {
        type: "analyze",
        reasoning: {
          goal: "Recover",
          observation: text.slice(0, 200),
          alternativesConsidered: [],
          whyChosen: "Parsing failed",
          confidence: 0.4,
          expectedOutcome: "Stabilize execution",
        },
      };
    }
  }

  /**
   * Validate parsed action
   */
  private validateAction(action: any): AgentAction {
    const validTypes: ActionType[] = [
      "navigate",
      "click",
      "type",
      "select",
      "scroll",
      "wait",
      "screenshot",
      "analyze",
      "complete",
    ];

    if (!validTypes.includes(action.type)) {
      throw new Error(`Invalid action type: ${action.type}`);
    }

    return {
      type: action.type,
      target: action.target || "",
      value: action.value || "",
      reasoning: {
        goal: "LLM decision",
        observation: "Gemini response parsed",
        alternativesConsidered: [],
        whyChosen: action.reasoning?.whyChosen || "Gemini decision",
        confidence: action.reasoning?.confidence ?? 0.6,
        expectedOutcome: "Progress toward goal",
      },
    };
  }
}
