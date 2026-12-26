
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useChallenges } from "../context/ChallengeContext";
import { useAuth } from "../context/AuthContext";
import "../App.css";

const games = ["All Games", "eFootball", "EA FC", "PUBG", "Call of Duty"];

function Dashboard() {
    const navigate = useNavigate();

    const [activeGame, setActiveGame] = useState("All Games");
    const [showAuthPrompt, setShowAuthPrompt] = useState(false);
    const [creating, setCreating] = useState(false);

    const {
        challenges,
        loadingChallenges,
        error,
    } = useChallenges();

    const { user } = useAuth();

    const openChallenges = challenges.filter(
        challenge => challenge.status === "Open"
    );

    const handleCreateClick = () => {
        if (!user) {
            setShowAuthPrompt(true);
            return;
        }

        navigate("/create-challenge");
    };

    const filteredChallenges = (
        activeGame === "All Games"
            ? openChallenges
            : openChallenges.filter(
                challenge => challenge.game === activeGame
            )
    );

    return (
        <>
            <div className="welcome-row">
                <div>
                    <div className="eyebrow">
                        <span className="online-dot"></span> THE COMPETITION STARTS HERE
                    </div>
                    <h1>Play to <span className="green">win.</span></h1>
                    <p>Challenge players, prove your skills and climb the leaderboard.</p>
                </div>

                <button className="primary-button" onClick={handleCreateClick}>
                    + Create challenge
                </button>
            </div>

            <div className="hero">
                <div className="hero-content">
                    <div className="hero-tag">YOUR NEXT MATCH AWAITS</div>
                    <h2>Think you're<br />the <span>best?</span></h2>
                    <p>Find an opponent. Enter the arena. Prove it.</p>

                    <button
                        className="hero-button"
                        onClick={() =>
                            document.getElementById("challenges")?.scrollIntoView({
                                behavior: "smooth"
                            })
                        }
                    >
                        Explore challenges <span>→</span>
                    </button>
                </div>

                <div className="hero-art">
                    <div className="hero-circle"></div>
                    <div className="controller">🎮</div>
                    <div className="hero-caption">
                        01 <span>COMPETE WITHOUT LIMITS</span>
                    </div>
                </div>

                <div className="hero-number">GS / 001</div>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <span className="stat-icon">⚔</span>
                    <small>OPEN CHALLENGES</small>
                    <strong>{openChallenges.length.toString().padStart(2, "0")}</strong>
                    <span className="stat-note">Available matches</span>
                </div>

                <div className="stat-card">
                    <span className="stat-icon">🎮</span>
                    <small>SUPPORTED GAMES</small>
                    <strong>04</strong>
                    <span className="stat-note">Game categories</span>
                </div>

                <div className="stat-card">
                    <span className="stat-icon">🏆</span>
                    <small>YOUR WINS</small>
                    <strong>00</strong>
                    <span className="stat-note">Start your journey</span>
                </div>

                <div className="stat-card">
                    <span className="stat-icon">◇</span>
                    <small>DEMO BALANCE</small>
                    <strong>0 <small className="currency">CR</small></strong>
                    <span className="stat-note">Practice credits only</span>
                </div>
            </div>

            <section className="games-section">
                <div className="section-heading">
                    <div>
                        <div className="eyebrow">CHOOSE YOUR ARENA</div>
                        <h2>Browse games</h2>
                    </div>
                    <span className="section-count">04 GAMES</span>
                </div>

                <div className="game-grid">
                    <button className="game-card football" onClick={() => {
                        setActiveGame("eFootball");
                        document.getElementById("challenges")?.scrollIntoView({ behavior: "smooth" });
                    }}>
                        <span className="game-symbol">⚽</span>
                        <span className="game-info"><strong>eFootball</strong><small>Football competition</small></span>
                        <span className="game-arrow">↗</span>
                    </button>

                    <button className="game-card fc" onClick={() => {
                        setActiveGame("EA FC");
                        document.getElementById("challenges")?.scrollIntoView({ behavior: "smooth" });
                    }}>
                        <span className="game-symbol">🏆</span>
                        <span className="game-info"><strong>EA SPORTS FC</strong><small>Football competition</small></span>
                        <span className="game-arrow">↗</span>
                    </button>

                    <button className="game-card pubg" onClick={() => {
                        setActiveGame("PUBG");
                        document.getElementById("challenges")?.scrollIntoView({ behavior: "smooth" });
                    }}>
                        <span className="game-symbol">🎯</span>
                        <span className="game-info"><strong>PUBG</strong><small>Battle competition</small></span>
                        <span className="game-arrow">↗</span>
                    </button>

                    <button className="game-card cod" onClick={() => {
                        setActiveGame("Call of Duty");
                        document.getElementById("challenges")?.scrollIntoView({ behavior: "smooth" });
                    }}>
                        <span className="game-symbol">🛡️</span>
                        <span className="game-info"><strong>CALL OF DUTY</strong><small>Combat competition</small></span>
                        <span className="game-arrow">↗</span>
                    </button>
                </div>
            </section>

            <section className="challenges-section" id="challenges">
                <div className="section-heading">
                    <div>
                        <div className="eyebrow">FIND YOUR OPPONENT</div>
                        <h2>Open challenges</h2>
                    </div>

                    <button className="text-button" onClick={() => setActiveGame("All Games")}>
                        View all →
                    </button>
                </div>

                <div className="filters">
                    {games.map((game) => (
                        <button
                            key={game}
                            className={activeGame === game ? "filter active-filter" : "filter"}
                            onClick={() => setActiveGame(game)}
                        >
                            {game}
                        </button>
                    ))}
                </div>

                <div className="challenge-list">
                    {loadingChallenges ? (
                        <div className="empty-state">
                            Loading challenges...
                        </div>
                    ) : error ? (
                        <div className="empty-state">
                            Could not load challenges: {error}
                        </div>
                    ) : filteredChallenges.length === 0 ? (
                        <div className="empty-state">
                            No challenges found. Try another game or create one!
                        </div>
                    ) : (
                        filteredChallenges.map((challenge) => (

                            <div className="challenge-row" key={challenge.id}>
                                <div className="challenge-player">
                                    <div className="player-avatar">
                                        {(challenge.player || "P").charAt(0).toUpperCase()}
                                    </div>

                                    <div>
                                        <strong>{challenge.player}</strong>
                                        <small>GameStake player</small>
                                    </div>
                                </div>

                                <div className="challenge-game">
                                    <small>GAME</small>
                                    <strong>{challenge.game}</strong>
                                </div>

                                <div className="challenge-game">
                                    <small>CREATOR'S TEAM</small>
                                    <strong>{challenge.creatorTeam || "Not provided"}</strong>
                                </div>

                                <div className="challenge-game">
                                    <small>MATCH DATE</small>
                                    <strong>
                                        {challenge.matchScheduledAt
                                            ? new Date(challenge.matchScheduledAt).toLocaleDateString("en-KE")
                                            : "Not set"}
                                    </strong>
                                </div>

                                <div className="challenge-game">
                                    <small>MATCH TIME</small>
                                    <strong>
                                        {challenge.matchScheduledAt
                                            ? new Date(challenge.matchScheduledAt).toLocaleTimeString("en-KE", {
                                                hour: "numeric",
                                                minute: "2-digit",
                                                hour12: true
                                            })
                                            : "Not set"}
                                    </strong>
                                </div>

                                <div className="challenge-entry">
                                    <small>ENTRY</small>
                                    <strong>{challenge.amount} CR</strong>
                                </div>

                                <div className="challenge-prize">
                                    <small>PRIZE POOL</small>
                                    <strong>{challenge.amount * 2} CR</strong>
                                </div>

                                <button
                                    className="join-button"
                                    onClick={() => {
                                        if (!user) {
                                            setShowAuthPrompt(true);
                                        } else {
                                            navigate(`/challenges/${challenge.id}`);
                                        }
                                    }}
                                >
                                    View match →
                                </button>
                            </div>

                        ))
                    )}
                </div>

                <p className="demo-notice">
                    DEMO MODE · Credits have no monetary value. No real-money deposits or payouts are enabled.
                </p>
            </section>

            <footer>
                © 2026 GAMESTAKE <span>BUILT FOR COMPETITORS.</span>
            </footer>

            {showAuthPrompt && (
                <div className="modal-backdrop" onClick={() => setShowAuthPrompt(false)}>
                    <div
                        className="challenge-modal"
                        onClick={(e) => e.stopPropagation()}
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
                            You need a GameStake account to create challenges
                            or view challenge details. Sign in or register to continue.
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
        </>
    );
}

export default Dashboard;
