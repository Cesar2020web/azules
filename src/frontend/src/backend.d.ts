import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface PlayerProgress {
    sessionStartTime: bigint;
    lastCompleted?: string;
    activities: Activities;
    lastActivityTime: bigint;
    totalStars: bigint;
    consecutiveDays: bigint;
    hintsUsed: bigint;
    currentStreak: bigint;
}
export interface Activities {
    letters: boolean;
    colors: boolean;
    words: boolean;
}
export interface backendInterface {
    getAllProgress(): Promise<Array<PlayerProgress>>;
    getProgress(sessionId: string): Promise<PlayerProgress>;
    getTopPlayers(limit: bigint): Promise<Array<PlayerProgress>>;
    saveProgress(sessionId: string, totalStars: bigint, lastCompleted: string | null, colors: boolean, letters: boolean, words: boolean): Promise<void>;
}
