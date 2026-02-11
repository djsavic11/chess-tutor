import type { GameState, StoredGame } from "./types";

export async function createGame(state: GameState): Promise<StoredGame> {
  const response = await fetch("/api/games", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ state })
  });

  if (!response.ok) {
    throw new Error("Failed to create game");
  }

  return (await response.json()) as StoredGame;
}

export async function saveGame(id: string, state: GameState): Promise<StoredGame> {
  const response = await fetch(`/api/games/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ state })
  });

  if (!response.ok) {
    throw new Error("Failed to save game");
  }

  return (await response.json()) as StoredGame;
}

export async function loadGame(id: string): Promise<StoredGame> {
  const response = await fetch(`/api/games/${id}`);
  if (!response.ok) {
    throw new Error("Failed to load game");
  }

  return (await response.json()) as StoredGame;
}
