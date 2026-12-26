
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useChallenges } from "../context/ChallengeContext";
import { useAuth } from "../context/AuthContext";
import "../styles/Pages.css";

function Challenges() {
    const { challenges, loadingChallenges } = useChallenges();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [showAuthPrompt, setShowAuthPrompt] = useState(false);
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState("newest");
    const [selectedGame, setSelectedGame] = useState("All");

    const openChallenges = challenges.filter(
        challenge => challenge.status === "Open"
    );

    const games = [
        "All",
        ...new Set(
            openChallenges
                .map(challenge => challenge.game)
                .filter(Boolean)
        ),
    ];

    const displayedChallenges = useMemo(() => {
        let result = [...openChallenges];

        // Search by game, creator or creator's team
        const searchText = search.trim().toLowerCase();

        if (searchText) {
            result = result.filter(challenge =>
                [
                    challenge.game,
                    challenge.player,
                    challenge.creatorTeam,
                ].some(value =>
                    String(value || "").toLowerCase().includes(searchText)
                )
            );
        }

        // Filter by game
        if (selectedGame !== "All") {
            result = result.filter(
                challenge => challenge.game === selectedGame
            );
        }

        // Sorting
        result.sort((a, b) => {
            const amountA = Number(a.amount) || 0;
            const amountB = Number(b.amount) || 0;

            const timeA = a.matchScheduledAt
                ? new Date(a.matchScheduledAt).getTime()
                : Infinity;

            const timeB = b.matchScheduledAt
                ? new Date(b.matchScheduledAt).getTime()
                : Infinity;

            const createdA = a.createdAt
                ? new Date(a.createdAt).getTime()
                : 0;

            const createdB = b.createdAt
                ? new Date(b.createdAt).getTime()
                : 0;

            switch (sortBy) {
                case "price-low":
                    return amountA - amountB;

                case "price-high":
                    return amountB - amountA;

                case "time-soon":
                    return timeA - timeB;

                case "time-late":
                    return timeB - timeA;

                case "oldest":
                    return createdA - createdB;

                case "game-az":
                    return String(a.game || "").localeCompare(
                        String(b.game || "")
                    );

                case "prize-high":
                    return (amountB * 2) - (amountA * 2);

                case "newest":
                default:
                    return createdB - createdA;
            }
        });

        return result;
    }, [openChallenges, search, selectedGame, sortBy]);

    function handleViewChallenge(id) {
        if (!user) {
            setShowAuthPrompt(true);
            return;
        }

        navigate(`/challenges/${id}`);
    }

    function formatMatchDate(date) {
        if (!date) return "Not set";

        return new Date(date).toLocaleDateString("en-KE", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    }

    function formatMatchTime(date) {
        if (!date) return "Not set";

        return new Date(date).toLocaleTimeString("en-KE", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
        });
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1>Challenges</h1>
                    <p>Find a match, check the details and decide whether to join.</p>
                </div>
            </div>

            <div className="challenge-filters">
                <input
                    type="text"
                    placeholder="Search game, creator or team..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

                <select
                    value={selectedGame}
                    onChange={e => setSelectedGame(e.target.value)}
                >
                    {games.map(game => (
                        <option key={game} value={game}>
                            {game === "All" ? "All games" : game}
                        </option>
                    ))}
                </select>

                <select
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value)}
                >
                    <option value="newest">Newest challenges</option>
                    <option value="oldest">Oldest challenges</option>
                    <option value="price-low">Price: Low to high</option>
                    <option value="price-high">Price: High to low</option>
                    <option value="time-soon">Match: Soonest first</option>
                    <option value="time-late">Match: Latest first</option>
                    <option value="game-az">Game: A–Z</option>
                    <option value="prize-high">Highest prize pool</option>
                </select>
            </div>

            <p className="challenge-results-count">
                Showing {displayedChallenges.length} of {openChallenges.length} open challenges
            </p>

            <div className="challenge-list">
                {loadingChallenges ? (
                    <p>Loading challenges...</p>
                ) : displayedChallenges.length === 0 ? (
                    <p>No challenges match your search or filters.</p>
                ) : (
                    displayedChallenges.map(challenge => (
                        <div className="challenge-card" key={challenge.id}>
                            <div className="challenge-card-details">
                                <h3>{challenge.game}</h3>

                                <p>
                                    <strong>Created by:</strong> {challenge.player}
                                </p>

                                <p>
                                    <strong>Creator's team:</strong>{" "}
                                    {challenge.creatorTeam || "Not provided"}
                                </p>

                                <p>
                                    <strong>Match date:</strong>{" "}
                                    {formatMatchDate(challenge.matchScheduledAt)}
                                </p>

                                <p>
                                    <strong>Match time:</strong>{" "}
                                    {formatMatchTime(challenge.matchScheduledAt)}
                                </p>

                                <p>
                                    <strong>Status:</strong> {challenge.status}
                                </p>
                            </div>

                            <div className="challenge-card-entry">
                                <h3>{challenge.amount} CR</h3>

                                <p>Entry amount</p>

                                <p>
                                    <strong>Prize pool:</strong>{" "}
                                    {Number(challenge.amount) * 2} CR
                                </p>

                                <button
                                    type="button"
                                    onClick={() => handleViewChallenge(challenge.id)}
                                >
                                    View Challenge →
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {showAuthPrompt && (
                <div
                    className="modal-backdrop"
                    onClick={() => setShowAuthPrompt(false)}
                >
                    <div
                        className="challenge-modal"
                        onClick={e => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="modal-close"
                            onClick={() => setShowAuthPrompt(false)}
                        >
                            ✕
                        </button>

                        <div className="eyebrow">ACCOUNT REQUIRED</div>
                        <h2>Join the competition</h2>

                        <p>
                            You need a GameStake account to view and join
                            challenges. Sign in or register to continue.
                        </p>

                        <button
                            className="primary-button modal-submit"
                            onClick={() => navigate("/login")}
                        >
                            Sign In
                        </button>

                        <button
                            className="text-button"
                            onClick={() => navigate("/register")}
                        >
                            Create an account
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Challenges;
