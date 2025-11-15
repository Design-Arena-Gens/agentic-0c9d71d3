import { create } from "zustand";
import { nanoid } from "nanoid";

type Quest = {
  id: string;
  title: string;
  description: string;
  goal: number;
  progress: number;
  completed: boolean;
};

type Floater = {
  id: string;
  text: string;
  x: number;
  y: number;
};

type GameState = {
  health: number;
  maxHealth: number;
  stamina: number;
  maxStamina: number;
  mana: number;
  maxMana: number;
  xp: number;
  level: number;
  nextLevelXp: number;
  crystals: number;
  quests: Quest[];
  logs: string[];
  playerPosition: [number, number, number];
  xpFloaters: Floater[];
  pulseEvent: { id: string; origin: [number, number, number] } | null;
  setPlayerPosition: (position: [number, number, number]) => void;
  addXP: (amount: number) => void;
  damage: (amount: number) => void;
  drainStamina: (amount: number) => void;
  restoreStamina: (amount: number) => void;
  spendMana: (amount: number) => boolean;
  restoreMana: (amount: number) => void;
  collectCrystal: () => void;
  addLog: (message: string) => void;
  pushFloater: (text: string) => void;
  removeFloater: (id: string) => void;
  resetRun: () => void;
  emitPulse: (origin: [number, number, number]) => void;
  defeatSentinel: () => void;
};

const MAX_LOGS = 8;

const baseQuests: Quest[] = [
  {
    id: "crystal-harvest",
    title: "Crystal Harvest",
    description: "Gather five radiant crystals scattered across the glade.",
    goal: 5,
    progress: 0,
    completed: false
  },
  {
    id: "sentinel-rout",
    title: "Sentinel Rout",
    description: "Drive off the corrupted sentinel roaming the ruins.",
    goal: 1,
    progress: 0,
    completed: false
  }
];

export const useGameStore = create<GameState>((set, get) => ({
  health: 100,
  maxHealth: 100,
  stamina: 80,
  maxStamina: 80,
  mana: 40,
  maxMana: 40,
  xp: 0,
  level: 1,
  nextLevelXp: 120,
  crystals: 0,
  quests: baseQuests,
  logs: ["You awaken amidst the ruins of Aetherfall."],
  playerPosition: [0, 1, 0],
  xpFloaters: [],
  pulseEvent: null,
  setPlayerPosition: (position) => set({ playerPosition: position }),
  addXP: (amount) => {
    const { xpFloaters, level, nextLevelXp } = get();
    let newXP = get().xp + amount;
    let newLevel = level;
    let requiredXp = nextLevelXp;
    const leveledUpMessages: string[] = [];

    while (newXP >= requiredXp) {
      newXP -= requiredXp;
      newLevel += 1;
      requiredXp = Math.round(requiredXp * 1.45);
      leveledUpMessages.push(`You reached level ${newLevel}!`);
    }

    set((state) => ({
      xp: newXP,
      level: newLevel,
      nextLevelXp: requiredXp,
      logs: [
        ...[`${amount} XP gained.`],
        ...leveledUpMessages,
        ...state.logs
      ].slice(0, MAX_LOGS)
    }));

    if (leveledUpMessages.length > 0) {
      leveledUpMessages.forEach((message) => get().pushFloater(message));
    } else {
      get().pushFloater(`+${amount} XP`);
    }
  },
  damage: (amount) =>
    set((state) => {
      const updated = Math.max(0, state.health - amount);
      const newLogs = [`-${amount} HP`, ...state.logs].slice(0, MAX_LOGS);
      if (updated <= 0) {
        newLogs.unshift("You fall, but the glade revives you.");
      }
      return {
        health: updated <= 0 ? state.maxHealth : updated,
        logs: newLogs
      };
    }),
  drainStamina: (amount) =>
    set((state) => ({
      stamina: Math.max(0, state.stamina - amount)
    })),
  restoreStamina: (amount) =>
    set((state) => ({
      stamina: Math.min(state.maxStamina, state.stamina + amount)
    })),
  spendMana: (amount) => {
    const { mana } = get();
    if (mana < amount) return false;
    set({ mana: mana - amount });
    return true;
  },
  restoreMana: (amount) =>
    set((state) => ({
      mana: Math.min(state.maxMana, state.mana + amount)
    })),
  collectCrystal: () =>
    set((state) => {
      const crystals = state.crystals + 1;
      const quests = state.quests.map((quest) => {
        if (quest.id !== "crystal-harvest" || quest.completed) return quest;
        const progress = Math.min(quest.goal, quest.progress + 1);
        return {
          ...quest,
          progress,
          completed: progress >= quest.goal
        };
      });

      return {
        crystals,
        quests,
        logs: [
          "Radiant crystal collected.",
          ...state.logs
        ].slice(0, MAX_LOGS)
      };
    }),
  addLog: (message) =>
    set((state) => ({
      logs: [message, ...state.logs].slice(0, MAX_LOGS)
    })),
  pushFloater: (text) => {
    const id = nanoid();
    const x = 30 + Math.random() * 40;
    const y = 30 + Math.random() * 30;
    set((state) => ({
      xpFloaters: [...state.xpFloaters, { id, text, x, y }]
    }));
    setTimeout(() => get().removeFloater(id), 1100);
  },
  removeFloater: (id) =>
    set((state) => ({
      xpFloaters: state.xpFloaters.filter((floater) => floater.id !== id)
    })),
  emitPulse: (origin) => {
    const id = nanoid();
    set({ pulseEvent: { id, origin } });
    setTimeout(() => {
      const { pulseEvent } = get();
      if (pulseEvent?.id === id) {
        set({ pulseEvent: null });
      }
    }, 200);
  },
  defeatSentinel: () =>
    set((state) => {
      const quests = state.quests.map((quest) => {
        if (quest.id !== "sentinel-rout" || quest.completed) return quest;
        return { ...quest, progress: quest.goal, completed: true };
      });
      return {
        quests,
        logs: ["The sentinel collapses into stardust.", ...state.logs].slice(0, MAX_LOGS)
      };
    }),
  resetRun: () =>
    set({
      playerPosition: [0, 1, 0],
      health: 100,
      stamina: 80,
      mana: 40,
      xp: 0,
      level: 1,
      nextLevelXp: 120,
      crystals: 0,
      quests: baseQuests.map((q) => ({ ...q, progress: 0, completed: false })),
      logs: ["You awaken amidst the ruins of Aetherfall."],
      xpFloaters: []
    })
}));
