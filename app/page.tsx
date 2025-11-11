import ChatAgent from "./components/ChatAgent";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black p-8">
      <main className="flex w-full max-w-4xl flex-col items-center gap-12 py-16">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            AI Chat Agent
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl">
            Powered by <span className="font-semibold">Ax</span> - a TypeScript framework for building reliable AI applications
          </p>
        </div>

        <ChatAgent />

        <div className="text-center text-sm text-zinc-500 dark:text-zinc-500">
          <p>Built with Ax library • Using DSPy signatures for type-safe AI</p>
        </div>
      </main>
    </div>
  );
}
