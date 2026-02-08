export type LlmProvider = "local" | "openai" | "off";

export const llmConfig = {
  provider: (import.meta.env.VITE_LLM_PROVIDER as LlmProvider | undefined) ?? "off",
  ollama: {
    baseUrl: import.meta.env.VITE_OLLAMA_BASE_URL ?? "http://localhost:11434",
    model: import.meta.env.VITE_OLLAMA_MODEL ?? "llama3.1:8b"
  },
  openai: {
    apiKey: import.meta.env.VITE_OPENAI_API_KEY ?? "",
    model: import.meta.env.VITE_OPENAI_MODEL ?? "gpt-4o-mini",
    baseUrl: import.meta.env.VITE_OPENAI_BASE_URL ?? "https://api.openai.com/v1"
  }
};
