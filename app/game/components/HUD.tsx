"use client";

import { useGameStore } from "../store";

function Bar({
  label,
  value,
  max,
  color
}: {
  label: string;
  value: number;
  max: number;
  color: string;
}) {
  const ratio = Math.max(0, Math.min(1, value / max));
  return (
    <div>
      <h2>{label}</h2>
      <div className="hud-bar">
        <div
          className="hud-bar-fill"
          style={{
            transform: `scaleX(${ratio})`,
            background: color
          }}
        />
      </div>
      <span style={{ fontSize: "0.75rem", color: "rgba(226, 232, 240, 0.6)" }}>
        {Math.round(value)}/{Math.round(max)}
      </span>
    </div>
  );
}

export function HUD() {
  const {
    health,
    maxHealth,
    stamina,
    maxStamina,
    mana,
    maxMana,
    xp,
    level,
    nextLevelXp,
    quests,
    logs,
    xpFloaters,
    crystals
  } = useGameStore((state) => ({
    health: state.health,
    maxHealth: state.maxHealth,
    stamina: state.stamina,
    maxStamina: state.maxStamina,
    mana: state.mana,
    maxMana: state.maxMana,
    xp: state.xp,
    level: state.level,
    nextLevelXp: state.nextLevelXp,
    quests: state.quests,
    logs: state.logs,
    xpFloaters: state.xpFloaters,
    crystals: state.crystals
  }));

  const xpRatio = Math.max(0, Math.min(1, xp / nextLevelXp));

  return (
    <>
      <div className="hud">
        <div className="hud-top">
          <div className="hud-card" style={{ flex: 2 }}>
            <h2>Vital Status</h2>
            <Bar label="Vitality" value={health} max={maxHealth} color="linear-gradient(90deg,#f87171,#ef4444)" />
            <Bar label="Stamina" value={stamina} max={maxStamina} color="linear-gradient(90deg,#fb923c,#f59e0b)" />
            <Bar label="Mana" value={mana} max={maxMana} color="linear-gradient(90deg,#38bdf8,#2563eb)" />
          </div>
          <div className="hud-card" style={{ flex: 1 }}>
            <h2>Progress</h2>
            <div className="hud-bar" style={{ marginBottom: "0.6rem" }}>
              <div
                className="hud-bar-fill"
                style={{
                  transform: `scaleX(${xpRatio})`,
                  background: "linear-gradient(90deg,#facc15,#fde047)"
                }}
              />
            </div>
            <div style={{ fontSize: "0.8rem" }}>
              Level {level} · {Math.floor(xp)} / {nextLevelXp} XP
            </div>
            <div style={{ fontSize: "0.75rem", opacity: 0.7, marginTop: "0.4rem" }}>
              Crystals secured: {crystals}
            </div>
            <div className="hud-controls">
              <span>WASD · Move</span>
              <span>Shift · Sprint</span>
              <span>Space · Dash</span>
              <span>F · Astral Pulse</span>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: "1rem", alignItems: "flex-end" }}>
          <div className="hud-card" style={{ flex: 1 }}>
            <h2>Quest Log</h2>
            <div className="quest-log">
              {quests.map((quest) => (
                <div
                  key={quest.id}
                  style={{
                    marginBottom: "0.6rem",
                    opacity: quest.completed ? 0.6 : 1
                  }}
                >
                  <div style={{ fontWeight: 600 }}>{quest.title}</div>
                  <div style={{ fontSize: "0.75rem", opacity: 0.7 }}>{quest.description}</div>
                  <div style={{ fontSize: "0.7rem", marginTop: "0.2rem" }}>
                    {quest.progress}/{quest.goal}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="hud-card" style={{ flex: 1 }}>
            <h2>Field Notes</h2>
            <div style={{ fontSize: "0.8rem", display: "grid", gap: "0.25rem" }}>
              {logs.map((log, index) => (
                <div key={`${log}-${index}`} style={{ opacity: 0.85 }}>
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="xp-floaters">
        {xpFloaters.map((floater) => (
          <span
            key={floater.id}
            style={{
              left: `${floater.x}%`,
              top: `${floater.y}%`
            }}
          >
            {floater.text}
          </span>
        ))}
      </div>
    </>
  );
}
