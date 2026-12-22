import { useState } from "react";
import { useApp } from "../context/AppContext";
import { api } from "../lib/api";
import { useApi } from "../lib/format";
import { Loading, ErrorState, PageHeader, Avatar } from "../components/ui";
import RankTable from "../components/RankTable";

function Podium({ top, statKey, accent }) {
  // Order for visual podium: 2nd, 1st, 3rd
  const order = [top[1], top[0], top[2]].filter(Boolean);
  const heights = { 1: "h-28", 2: "h-20", 3: "h-16" };
  const medals = { 1: "🥇", 2: "🥈", 3: "🥉" };
  return (
    <div className="card mb-6 flex items-end justify-center gap-3 p-6 sm:gap-6">
      {order.map((p) => (
        <div key={p.player} className="flex w-24 flex-col items-center sm:w-32">
          <Avatar name={p.name} size="lg" to={`/player/${p.player}`} />
          <p className="mt-2 truncate text-center text-sm font-semibold">{p.name}</p>
          <p className="text-xs text-slate-400">{p[statKey]}%</p>
          <div
            className={`mt-2 flex w-full ${heights[p.rank]} items-start justify-center rounded-t-xl bg-gradient-to-b ${accent} pt-2 text-2xl`}
          >
            {medals[p.rank]}
          </div>
        </div>
      ))}
    </div>
  );
}

function Toggle({ mode, setMode, t }) {
  const opts = [
    { key: "best", label: t("winrate.toggleBest") },
    { key: "worst", label: t("winrate.toggleWorst") },
  ];
  return (
    <div className="mb-4 inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
      {opts.map((o) => (
        <button
          key={o.key}
          onClick={() => setMode(o.key)}
          className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
            mode === o.key
              ? "bg-white text-slate-900 shadow dark:bg-slate-700 dark:text-white"
              : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function WinRate() {
  const { t } = useApp();
  const { data, error, loading, reload } = useApi(api.winrate);
  const [mode, setMode] = useState("best");

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const isWorst = mode === "worst";

  // The API ranks by aproveitamento_adj_pct (games-weighted so a hot run at
  // the eligibility line doesn't outrank a much bigger steady sample)
  // best-first; for the "worst" view we re-sort the same eligible players
  // the other way round and re-number for the podium. The raw
  // aproveitamento_pct is still what's displayed in the table/podium.
  const ranking = isWorst
    ? [...data.ranking]
        .sort(
          (a, b) =>
            a.aproveitamento_adj_pct - b.aproveitamento_adj_pct ||
            a.wins - b.wins ||
            b.losses - a.losses
        )
        .map((p, i) => ({ ...p, rank: i + 1 }))
    : data.ranking;

  const pctCol = {
    key: "aproveitamento_pct",
    label: t("winrate.aproveitamento"),
    render: (r) => (
      <span title={t("winrate.aproveitamentoTooltip")}>{r.aproveitamento_pct}%</span>
    ),
  };

  const columns = {
    playerLabel: t("common.player"),
    cols: [
      { key: "games", label: t("common.games"), align: "right", hideOnMobile: true },
      { key: "wins", label: t("common.wins"), align: "right" },
      { key: "losses", label: t("common.losses"), align: "right" },
      { key: "draws", label: t("common.draws"), align: "right", hideOnMobile: true },
      {
        ...pctCol,
        align: "right",
        highlight: true,
        headerTitle: t("winrate.aproveitamentoTooltip"),
      },
    ],
  };

  return (
    <div>
      <PageHeader
        title={t("winrate.title")}
        subtitle={t("winrate.subtitle", {
          pct: data.eligibility_pct,
          min: data.min_games,
          total: data.total_sessions,
        })}
      />
      <Toggle mode={mode} setMode={setMode} t={t} />
      {ranking.length >= 3 && (
        <Podium
          top={ranking.slice(0, 3)}
          statKey="aproveitamento_pct"
          accent={isWorst ? "from-rose-400 to-rose-600" : "from-pitch-400 to-pitch-600"}
        />
      )}
      <RankTable
        key={mode}
        rows={ranking}
        columns={columns}
        defaultSort="rank"
        defaultDir="asc"
      />
    </div>
  );
}
