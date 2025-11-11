"use client";

import { useState } from "react";
import type {
  AgentOutput,
  AnalysisMetadata,
  SourceReference,
} from "../api/chat/route";

export default function ChatAgent() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<AgentOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    setResult(null);
    setError("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      const data = await response.json();

      if (response.ok) {
        setResult(data);
      } else {
        setError(data.error || "An error occurred");
      }
    } catch (err) {
      setError("Failed to connect to the chat service");
    } finally {
      setLoading(false);
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "positive":
        return "text-green-600 dark:text-green-400";
      case "negative":
        return "text-red-600 dark:text-red-400";
      default:
        return "text-zinc-600 dark:text-zinc-400";
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return "text-green-600 dark:text-green-400";
    if (confidence >= 0.5) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case "beginner":
        return "text-green-600 dark:text-green-400";
      case "intermediate":
        return "text-yellow-600 dark:text-yellow-400";
      case "advanced":
        return "text-red-600 dark:text-red-400";
      default:
        return "text-zinc-600 dark:text-zinc-400";
    }
  };

  const getSourceIcon = (type: string) => {
    switch (type) {
      case "documentation":
        return "📚";
      case "article":
        return "📄";
      case "book":
        return "📖";
      case "video":
        return "🎥";
      default:
        return "🔗";
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-lg p-6 border border-zinc-200 dark:border-zinc-800">
        <h2 className="text-2xl font-semibold mb-4 text-zinc-900 dark:text-zinc-50">
          Ask Me Anything
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Type your question here..."
              className="w-full px-4 py-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-50"
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="w-full px-6 py-3 bg-zinc-900 dark:bg-zinc-50 text-white dark:text-zinc-900 rounded-lg font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "Thinking..." : "Ask Question"}
          </button>
        </form>

        {error && (
          <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
            <p className="text-red-900 dark:text-red-200">{error}</p>
          </div>
        )}

        {result && (
          <div className="mt-6 space-y-4">
            {/* Main Answer */}
            <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700">
              <h3 className="text-sm font-semibold mb-2 text-zinc-700 dark:text-zinc-300">
                Answer
              </h3>
              <p className="text-zinc-900 dark:text-zinc-50 whitespace-pre-wrap">
                {result.answer}
              </p>
            </div>

            {/* Metadata Grid - Nested Object Display */}
            <div className="p-4 bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-800 dark:to-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-700">
              <h3 className="text-sm font-semibold mb-3 text-zinc-700 dark:text-zinc-300">
                📊 Analysis Metadata (Nested Object)
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-1">
                    Confidence
                  </p>
                  <p
                    className={`text-lg font-bold ${getConfidenceColor(result.metadata.confidence)}`}
                  >
                    {(result.metadata.confidence * 100).toFixed(0)}%
                  </p>
                </div>

                <div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-1">
                    Sentiment
                  </p>
                  <p
                    className={`text-lg font-bold capitalize ${getSentimentColor(result.metadata.sentiment)}`}
                  >
                    {result.metadata.sentiment}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-1">
                    Complexity
                  </p>
                  <p
                    className={`text-lg font-bold capitalize ${getComplexityColor(result.metadata.complexity)}`}
                  >
                    {result.metadata.complexity}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-1">
                    Read Time
                  </p>
                  <p className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                    {result.metadata.estimatedReadTime} min
                  </p>
                </div>
              </div>
            </div>

            {/* Key Points */}
            {result.keyPoints.length > 0 && (
              <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700">
                <h3 className="text-sm font-semibold mb-2 text-zinc-700 dark:text-zinc-300">
                  Key Points
                </h3>
                <ul className="list-disc list-inside space-y-1">
                  {result.keyPoints.map((point, idx) => (
                    <li key={idx} className="text-zinc-900 dark:text-zinc-50">
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Related Topics */}
            {result.relatedTopics.length > 0 && (
              <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700">
                <h3 className="text-sm font-semibold mb-2 text-zinc-700 dark:text-zinc-300">
                  Related Topics
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.relatedTopics.map((topic, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-zinc-200 dark:bg-zinc-700 rounded-full text-sm text-zinc-900 dark:text-zinc-50"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Sources - Array of Nested Objects */}
            {result.sources.length > 0 && (
              <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700">
                <h3 className="text-sm font-semibold mb-3 text-zinc-700 dark:text-zinc-300">
                  📚 Suggested Sources (Array of Objects)
                </h3>
                <div className="space-y-2">
                  {result.sources.map((source, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-white dark:bg-zinc-900 rounded border border-zinc-200 dark:border-zinc-700"
                    >
                      <div className="flex items-start gap-2">
                        <span className="text-xl">
                          {getSourceIcon(source.type)}
                        </span>
                        <div className="flex-1">
                          <p className="font-medium text-zinc-900 dark:text-zinc-50">
                            {source.title}
                          </p>
                          <p className="text-xs text-zinc-600 dark:text-zinc-400 capitalize">
                            {source.type}
                          </p>
                          {source.url && (
                            <a
                              href={source.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                            >
                              {source.url}
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Follow-up Questions */}
            {result.followUpQuestions.length > 0 && (
              <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700">
                <h3 className="text-sm font-semibold mb-2 text-zinc-700 dark:text-zinc-300">
                  Follow-up Questions
                </h3>
                <div className="space-y-2">
                  {result.followUpQuestions.map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => setQuestion(q)}
                      className="block w-full text-left px-3 py-2 bg-white dark:bg-zinc-900 rounded border border-zinc-300 dark:border-zinc-600 text-sm text-zinc-900 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
