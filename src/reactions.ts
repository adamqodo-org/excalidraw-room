// Must match ROOM_REACTIONS in excalidraw-app/app_constants.ts
export const ALLOWED_REACTIONS = ["👍", "❤️", "😂", "🎉", "👀"] as const;

export type Reaction = typeof ALLOWED_REACTIONS[number];

// Relayed to the other sockets in the room
export type RoomReaction = {
  socketId: string;
  emoji: Reaction;
};

const MAX_REACTIONS = 5;
const WINDOW_MS = 10_000;

const recentReactions = new Map<string, number[]>();

export const isAllowedReaction = (value: unknown): value is Reaction =>
  typeof value === "string" &&
  (ALLOWED_REACTIONS as readonly string[]).includes(value);

// Sliding window: at most MAX_REACTIONS per socket in any WINDOW_MS
export const allowReaction = (socketId: string, now = Date.now()) => {
  const recent = (recentReactions.get(socketId) ?? []).filter(
    (sentAt) => now - sentAt < WINDOW_MS,
  );
  if (recent.length >= MAX_REACTIONS) {
    recentReactions.set(socketId, recent);
    return false;
  }
  recent.push(now);
  recentReactions.set(socketId, recent);
  return true;
};

export const forgetSocket = (socketId: string) => {
  recentReactions.delete(socketId);
};
