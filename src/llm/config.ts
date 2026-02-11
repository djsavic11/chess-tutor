export type LlmProvider = "local" | "openai" | "off";

export const llmConfig = {
  provider: (import.meta.env.VITE_LLM_PROVIDER as LlmProvider | undefined) ?? "off",
  ollama: {
    baseUrl: import.meta.env.VITE_OLLAMA_BASE_URL ?? "/ollama",
    model: import.meta.env.VITE_OLLAMA_MODEL ?? "llama3.1:8b"
  },
  openai: {
    model: import.meta.env.VITE_OPENAI_MODEL ?? "gpt-4o-mini"
  }
};
