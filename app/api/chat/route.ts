import { ai, ax, AxAIOpenAIModel } from "@ax-llm/ax";
import { NextRequest } from "next/server";

export const runtime = "edge";

// Nested object interfaces
export interface SourceReference {
  title: string;
  type: "documentation" | "article" | "book" | "video";
  url?: string;
}

export interface AnalysisMetadata {
  confidence: number;
  sentiment: "positive" | "neutral" | "negative";
  complexity: "beginner" | "intermediate" | "advanced";
  estimatedReadTime: number;
}

export interface AgentOutput {
  answer: string;
  metadata: AnalysisMetadata;
  relatedTopics: string[];
  keyPoints: string[];
  sources: SourceReference[];
  followUpQuestions: string[];
}

const llm = ai({
  name: "openai",
  apiKey: process.env.OPENAI_APIKEY!,
  config: { model: AxAIOpenAIModel.GPT4OMini },
});

// Complex structured output with NESTED OBJECTS using Ax DSPy signature
const qaAgent = ax(`
  question:string "User's question" ->
  answer:string "Comprehensive answer to the question",
  metadata:json "Analysis metadata object with: confidence (0-1), sentiment (positive/neutral/negative), complexity (beginner/intermediate/advanced), estimatedReadTime (minutes as number)",
  relatedTopics:string[] "Related topics or concepts (2-4 items)",
  keyPoints:string[] "Key takeaways from the answer (2-3 items)",
  sources:json[] "Array of source objects, each with: title (string), type (documentation/article/book/video), url (optional string)",
  followUpQuestions:string[] "Relevant follow-up questions (2-3 items)"
`);

export async function POST(req: NextRequest) {
  try {
    const { question } = await req.json();

    if (!question || typeof question !== "string") {
      return new Response(
        JSON.stringify({ error: "Question is required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const result = await qaAgent.forward(llm, { question });

    // Ax returns nested objects as parsed JSON
    const output: AgentOutput = {
      answer: result.answer,
      metadata: result.metadata as AnalysisMetadata,
      relatedTopics: result.relatedTopics,
      keyPoints: result.keyPoints,
      sources: result.sources as SourceReference[],
      followUpQuestions: result.followUpQuestions,
    };

    return new Response(JSON.stringify(output), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Chat error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to process question" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
