
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabaseClient";
import "../styles/MatchHistory.css";

function MatchHistory() {
    const { user } = useAuth();

    const [matches, setMatches] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadHistory() {
            if (!user) return;

            setLoadingHistory(true);
            setError("");

            try {
                const { data, error: historyError } = await supabase
                    .from("match_history")
                    .select("*")
                    .eq("player_id", user.id)
                    .order("completed_at", { ascending: false })
                    .limit(5);

                if (historyError) throw historyError;

                const opponentIds = [
                    ...new Set((data || []).map(match => match.opponent_id))
                ];

                let profiles = [];

                if (opponentIds.length > 0) {
                    const { data: profileData, error: profileError } =
                        await supabase
                            .from("profiles")
                            .select("id, username")
                            .in("id", opponentIds);

                    if (profileError) throw profileError;

                    profiles = profileData || [];
                }

                const formattedMatches = (data || []).map(match => {
                    const opponent = profiles.find(
                        profile => profile.id === match.opponent_id
                    );

                    return {
                        ...match,
                        opponentName: opponent?.username || "Unknown Player"
                    };
                });

                setMatches(formattedMatches);
            } catch (err) {
                console.error("Match history error:", err);
                setError("Could not load your match history. Please try again.");
            } finally {
                setLoadingHistory(false);
            }
        }

        loadHistory();
    }, [user]);

    const wins = matches.filter(match => match.result === "Won").length;
    const losses = matches.filter(match => match.result === "Lost").length;

    if (!user) {
        return (
            <div className="page-container history-page">
                <div className="history-empty">
                    <h2>Sign in required</h2>
                    <p>Please sign in to view your match history.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="page-container history-page">
            <div className="history-header">
                <div>
                    <span className="details-eyebrow">GAMESTAKE RECORDS</span>
                    <h1>Match History</h1>
                    <p>Your five most recent completed matches.</p>
                </div>

                <div className="history-total">
                    <strong>{matches.length}/5</strong>
                    <span>RECENT MATCHES</span>
                </div>
            </div>

            {!loadingHistory && !error && (
                <div className="history-stats">
                    <div className="history-stat">
                        <span>WINS</span>
                        <strong>{wins}</strong>
                    </div>

                    <div className="history-stat">
                        <span>LOSSES</span>
                        <strong>{losses}</strong>
                    </div>

                    <div className="history-stat">
                        <span>WIN RATE</span>
                        <strong>
                            {matches.length
                                ? `${Math.round((wins / matches.length) * 100)}%`
                                : "0%"}
                        </strong>
                    </div>
                </div>
            )}

            {loadingHistory ? (
                <div className="history-empty">
                    <div className="details-loader"></div>
                    <p>Loading match history...</p>
                </div>
            ) : error ? (
                <div className="history-empty">
                    <p>{error}</p>
                    <button
                        className="details-primary-button"
                        onClick={() => window.location.reload()}
                    >
                        Try Again
                    </button>
                </div>
            ) : matches.length === 0 ? (
                <div className="history-empty">
                    <div className="history-empty-icon">🏆</div>
                    <h2>No completed matches yet</h2>
                    <p>Your completed matches will appear here.</p>
                </div>
            ) : (
                <div className="history-list">
                    {matches.map(match => (
                        <article
                            className="history-card"
                            key={match.id}
                        >
                            <div className="history-card-top">
                                <div>
                                    <span className="history-game">
                                        {match.game}
                                    </span>
                                    <h3>vs {match.opponentName}</h3>
                                </div>

                                <span className={`history-result ${match.result.toLowerCase()}`}>
                                    {match.result}
                                </span>
                            </div>

                            <div className="history-score">
                                <div>
                                    <span>YOUR TEAM</span>
                                    <strong>{match.player_team || "Unknown"}</strong>
                                </div>

                                <div className="history-score-number">
                                    {match.player_score} - {match.opponent_score}
                                </div>

                                <div className="history-opponent-team">
                                    <span>OPPONENT TEAM</span>
                                    <strong>{match.opponent_team || "Unknown"}</strong>
                                </div>
                            </div>

                            <div className="history-card-bottom">
                                <span>
                                    {match.match_scheduled_at
                                        ? new Date(match.match_scheduled_at)
                                            .toLocaleDateString("en-KE", {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric"
                                            })
                                        : "Date unavailable"}
                                </span>

                                <span>
                                    {match.result === "Won"
                                        ? "Victory"
                                        : "Defeat"}
                                </span>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}

export default MatchHistory;
