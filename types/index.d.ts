export type Mood = 'wave' | 'idle' | 'thinking' | 'working' | 'happy' | 'oops' | 'sleep' | 'love'
export type Pet = { mood: Mood; tool: string; since: number; pets: number; tools: number }

declare module 'claude-code' {
  interface PluginState {
    'clay-pet': { pet: Shaped<Pet>; frame: number }
  }
}
