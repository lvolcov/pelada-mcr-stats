"""Statistics engine for the Pelada dashboards.

Every figure is derived from the raw ``MatchRow`` list parsed from the CSV data.
Each function returns plain dicts/lists ready to be serialised to JSON.

Mixed-team days ("time misto", e.g. the 3-team session on 2026-02-23) are special:
their goals and assists DO count towards season totals, but they are excluded from
everything else — games played, win/loss/draw records, win-rate eligibility,
per-game rates, recent form, MVP, attendance and the season trend. The match still
appears in the match history, clearly flagged.

Created: 2026-06-16
"""

from __future__ import annotations

import math
from collections import defaultdict
from datetime import date

from .parser import Dataset, MatchRow

# Minimum games a player must have to appear in rate-based rankings.
RATE_MIN_GAMES = 6
# Attendance threshold (fraction of total sessions) for the aproveitamento
# ranking. Lowered from 0.60 so regular-but-not-weekly players (e.g. someone
# at ~40% attendance) still show up instead of being cut out entirely.
WINRATE_ELIGIBILITY = 0.35
# Window size for the "recent form" strip.
FORM_WINDOW = 5
# Synergy "lab": shrinkage strength (phantom .500 games pulling small samples
# toward 50%) and the default minimum shared games shown in the dashboard.
SYNERGY_K = 6
SYNERGY_MIN_GAMES = 4
# Season the retrospective recap covers.
RETRO_YEAR = 2026


def display_name(name: str) -> str:
    """Lowercase registry name -> friendly display name."""
    return " ".join(part.capitalize() for part in name.split())


def _regular(rows: list[MatchRow]) -> list[MatchRow]:
    """Rows from normal matches (excludes mixed-team days)."""
    return [r for r in rows if not r.mixed]


def _sessions(ds: Dataset) -> list[date]:
    """Regular (non-mixed) session dates."""
    return sorted({r.date for r in ds.rows if not r.mixed})


def _all_dates(ds: Dataset) -> list[date]:
    """Every session date, including mixed-team days."""
    return sorted({r.date for r in ds.rows})


def _rows_by_player(ds: Dataset) -> dict[str, list[MatchRow]]:
    out: dict[str, list[MatchRow]] = defaultdict(list)
    for r in ds.rows:
        out[r.player].append(r)
    return out


def _rows_by_date(ds: Dataset) -> dict[date, list[MatchRow]]:
    out: dict[date, list[MatchRow]] = defaultdict(list)
    for r in ds.rows:
        out[r.date].append(r)
    return out


def _pct(part: int, whole: int) -> float:
    return round(100 * part / whole, 1) if whole else 0.0


def _score_goals(score: str) -> int | None:
    """Total goals implied by a 'a x b' score string, else None."""
    if "x" not in score:
        return None
    try:
        a, b = score.split("x")
        return int(a.strip()) + int(b.strip())
    except (ValueError, IndexError):
        return None


def _result_letter(r: MatchRow) -> str:
    if r.mixed:
        return "M"
    if r.win:
        return "W"
    if r.loss:
        return "L"
    if r.draw:
        return "D"
    return "-"


# --------------------------------------------------------------------------- #
# Core per-player aggregate (used by several dashboards)
# --------------------------------------------------------------------------- #

def _player_totals(ds: Dataset) -> list[dict]:
    by_player = _rows_by_player(ds)
    result = []
    for name, rows in by_player.items():
        reg = _regular(rows)
        games = len(reg)  # mixed days are not counted as games
        # Goals/assists totals DO include mixed days.
        goals = sum(r.goals for r in rows)
        assists = sum(r.assists for r in rows)
        # Per-game rates use regular-only goals so the rate stays meaningful.
        reg_goals = sum(r.goals for r in reg)
        reg_assists = sum(r.assists for r in reg)
        wins = sum(r.win for r in reg)
        losses = sum(r.loss for r in reg)
        draws = sum(r.draw for r in reg)
        decided = wins + losses + draws
        result.append(
            {
                "player": name,
                "name": display_name(name),
                "games": games,
                "goals": goals,
                "assists": assists,
                "ga": goals + assists,
                "wins": wins,
                "losses": losses,
                "draws": draws,
                "mixed_games": len(rows) - games,
                "win_pct": _pct(wins, decided),
                "loss_pct": _pct(losses, decided),
                "draw_pct": _pct(draws, decided),
                # Football-style points rate: win=3, draw=1, loss=0, over the
                # maximum possible points (games * 3).
                "aproveitamento_pct": round(100 * (3 * wins + draws) / (3 * games), 1)
                if games
                else 0.0,
                "goals_per_game": round(reg_goals / games, 2) if games else 0.0,
                "ga_per_game": round((reg_goals + reg_assists) / games, 2) if games else 0.0,
            }
        )
    return result


# --------------------------------------------------------------------------- #
# Dashboard builders
# --------------------------------------------------------------------------- #

def overview(ds: Dataset) -> dict:
    sessions = _sessions(ds)
    by_date = _rows_by_date(ds)
    total_goals = sum(r.goals for r in ds.rows)
    total_assists = sum(r.assists for r in ds.rows)
    reg_goals = sum(r.goals for r in ds.rows if not r.mixed)
    reg_rows = sum(1 for r in ds.rows if not r.mixed)
    totals = _player_totals(ds)

    top_scorer = max(totals, key=lambda p: (p["goals"], p["assists"]), default=None)
    top_assister = max(totals, key=lambda p: (p["assists"], p["goals"]), default=None)

    # Highest-scoring regular session by total goals in the score line.
    busiest = None
    for d in sessions:
        rows = by_date[d]
        sg = _score_goals(rows[0].score)
        goals_in_session = sg if sg is not None else sum(r.goals for r in rows)
        if busiest is None or goals_in_session > busiest["goals"]:
            busiest = {"date": d.isoformat(), "score": rows[0].score, "goals": goals_in_session}

    return {
        "sessions": len(sessions),
        "players": len({r.player for r in ds.rows}),
        "registered_players": len(ds.registered_players),
        "mensalistas": len(ds.mensalistas),
        "total_goals": total_goals,
        "total_assists": total_assists,
        "avg_goals_per_session": round(reg_goals / len(sessions), 1) if sessions else 0,
        "avg_players_per_session": round(reg_rows / len(sessions), 1) if sessions else 0,
        "first_session": sessions[0].isoformat() if sessions else None,
        "last_session": sessions[-1].isoformat() if sessions else None,
        "top_scorer": top_scorer,
        "top_assister": top_assister,
        "busiest_session": busiest,
        "parsed_at": ds.parsed_at,
    }


def leaderboard(ds: Dataset) -> list[dict]:
    totals = _player_totals(ds)
    totals.sort(key=lambda p: (p["goals"], p["assists"], p["games"]), reverse=True)
    for i, p in enumerate(totals, 1):
        p["rank"] = i
    return totals


def winrate(ds: Dataset) -> dict:
    sessions = _sessions(ds)
    min_games = math.ceil(len(sessions) * WINRATE_ELIGIBILITY)
    eligible = [p for p in _player_totals(ds) if p["games"] >= min_games]
    eligible.sort(
        key=lambda p: (p["aproveitamento_pct"], p["wins"], -p["losses"]),
        reverse=True,
    )
    for i, p in enumerate(eligible, 1):
        p["rank"] = i
    return {
        "total_sessions": len(sessions),
        "min_games": min_games,
        "eligibility_pct": int(WINRATE_ELIGIBILITY * 100),
        "ranking": eligible,
    }


def scoring_rate(ds: Dataset) -> dict:
    qualified = [p for p in _player_totals(ds) if p["games"] >= RATE_MIN_GAMES]
    qualified.sort(key=lambda p: (p["goals_per_game"], p["goals"]), reverse=True)
    for i, p in enumerate(qualified, 1):
        p["rank"] = i
    return {"min_games": RATE_MIN_GAMES, "ranking": qualified}


def ga_rate(ds: Dataset) -> dict:
    qualified = [p for p in _player_totals(ds) if p["games"] >= RATE_MIN_GAMES]
    qualified.sort(key=lambda p: (p["ga_per_game"], p["ga"]), reverse=True)
    for i, p in enumerate(qualified, 1):
        p["rank"] = i
    return {"min_games": RATE_MIN_GAMES, "ranking": qualified}


def recent_form(ds: Dataset) -> list[dict]:
    """Form over the last FORM_WINDOW *actual* sessions.

    The window is the most recent regular session dates (global), so players who
    haven't shown up lately drop down the list — the page is about who's hot *now*,
    not who once had a good run.
    """
    sessions = _sessions(ds)
    window = sessions[-FORM_WINDOW:]  # chronological list of the last N session dates
    by_date = _rows_by_date(ds)
    window_scores = {d: by_date[d][0].score for d in window}
    last_session = sessions[-1] if sessions else None
    by_player = _rows_by_player(ds)
    out = []
    for name, rows in by_player.items():
        reg = sorted(_regular(rows), key=lambda r: r.date)
        if not reg:
            continue
        played = {r.date: r for r in reg}
        # One entry per session in the window; "A" marks a session the player missed,
        # so absences are visible instead of silently collapsed.
        form = [_result_letter(played[d]) if d in played else "A" for d in window]
        recent_games = sum(1 for x in form if x != "A")
        points = sum(3 if x == "W" else 1 if x == "D" else 0 for x in form)
        last_seen = reg[-1].date
        # Current streak from the most recent decided results (over all regular games).
        streak_type, streak_len = None, 0
        for letter in (_result_letter(r) for r in reversed(reg)):
            if letter == "-":
                continue
            if streak_type is None:
                streak_type, streak_len = letter, 1
            elif letter == streak_type:
                streak_len += 1
            else:
                break
        out.append(
            {
                "player": name,
                "name": display_name(name),
                "games": len(reg),
                "recent_games": recent_games,
                "form": form,
                "form_dates": [d.isoformat() for d in window],
                "form_scores": [window_scores[d] for d in window],
                "streak_type": streak_type,
                "streak_len": streak_len,
                "form_points": points,
                "last_seen": last_seen.isoformat(),
                "missed_last": bool(last_session and last_seen != last_session),
            }
        )
    # Active players first: most recent games, then points, then who played latest.
    out.sort(
        key=lambda p: (p["recent_games"], p["form_points"], p["last_seen"]),
        reverse=True,
    )
    return out


def season_trend(ds: Dataset) -> list[dict]:
    by_date = _rows_by_date(ds)
    out = []
    for d in _sessions(ds):  # regular sessions only
        rows = by_date[d]
        sg = _score_goals(rows[0].score)
        out.append(
            {
                "date": d.isoformat(),
                "score": rows[0].score,
                "player_goals": sum(r.goals for r in rows),
                "assists": sum(r.assists for r in rows),
                "match_goals": sg,
                "players": len(rows),
            }
        )
    return out


def _match_players(rows: list[MatchRow]) -> list[dict]:
    players = [
        {
            "player": r.player,
            "name": display_name(r.player),
            "goals": r.goals,
            "assists": r.assists,
            "result": _result_letter(r),
            "sub_for": r.sub_for,
        }
        for r in rows
    ]
    players.sort(key=lambda p: (p["goals"], p["assists"]), reverse=True)
    return players


def matches(ds: Dataset) -> list[dict]:
    by_date = _rows_by_date(ds)
    out = []
    for d in sorted(_all_dates(ds), reverse=True):
        rows = by_date[d]
        players = _match_players(rows)
        scorers = [p for p in players if p["goals"] > 0]
        mixed = bool(rows[0].mixed) or "x" not in rows[0].score
        out.append(
            {
                "date": d.isoformat(),
                "score": rows[0].score,
                "mixed": mixed,
                "player_count": len(rows),
                "total_player_goals": sum(r.goals for r in rows),
                "total_player_assists": sum(r.assists for r in rows),
                "match_goals": _score_goals(rows[0].score),
                "players": players,
                "top_scorers": scorers[:3],
            }
        )
    return out


def match_detail(ds: Dataset, date_iso: str) -> dict | None:
    """Full breakdown of one session: teams (when known), stats and MVP."""
    by_date = _rows_by_date(ds)
    target = next((d for d in by_date if d.isoformat() == date_iso), None)
    if target is None:
        return None
    rows = by_date[target]
    mixed = bool(rows[0].mixed) or "x" not in rows[0].score
    players = _match_players(rows)

    # Sides come from each player's win/loss flag. Draws (and other days where
    # the result doesn't split the room) instead carry an explicit team label in
    # the `team` column — that's what lets a drawn game still show two teams.
    winners = _match_players([r for r in rows if r.win])
    losers = _match_players([r for r in rows if r.loss])
    team1 = _match_players([r for r in rows if r.team == "1"])
    team2 = _match_players([r for r in rows if r.team == "2"])
    named_teams = bool(team1) and bool(team2)

    # Substitutions: each player carrying a `sub_for` came on for that player.
    subs = [
        {
            "in_player": r.player,
            "in": display_name(r.player),
            "out_player": r.sub_for,
            "out": display_name(r.sub_for),
        }
        for r in rows
        if r.sub_for
    ]
    is_draw = (not mixed) and all(r.draw for r in rows) and not winners and not losers
    teams_known = bool(winners) and bool(losers)

    scored = [p for p in players if p["goals"] > 0 or p["assists"] > 0]
    mvp = max(players, key=lambda p: (p["goals"], p["assists"]), default=None)
    if mvp and mvp["goals"] == 0 and mvp["assists"] == 0:
        mvp = None

    return {
        "date": target.isoformat(),
        "score": rows[0].score,
        "mixed": mixed,
        "is_draw": is_draw,
        "teams_known": teams_known,
        "named_teams": named_teams,
        "team1": team1,
        "team2": team2,
        "subs": subs,
        "player_count": len(rows),
        "total_player_goals": sum(r.goals for r in rows),
        "total_player_assists": sum(r.assists for r in rows),
        "match_goals": _score_goals(rows[0].score),
        "winners": winners,
        "losers": losers,
        "players": players,
        "scorers": scored,
        "mvp": None if mixed else mvp,  # mixed days have no MVP
        "highlight": mvp,  # top performer regardless (used for mixed days)
    }


def mvp(ds: Dataset) -> dict:
    by_date = _rows_by_date(ds)
    per_session = []
    season_tally: dict[str, int] = defaultdict(int)
    for d in sorted(_sessions(ds), reverse=True):  # regular sessions only
        rows = by_date[d]
        ranked = sorted(rows, key=lambda r: (r.goals, r.assists), reverse=True)
        best = ranked[0]
        if best.goals == 0 and best.assists == 0:
            top = None
        else:
            top = {
                "player": best.player,
                "name": display_name(best.player),
                "goals": best.goals,
                "assists": best.assists,
            }
            season_tally[best.player] += 1
        per_session.append({"date": d.isoformat(), "score": rows[0].score, "mvp": top})

    season = [
        {"player": p, "name": display_name(p), "mvp_count": c}
        for p, c in season_tally.items()
    ]
    season.sort(key=lambda x: x["mvp_count"], reverse=True)
    for i, p in enumerate(season, 1):
        p["rank"] = i
    return {"per_session": per_session, "season": season}


def attendance(ds: Dataset) -> dict:
    sessions = _sessions(ds)  # regular sessions only
    by_date = _rows_by_date(ds)
    by_player = _rows_by_player(ds)
    present = {
        name: {r.date for r in rows if not r.mixed} for name, rows in by_player.items()
    }
    players = sorted(present.keys(), key=lambda n: (len(present[n]), n), reverse=True)
    grid = []
    for name in players:
        attended = present[name]
        if not attended:
            continue
        grid.append(
            {
                "player": name,
                "name": display_name(name),
                "attended": len(attended),
                "attendance_pct": _pct(len(attended), len(sessions)),
                "sessions": [d in attended for d in sessions],
            }
        )
    return {
        "session_dates": [d.isoformat() for d in sessions],
        "session_info": [
            {"date": d.isoformat(), "score": by_date[d][0].score} for d in sessions
        ],
        "total_sessions": len(sessions),
        "players": grid,
    }


def mensalistas_report(ds: Dataset) -> dict:
    """Mensalistas with attendance context, to spot regulars who stop showing up."""
    sessions = _sessions(ds)
    by_player = _rows_by_player(ds)
    last_session = sessions[-1].isoformat() if sessions else None
    players = []
    for name, since in ds.mensalistas.items():
        reg = sorted({r.date for r in by_player.get(name, []) if not r.mixed})
        attended = len(reg)
        last_seen = reg[-1].isoformat() if reg else None
        # Sessions held since this player became a mensalista.
        eligible = [d for d in sessions if d.isoformat() >= since]
        players.append(
            {
                "player": name,
                "name": display_name(name),
                "since": since,
                "attended": attended,
                "attendance_pct": _pct(attended, len(sessions)),
                "attendance_since_pct": _pct(
                    sum(1 for d in reg if d.isoformat() >= since), len(eligible)
                ),
                "last_seen": last_seen,
                "missed_last": bool(last_session and last_seen != last_session),
            }
        )
    players.sort(key=lambda p: (p["attendance_pct"], p["name"]))
    return {
        "total_sessions": len(sessions),
        "last_session": last_session,
        "map": dict(ds.mensalistas),
        "players": players,
    }


def player_profile(ds: Dataset, name: str) -> dict | None:
    name = name.strip().lower()
    by_player = _rows_by_player(ds)
    if name not in by_player:
        return None

    rows = sorted(by_player[name], key=lambda r: r.date)
    totals = next(p for p in _player_totals(ds) if p["player"] == name)

    # Cumulative goals/assists across the season (includes mixed-day goals).
    cum_g = cum_a = 0
    timeline = []
    game_log = []
    for r in rows:
        cum_g += r.goals
        cum_a += r.assists
        timeline.append(
            {"date": r.date.isoformat(), "cum_goals": cum_g, "cum_assists": cum_a}
        )
        game_log.append(
            {
                "date": r.date.isoformat(),
                "score": r.score,
                "goals": r.goals,
                "assists": r.assists,
                "result": _result_letter(r),
                "mixed": bool(r.mixed),
            }
        )

    lb = leaderboard(ds)
    goals_rank = next((p["rank"] for p in lb if p["player"] == name), None)
    sr = scoring_rate(ds)["ranking"]
    rate_rank = next((p["rank"] for p in sr if p["player"] == name), None)

    # Best game = most goals + assists; ties broken toward more goals.
    best_game = max(rows, key=lambda r: (r.goals + r.assists, r.goals))
    recent = sorted(_regular(rows), key=lambda r: r.date)[-FORM_WINDOW:]
    total_sessions = len(_sessions(ds))
    return {
        **totals,
        "is_mensalista": name in ds.mensalistas,
        "mensalista_since": ds.mensalistas.get(name),
        "total_sessions": total_sessions,
        "attendance_pct": _pct(totals["games"], total_sessions),
        "goals_rank": goals_rank,
        "scoring_rate_rank": rate_rank,
        "timeline": timeline,
        "game_log": list(reversed(game_log)),
        "best_game": {
            "date": best_game.date.isoformat(),
            "goals": best_game.goals,
            "assists": best_game.assists,
        },
        "form": [_result_letter(r) for r in recent],
        "form_dates": [r.date.isoformat() for r in recent],
        "form_scores": [r.score for r in recent],
    }


def players_index(ds: Dataset) -> list[dict]:
    """Lightweight list for the player picker."""
    totals = _player_totals(ds)
    totals.sort(key=lambda p: p["name"])
    return [
        {
            "player": p["player"],
            "name": p["name"],
            "games": p["games"],
            "goals": p["goals"],
            "assists": p["assists"],
            "is_mensalista": p["player"] in ds.mensalistas,
        }
        for p in totals
    ]


# --------------------------------------------------------------------------- #
# Synergy lab — how often groups of players win when on the SAME team
# --------------------------------------------------------------------------- #

def _shrunk_win_pct(wins: int, games: int, k: int = SYNERGY_K) -> float:
    """Win% regressed toward 50% by ``k`` phantom .500 games.

    Keeps a 3-game fluke from topping the chart: tiny samples sit near 50%,
    and the estimate only departs from it as real games accumulate.
    """
    return round(100 * (wins + k * 0.5) / (games + k), 1)


def synergy(ds: Dataset) -> dict:
    """Win rates of duos and trios that share a side.

    Teams are reconstructed per session from the win/loss flags (winners are one
    team, losers the other). Mixed-team days and draws have no clean two-team
    split, so they're skipped. Because the admins hand-balance the sides each
    week, ~50% is everyone's baseline — the fun is who drifts from it.
    """
    from itertools import combinations

    by_date = _rows_by_date(ds)
    pair: dict[tuple[str, str], list[int]] = defaultdict(lambda: [0, 0])  # [games, wins]
    trio: dict[tuple[str, str, str], list[int]] = defaultdict(lambda: [0, 0])
    decided = 0

    for rows in by_date.values():
        if any(r.mixed for r in rows):
            continue
        winners = sorted(r.player for r in rows if r.win)
        losers = sorted(r.player for r in rows if r.loss)
        if not winners or not losers:  # draw / unrecorded teams
            continue
        decided += 1
        for team, won in ((winners, 1), (losers, 0)):
            for a, b in combinations(team, 2):
                agg = pair[(a, b)]
                agg[0] += 1
                agg[1] += won
            for a, b, c in combinations(team, 3):
                agg = trio[(a, b, c)]
                agg[0] += 1
                agg[1] += won

    def pack(store: dict) -> list[dict]:
        out = []
        for names, (games, wins) in store.items():
            out.append(
                {
                    "players": [
                        {"player": n, "name": display_name(n)} for n in names
                    ],
                    "label": " + ".join(display_name(n) for n in names),
                    "games": games,
                    "wins": wins,
                    "win_pct": _pct(wins, games),
                    "adj_pct": _shrunk_win_pct(wins, games),
                }
            )
        # Default order: most-trustworthy synergy first (adjusted, then sample).
        out.sort(key=lambda r: (r["adj_pct"], r["games"]), reverse=True)
        return out

    pairs = pack(pair)
    trios = pack(trio)
    return {
        "decided_days": decided,
        "total_days": len(by_date),
        "k": SYNERGY_K,
        "min_games": SYNERGY_MIN_GAMES,
        "max_together": max((p["games"] for p in pairs), default=0),
        "pairs": pairs,
        "trios": trios,
    }


# --------------------------------------------------------------------------- #
# Retrospective — Instagram/Spotify-Wrapped-style season recap, one slide per
# highlight. Every slide shares a shape so the frontend can render generically:
#   kind: "cover" | "top3" | "tied" | "duo" | "match" | "joke" | "outro"
#   items: the player(s)/match(es) this slide is about, winner first
# Minimum sample sizes reuse the thresholds from the rest of the dashboards
# (RATE_MIN_GAMES, WINRATE_ELIGIBILITY) so the recap stays consistent with
# what's shown elsewhere on the site.
# --------------------------------------------------------------------------- #

RETRO_DUO_MIN_GAMES = 6  # minimum shared games on the same side to count a duo

# Real parent/child pairs in the group — not derivable from any stat, so it's
# a fixed list rather than something computed from match data.
RETRO_FAMILIES = [
    {"parent": "luciano", "child": "miguel miranda"},
    {"parent": "junior", "child": "henry"},
    {"parent": "douglas", "child": "davi"},
]

# Who spent a chunk of the season injured — not in the data either, known
# only from the group itself.
RETRO_INJURED = ["jonathan", "thiago", "carlao"]


def _max_streak_by_player(ds: Dataset, letter: str) -> dict[str, int]:
    """Longest run of consecutive `letter` results (W or L) in each player's
    own chronological sequence of *played* regular games. Absences between
    games the player did attend don't break the streak; a different result
    (win/loss/draw) does."""
    by_player = _rows_by_player(ds)
    out: dict[str, int] = {}
    for name, rows in by_player.items():
        reg = sorted(_regular(rows), key=lambda r: r.date)
        best = cur = 0
        for r in reg:
            if _result_letter(r) == letter:
                cur += 1
                best = max(best, cur)
            else:
                cur = 0
        if best:
            out[name] = best
    return out


def _hattricks_by_player(ds: Dataset) -> dict[str, int]:
    """Number of regular games with 3+ goals, per player."""
    by_player = _rows_by_player(ds)
    out: dict[str, int] = {}
    for name, rows in by_player.items():
        c = sum(1 for r in _regular(rows) if r.goals >= 3)
        if c:
            out[name] = c
    return out


def _tied_leaders(counts: dict[str, int]) -> tuple[int, list[str]]:
    """The max value in `counts` and every player tied at it (sorted by name
    for a stable order)."""
    if not counts:
        return 0, []
    best = max(counts.values())
    return best, sorted([n for n, v in counts.items() if v == best])


def retrospective(ds: Dataset) -> dict:
    totals = _player_totals(ds)
    by_name = {p["player"]: p for p in totals}

    def top3(key: str, min_value: int = 1) -> list[dict]:
        rows = [p for p in totals if p[key] >= min_value]
        rows.sort(key=lambda p: p[key], reverse=True)
        return [{"player": p["player"], "name": p["name"], "value": p[key]} for p in rows[:3]]

    def slide(key, kind, icon, title, **extra) -> dict:
        return {"key": key, "kind": kind, "icon": icon, "title": title, **extra}

    slides: list[dict] = [
        slide("cover", "cover", "🎉", f"Retrospectiva {RETRO_YEAR}", subtitle="Pelada MCR · Manchester 🇧🇷"),
        slide("goals", "top3", "🥅", "Artilheiro do ano", unit="gols", items=top3("goals")),
        slide("assists", "top3", "🎁", "Maior garçom", unit="assistências", items=top3("assists")),
    ]

    # Attendance + total games, merged into one slide (ranking by attendance_pct
    # is mathematically the same order as ranking by raw games, since every
    # player is divided by the same total_sessions — so showing both numbers
    # on one card instead of two near-identical slides is a true merge, not a
    # simplification that drops information).
    att = attendance(ds)
    att_top = sorted(att["players"], key=lambda p: -p["attendance_pct"])[:3]
    slides.append(
        slide(
            "attendance",
            "top3",
            "✅",
            "Mais presente",
            unit="jogos",
            items=[
                {
                    "player": p["player"],
                    "name": p["name"],
                    "value": p["attended"],
                    "sub": f"{p['attendance_pct']}% de presença",
                }
                for p in att_top
            ],
        )
    )

    # Aproveitamento (melhor), same ranking as the page (raw rate).
    wr = winrate(ds)
    aprov_best = wr["ranking"][:3]
    slides.append(
        slide(
            "aprov_best",
            "top3",
            "🏆",
            "Melhor aproveitamento",
            unit="%",
            items=[
                {"player": p["player"], "name": p["name"], "value": p["aproveitamento_pct"]}
                for p in aprov_best
            ],
            note=f"Só jogadores presentes em pelo menos {wr['eligibility_pct']}% das rodadas ({wr['min_games']} de {wr['total_sessions']}).",
        )
    )

    # Longest win streak (tied)
    win_streak_best, win_streak_names = _tied_leaders(_max_streak_by_player(ds, "W"))
    slides.append(
        slide(
            "win_streak",
            "tied",
            "🔥",
            "Maior sequência de vitórias",
            unit="vitórias seguidas",
            value=win_streak_best,
            items=[{"player": n, "name": display_name(n)} for n in win_streak_names],
        )
    )

    # MVP (mais vezes estrela do jogo)
    mv = mvp(ds)
    mvp_top = [p for p in mv["season"] if p["mvp_count"] > 0][:3]
    slides.append(
        slide(
            "mvp",
            "top3",
            "⭐",
            "Mais vezes estrela do jogo",
            unit="vezes",
            items=[
                {"player": p["player"], "name": p["name"], "value": p["mvp_count"]}
                for p in mvp_top
            ],
        )
    )

    # Best duo
    syn = synergy(ds)
    duo_pool = sorted(
        (p for p in syn["pairs"] if p["games"] >= RETRO_DUO_MIN_GAMES),
        key=lambda p: (p["adj_pct"], p["games"]),
        reverse=True,
    )
    duo_note = f"Mínimo de {RETRO_DUO_MIN_GAMES} jogos juntos do mesmo lado."
    if duo_pool:
        best_duo = duo_pool[0]
        slides.append(
            slide(
                "duo_best",
                "duo",
                "🤝",
                "Dupla mais afinada",
                items=best_duo["players"],
                value=best_duo["win_pct"],
                games=best_duo["games"],
                note=duo_note,
            )
        )

    # G+A per game ("maiores participações por jogo")
    gar = ga_rate(ds)
    slides.append(
        slide(
            "ga_rate",
            "top3",
            "🎯",
            "Maiores participações por jogo",
            unit="G+A por jogo",
            items=[
                {"player": p["player"], "name": p["name"], "value": p["ga_per_game"]}
                for p in gar["ranking"][:3]
            ],
            note=f"Mínimo de {gar['min_games']} jogos na temporada.",
        )
    )

    # Worst aproveitamento
    aprov_worst = sorted(wr["ranking"], key=lambda p: p["aproveitamento_pct"])[:3]
    slides.append(
        slide(
            "aprov_worst",
            "top3",
            "💀",
            "Pior aproveitamento",
            unit="%",
            items=[
                {"player": p["player"], "name": p["name"], "value": p["aproveitamento_pct"]}
                for p in aprov_worst
            ],
            note=f"Mesmo corte do melhor aproveitamento (mín. {wr['eligibility_pct']}%).",
        )
    )

    # Most wins / most losses in total (raw counts). When the same player
    # tops both — which happens whenever one person just plays way more than
    # everyone else — merge them into a single "plays so much they lead both"
    # card instead of two near-duplicate top3 slides about the same person.
    wins_top = top3("wins")
    losses_top = top3("losses")
    if wins_top and losses_top and wins_top[0]["player"] == losses_top[0]["player"]:
        leader = by_name[wins_top[0]["player"]]
        slides.append(
            slide(
                "wins_losses_combo",
                "combo",
                "🏃",
                "Quem mais jogou, mais viveu",
                items=[{"player": leader["player"], "name": leader["name"]}],
                stat_a={"label": "vitórias", "value": leader["wins"]},
                stat_b={"label": "derrotas", "value": leader["losses"]},
                note=f"{leader['games']} jogos na temporada — ninguém jogou mais.",
            )
        )
    else:
        slides.append(
            slide(
                "wins_total",
                "top3",
                "✌️",
                "Quem mais venceu no total",
                unit="vitórias",
                items=wins_top,
                note="Contagem bruta — quem joga mais tende a liderar aqui também.",
            )
        )
        slides.append(
            slide(
                "losses_total",
                "top3",
                "😩",
                "Quem mais perdeu no total",
                unit="derrotas",
                items=losses_top,
                note="Também é contagem bruta, mesma lógica das vitórias.",
            )
        )

    # Longest losing streak (tied)
    loss_streak_worst, loss_streak_names = _tied_leaders(_max_streak_by_player(ds, "L"))
    slides.append(
        slide(
            "loss_streak",
            "tied",
            "🥶",
            "Maior sequência de derrotas",
            unit="derrotas seguidas",
            value=loss_streak_worst,
            items=[{"player": n, "name": display_name(n)} for n in loss_streak_names],
            note="Conta só os jogos que a pessoa realmente jogou, ignorando faltas no meio da sequência.",
        )
    )

    # Hat-tricks
    hat = _hattricks_by_player(ds)
    hat_top = sorted(hat.items(), key=lambda kv: -kv[1])[:3]
    slides.append(
        slide(
            "hattricks",
            "top3",
            "🎩",
            "Mais hat-tricks",
            unit="jogos com 3+ gols",
            items=[{"player": n, "name": display_name(n), "value": c} for n, c in hat_top],
        )
    )

    # Worst duo
    if duo_pool:
        worst_duo = duo_pool[-1]
        slides.append(
            slide(
                "duo_worst",
                "duo",
                "💔",
                "Dupla que não colou",
                items=worst_duo["players"],
                value=worst_duo["win_pct"],
                games=worst_duo["games"],
                note=duo_note,
            )
        )

    # Pais e filhos na pelada — a fixed, known list of real parent/child pairs,
    # not something derived from the stats. The number shown is sessions
    # attended together (not "same side" like the duo slides — a parent and
    # kid showing up on opposite teams still counts as showing up together).
    present_dates = {name: {r.date for r in rows if not r.mixed} for name, rows in _rows_by_player(ds).items()}
    family_pairs = [
        {
            "parent": by_name[fam["parent"]],
            "child": by_name[fam["child"]],
            "games_together": len(present_dates.get(fam["parent"], set()) & present_dates.get(fam["child"], set())),
            "goals_total": by_name[fam["parent"]]["goals"] + by_name[fam["child"]]["goals"],
            "assists_total": by_name[fam["parent"]]["assists"] + by_name[fam["child"]]["assists"],
        }
        for fam in RETRO_FAMILIES
        if fam["parent"] in by_name and fam["child"] in by_name
    ]
    if family_pairs:
        slides.append(
            slide(
                "family",
                "family",
                "👨‍👦",
                "Pai e filho na pelada",
                items=[
                    {
                        "parent": {"player": pair["parent"]["player"], "name": pair["parent"]["name"]},
                        "child": {"player": pair["child"]["player"], "name": pair["child"]["name"]},
                        "games_together": pair["games_together"],
                        "goals_total": pair["goals_total"],
                        "assists_total": pair["assists_total"],
                    }
                    for pair in family_pairs
                ],
            )
        )

    # Most injured of the year — a fixed, known list, not derived from stats.
    injured_items = [by_name[p] for p in RETRO_INJURED if p in by_name]
    if injured_items:
        slides.append(
            slide(
                "injuries",
                "roster",
                "🤕",
                "Mais contundidos do ano",
                items=[{"player": p["player"], "name": p["name"]} for p in injured_items],
                note="Mais tempo de maca do que de gramado esse ano 🩹",
            )
        )

    # Joke slide: gringo com mais gols (always Andrew — only non-Brazilian)
    andrew = by_name.get("andrew")
    slides.append(
        slide(
            "gringo",
            "joke",
            "🌍",
            "Gringo com mais gols",
            unit="gols",
            items=[{"player": "andrew", "name": "Andrew", "value": andrew["goals"] if andrew else 0}],
        )
    )

    # Match-level: biggest blowout / tightest game (regular matches only).
    # Ties on margin are broken by total goals (the livelier game wins), then
    # by most recent — so each slide picks exactly one match, not a list.
    def _margin(score: str) -> int | None:
        if "x" not in score:
            return None
        try:
            a, b = (int(p.strip()) for p in score.split("x"))
            return abs(a - b)
        except ValueError:
            return None

    def _stats_complete(m: dict) -> bool:
        """True when every goal in the score line is attributed to a player.
        Some days (e.g. a scrappy, under-attended session) never got fully
        logged — those are real games, but a bad pick for a highlight slide."""
        return sum(p["goals"] for p in m["players"]) == (m["match_goals"] or 0)

    regular_matches = [m for m in matches(ds) if not m["mixed"]]
    with_margin = [(m, _margin(m["score"])) for m in regular_matches]
    with_margin = [(m, mg) for m, mg in with_margin if mg is not None]

    def _pick(candidates, margin_key):
        if not candidates:
            return None
        # The margin decides first (that's the actual record to report).
        # Ties on margin are broken by fully-attributed goals first (so a
        # blowout with half its goals unaccounted for doesn't beat a
        # properly recorded one), then total goals, then most recent.
        return max(
            candidates,
            key=lambda t: (
                margin_key(t[1]),
                _stats_complete(t[0]),
                t[0]["match_goals"] or 0,
                t[0]["date"],
            ),
        )[0]

    def _match_item(m: dict) -> dict:
        return {
            "date": m["date"],
            "score": m["score"],
            "players": m["player_count"],
            "top_scorers": [
                {"player": p["player"], "name": p["name"], "goals": p["goals"]}
                for p in m["top_scorers"]
            ],
        }

    blowout = _pick(with_margin, lambda mg: mg)
    if blowout:
        slides.append(
            slide(
                "blowout",
                "match",
                "💥",
                "Goleada do ano",
                value=_margin(blowout["score"]),
                unit="gols de diferença",
                items=[_match_item(blowout)],
            )
        )
    tight = _pick([(m, mg) for m, mg in with_margin if mg > 0], lambda mg: -mg)
    if tight:
        slides.append(
            slide(
                "tight",
                "match",
                "🎲",
                "Jogo mais disputado",
                value=_margin(tight["score"]),
                unit="gol de diferença",
                items=[_match_item(tight)],
            )
        )

    # Every regular session date, for the closing slide's scattered photo
    # collage (the frontend tries <date>.jpg for each and skips any that
    # don't exist, same graceful fallback as the match page).
    photo_dates = [d.isoformat() for d in _sessions(ds)]
    slides.append(
        slide(
            "outro",
            "outro",
            "⚽",
            "Até 2027!",
            subtitle="Valeu por mais um ano de pelada 🇧🇷",
            photo_dates=photo_dates,
        )
    )

    return {"year": RETRO_YEAR, "slides": slides}
