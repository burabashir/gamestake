
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useChallenges } from "../context/ChallengeContext";
import { useAuth } from "../context/AuthContext";
import "../styles/Pages.css";

function MyMatches() {
    const navigate = useNavigate();

    const {
        challenges,
        loadingChallenges,
        error,
        requestMatchExtension,
    } = useChallenges();

    const { user } = useAuth();
    const [submittingId, setSubmittingId] = useState(null);

    const myMatches = challenges.filter(
        (challenge) =>
            challenge.status === "Matched" &&
            !challenge.winnerId &&
            challenge.resultAnalysisStatus !== "Verified" &&
            (challenge.creatorId === user?.id ||
                challenge.opponentId === user?.id)
    );

    async function handleExtension(match) {
        setSubmittingId(match.id);

        try {
            const result = await requestMatchExtension(match.id);

            if (!result.success) {
                alert(result.message || "Could not process extension.");
                return;
            }

            alert(result.message);
        } catch (error) {
            alert(error.message || "Something went wrong.");
        } finally {
            setSubmittingId(null);
        }
    }

    if (loadingChallenges) {
        return (
            <div className="page-container">
                <p>Loading your matches...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="page-container">
                <p>Error loading matches: {error}</p>
            </div>
        );
    }

    return (
        <div className="page-container matches-page">
            <div className="page-header">
                <div>
                    <h1>My Matches</h1>
                    <p>Manage your active competitions and track your upcoming games.</p>
                </div>

                <div className="matches-total">
                    <span>ACTIVE MATCHES</span>
                    <strong>{myMatches.length} / 3</strong>
                </div>
            </div>

            {myMatches.length === 0 ? (
                <div className="matches-empty">
                    <div className="matches-empty-icon">⚔</div>
                    <h2>No active matches</h2>
                    <p>Your joined and accepted matches will appear here.</p>
                    <button
                        type="button"
                        onClick={() => navigate("/challenges")}
                    >
                        Explore Challenges
                    </button>
                </div>
            ) : (
                <div className="modern-matches-list">
                    {myMatches.map((match, index) => {
                        const isCreator = match.creatorId === user?.id;

                        const opponentName = isCreator
                            ? match.opponent
                            : match.player;

                        const myTeam = isCreator
                            ? match.creatorTeam
                            : match.opponentTeam;

                        const opponentTeam = isCreator
                            ? match.opponentTeam
                            : match.creatorTeam;

                        const myApproved = isCreator
                            ? match.creatorExtensionApproved
                            : match.opponentExtensionApproved;

                        const opponentApproved = isCreator
                            ? match.opponentExtensionApproved
                            : match.creatorExtensionApproved;

                        const someoneRequested = myApproved || opponentApproved;

                        return (
                            <div className="modern-match-card" key={match.id}>
                                <div className="modern-match-top">
                                    <div>
                                        <span className="match-number">
                                            MATCH #{index + 1}
                                        </span>
                                        <h2>{match.game}</h2>
                                        <p>Against {opponentName || "Player"}</p>
                                    </div>

                                    <span className="match-active-badge">
                                        ● ACTIVE
                                    </span>
                                </div>

                                <div className="match-teams-section">
                                    <div className="match-team">
                                        <span>YOUR TEAM</span>
                                        <h3>{myTeam || "Not provided"}</h3>
                                        <small>{isCreator ? "Creator" : "Opponent"}</small>
                                    </div>

                                    <div className="match-versus">VS</div>

                                    <div className="match-team opponent">
                                        <span>OPPONENT'S TEAM</span>
                                        <h3>{opponentTeam || "Not provided"}</h3>
                                        <small>{opponentName || "Opponent"}</small>
                                    </div>
                                </div>

                                <div className="match-info-grid">
                                    <div className="match-info-box">
                                        <span>MATCH DATE & TIME</span>
                                        <strong>
                                            {match.matchScheduledAt
                                                ? new Date(match.matchScheduledAt).toLocaleString("en-KE", {
                                                    day: "numeric",
                                                    month: "short",
                                                    year: "numeric",
                                                    hour: "numeric",
                                                    minute: "2-digit",
                                                })
                                                : "Not available"}
                                        </strong>
                                    </div>

                                    <div className="match-info-box">
                                        <span>ENTRY AMOUNT</span>
                                        <strong>KSh {match.amount}</strong>
                                    </div>

                                    <div className="match-info-box prize">
                                        <span>PRIZE POOL</span>
                                        <strong>KSh {Number(match.amount) * 2}</strong>
                                    </div>
                                </div>

                                <div className="match-extension-section">
                                    <div className="extension-heading">
                                        <div>
                                            <h3>30-Minute Extension</h3>
                                            <p>Both players must approve to extend the deadline.</p>
                                        </div>

                                        {match.extensionUsed && (
                                            <span className="extension-used">
                                                USED
                                            </span>
                                        )}
                                    </div>

                                    {!match.extensionUsed && (
                                        <>
                                            <div className="extension-approvals">
                                                <span className={myApproved ? "approved" : ""}>
                                                    {myApproved ? "✓" : "○"} Your approval
                                                </span>

                                                <span className={opponentApproved ? "approved" : ""}>
                                                    {opponentApproved ? "✓" : "○"} Opponent's approval
                                                </span>
                                            </div>

                                            {!someoneRequested && (
                                                <button
                                                    className="extension-button"
                                                    type="button"
                                                    disabled={submittingId === match.id}
                                                    onClick={() => handleExtension(match)}
                                                >
                                                    {submittingId === match.id
                                                        ? "Sending..."
                                                        : "Request Extension"}
                                                </button>
                                            )}

                                            {someoneRequested && !myApproved && (
                                                <button
                                                    className="extension-button approve"
                                                    type="button"
                                                    disabled={submittingId === match.id}
                                                    onClick={() => handleExtension(match)}
                                                >
                                                    {submittingId === match.id
                                                        ? "Approving..."
                                                        : "Approve Extension"}
                                                </button>
                                            )}

                                            {myApproved && !opponentApproved && (
                                                <p className="extension-waiting">
                                                    Waiting for your opponent's approval.
                                                </p>
                                            )}

                                            {myApproved && opponentApproved && (
                                                <p className="extension-waiting">
                                                    Both players approved. Extension is being processed.
                                                </p>
                                            )}
                                        </>
                                    )}

                                    {match.extensionUsed && (
                                        <p className="extension-waiting">
                                            The extension has already been used.
                                        </p>
                                    )}

                                    <div className="match-deadline">
                                        <span>SCREENSHOT DEADLINE</span>
                                        <strong>
                                            {match.matchDeadline
                                                ? new Date(match.matchDeadline).toLocaleString("en-KE")
                                                : "Not available"}
                                        </strong>
                                    </div>
                                </div>

                                <button
                                    className="view-match-button"
                                    type="button"
                                    onClick={() => navigate(`/challenges/${match.id}`)}
                                >
                                    View Match Details <span>→</span>
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default MyMatches;
