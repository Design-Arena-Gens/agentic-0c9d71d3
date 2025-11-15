import dynamic from "next/dynamic";

const Game = dynamic(() => import("./game/Game").then((mod) => mod.Game), {
  ssr: false,
  loading: () => <div style={{ color: "#e2e8f0" }}>Summoning the glade...</div>
});

export default function Home() {
  return (
    <main style={{ width: "100%", height: "100%", position: "relative" }}>
      <Game />
    </main>
  );
}
