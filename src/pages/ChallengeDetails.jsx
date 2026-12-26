
import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useChallenges } from "../context/ChallengeContext";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabaseClient";
import ChallengeChat from "../components/ChallengeChat";
import "../styles/Pages.css";
import "../styles/ChallengeDetails.css";

function ChallengeDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const {
        challenges,
        joinChallenge,
        requestMatchExtension,
        loadingChallenges,
    } = useChallenges();

    const { user, loading } = useAuth();

    const [joining, setJoining] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [showJoinForm, setShowJoinForm] = useState(false);
    const [opponentTeam, setOpponentTeam] = useState("");
    const [screenshot, setScreenshot] = useState(null);
    const [analysisResult, setAnalysisResult] = useState(null);

    const challenge = challenges.find(
        (item) => item.id === Number(id)
    );

    if (loading || loadingChallenges) {
        return (
            <div className="page-container">
                <div className="details-loading">
                    <div className="details-loader"></div>
                    <p>Loading match details...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="page-container">
                <div className="details-empty">
                    <h2>Account required</h2>
                    <p>You must sign in to view and join challenges.</p>
                    <button
                        className="details-primary-button"
                        onClick={() => navigate("/login")}
                    >
                        Sign In
                    </button>
                    <button
                        className="details-secondary-button"
                        onClick={() => navigate("/register")}
                    >
                        Register
                    </button>
                </div>
            </div>
        );
    }

    if (!challenge) {
        return (
            <div className="page-container">
                <div className="details-empty">
                    <h2>Challenge not found</h2>
                    <button
                        className="details-primary-button"
                        onClick={() => navigate("/challenges")}
                    >
                        Back to Challenges
                    </button>
                </div>
            </div>
        );
    }

    const isCreator = challenge.creatorId === user.id;
    const isOpponent = challenge.opponentId === user.id;
    const isMatched = challenge.status === "Matched";
    const isParticipant = isCreator || isOpponent;

    const hasSubmittedScreenshot = Boolean(
        challenge.winnerId ||
        challenge.resultAnalysisStatus === "Verified" ||
        challenge.resultAnalysisStatus === "Processing"
    );

    const formattedDate = challenge.matchScheduledAt
        ? new Date(challenge.matchScheduledAt).toLocaleDateString("en-KE", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
        })
        : "Not available";

    const formattedTime = challenge.matchScheduledAt
        ? new Date(challenge.matchScheduledAt).toLocaleTimeString("en-KE", {
            hour: "2-digit",
            minute: "2-digit",
        })
        : "Not available";

    async function handleJoin(e) {
        e.preventDefault();

        if (!opponentTeam.trim()) {
            alert("Please enter your team name.");
            return;
        }

        const confirmed = window.confirm(
            "By joining, you accept the displayed match date, time and entry amount. Continue?"
        );

        if (!confirmed) return;

        setJoining(true);

        try {
            const result = await joinChallenge(
                challenge.id,
                opponentTeam.trim()
            );

            if (!result.success) {
                alert(result.message || "Could not join challenge.");
                return;
            }

            alert(result.message);
            setShowJoinForm(false);
            setOpponentTeam("");
        } catch (error) {
            alert(error.message || "Could not join challenge.");
        } finally {
            setJoining(false);
        }
    }

    async function handleScreenshotSubmit(e) {
        e.preventDefault();

        if (!screenshot) {
            alert("Please select your match screenshot.");
            return;
        }

        if (!screenshot.type.startsWith("image/")) {
            alert("Please select an image file.");
            return;
        }

        if (screenshot.size > 5 * 1024 * 1024) {
            alert("Screenshot must not exceed 5 MB.");
            return;
        }

        const confirmed = window.confirm(
            "Submit this screenshot for automatic match-result analysis?"
        );

        if (!confirmed) return;

        setSubmitting(true);
        setAnalysisResult(null);

        try {
            const safeName = screenshot.name.replace(
                /[^a-zA-Z0-9._-]/g,
                "_"
            );

            const storagePath =
                `${challenge.id}/${user.id}-${Date.now()}-${safeName}`;

            const { error: uploadError } = await supabase.storage
                .from("match-screenshot")
                .upload(storagePath, screenshot, {
                    contentType: screenshot.type,
                    upsert: false,
                });

            if (uploadError) {
                throw uploadError;
            }

            const { data, error: functionError } =
                await supabase.functions.invoke(
                    "analyse-match-result",
                    {
                        body: {
                            challengeId: challenge.id,
                            storagePath,
                        },
                    }
                );

            if (functionError) {
                throw functionError;
            }

            if (!data || !data.success) {
                throw new Error(
                    data?.error || "Screenshot analysis could not be completed."
                );
            }

            setAnalysisResult(data);
            setScreenshot(null);

            alert(data.message || "Screenshot analysis completed.");
        } catch (error) {
            console.error("Screenshot submission error:", error);

            alert(
                error.message ||
                "Could not submit screenshot. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    }

    const resultStatus =
        challenge.resultAnalysisStatus || analysisResult?.status;

    return (
        <div className="page-container modern-details-page">

            <button
                className="details-back-button"
                type="button"
                onClick={() => navigate("/challenges")}
            >
                <span>←</span> Back to Challenges
            </button>

            <div className="details-hero">
                <div>
                    <span className="details-eyebrow">
                        GAMESTAKE MATCH CENTRE
                    </span>

                    <h1>{challenge.game} Match</h1>

                    <p>
                        Created by {challenge.player || "Player"}
                    </p>
                </div>

                <span className={`details-status ${isMatched ? "matched" : "open"
                    }`}>
                    <span>●</span> {challenge.status}
                </span>
            </div>

            <div className="details-overview">
                <div className="overview-item">
                    <span>ENTRY AMOUNT</span>
                    <strong>KSh {challenge.amount}</strong>
                </div>

                <div className="overview-item">
                    <span>TOTAL PRIZE POOL</span>
                    <strong className="overview-prize">
                        KSh {Number(challenge.amount) * 2}
                    </strong>
                </div>

                <div className="overview-item">
                    <span>YOUR ROLE</span>
                    <strong>
                        {isCreator
                            ? "Creator"
                            : isOpponent
                                ? "Opponent"
                                : "Visitor"}
                    </strong>
                </div>
            </div>

            <section className="details-section">
                <div className="details-section-heading">
                    <div>
                        <span className="details-eyebrow">COMPETITION</span>
                        <h2>Match Details</h2>
                    </div>
                </div>

                <div className="details-versus">
                    <div className="details-player">
                        <div className="details-player-icon">1</div>
                        <span>CHALLENGE CREATOR</span>
                        <h3>{challenge.player || "Player"}</h3>
                        <p>{challenge.creatorTeam || "Team not provided"}</p>
                    </div>

                    <div className="details-versus-label">VS</div>

                    <div className="details-player">
                        <div className="details-player-icon opponent-icon">2</div>
                        <span>OPPONENT</span>
                        <h3>{challenge.opponent || "Waiting for player"}</h3>
                        <p>
                            {isMatched
                                ? challenge.opponentTeam || "Team not provided"
                                : "Waiting to join"}
                        </p>
                    </div>
                </div>

                <div className="details-schedule-grid">
                    <div className="details-schedule-item">
                        <span>MATCH DATE</span>
                        <strong>{formattedDate}</strong>
                    </div>

                    <div className="details-schedule-item">
                        <span>MATCH TIME</span>
                        <strong>{formattedTime}</strong>
                    </div>

                    <div className="details-schedule-item">
                        <span>DETAILS STATUS</span>
                        <strong>
                            {challenge.detailsLocked ? "Locked" : "Not locked"}
                        </strong>
                    </div>
                </div>
            </section>

            {challenge.status === "Open" && !isCreator && (
                <section className="details-action-panel">
                    <span className="details-eyebrow">JOIN THE COMPETITION</span>
                    <h2>Ready to play?</h2>

                    {!showJoinForm ? (
                        <>
                            <p>
                                Enter your team name and join this challenge.
                                By joining, you accept the displayed match
                                schedule and entry amount.
                            </p>

                            <button
                                className="details-primary-button"
                                type="button"
                                onClick={() => setShowJoinForm(true)}
                            >
                                Join Challenge <span>→</span>
                            </button>
                        </>
                    ) : (
                        <form
                            className="details-form"
                            onSubmit={handleJoin}
                        >
                            <label htmlFor="opponent-team">
                                Your eFootball team name
                            </label>

                            <input
                                id="opponent-team"
                                type="text"
                                placeholder="Enter your team name"
                                value={opponentTeam}
                                onChange={(e) => setOpponentTeam(e.target.value)}
                                maxLength={50}
                                required
                            />

                            <div className="details-form-actions">
                                <button
                                    className="details-primary-button"
                                    type="submit"
                                    disabled={joining}
                                >
                                    {joining ? "Joining..." : "Confirm and Join"}
                                </button>

                                <button
                                    className="details-secondary-button"
                                    type="button"
                                    onClick={() => {
                                        setShowJoinForm(false);
                                        setOpponentTeam("");
                                    }}
                                    disabled={joining}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}
                </section>
            )}

            {challenge.status === "Open" && isCreator && (
                <section className="details-waiting-panel">
                    <div className="details-waiting-icon">⌛</div>
                    <div>
                        <h3>Waiting for an opponent</h3>
                        <p>
                            Your challenge is published. Another player can
                            join using the match details above.
                        </p>
                    </div>
                </section>
            )}

            {isMatched && isParticipant && (
                <>
                    <section className="details-section result-section">
                        <div className="details-section-heading">
                            <div>
                                <span className="details-eyebrow">AFTER THE GAME</span>
                                <h2>Match Result</h2>
                            </div>

                            {resultStatus && (
                                <span className={`result-status-badge ${resultStatus.toLowerCase()
                                    }`}>
                                    {resultStatus}
                                </span>
                            )}
                        </div>

                        {challenge.game === "eFootball" ? (
                            hasSubmittedScreenshot ? (
                                <div className="result-info-panel">
                                    <div className="result-info-icon">✓</div>
                                    <div>
                                        <h3>
                                            {challenge.winnerId
                                                ? "Match result permanently verified"
                                                : challenge.resultAnalysisStatus === "Processing"
                                                    ? "Screenshot is being analysed"
                                                    : "Screenshot submitted"}
                                        </h3>

                                        <p>
                                            {challenge.winnerId
                                                ? "A winner has been declared. Neither player can submit another screenshot."
                                                : "Check the analysis status below."}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="screenshot-upload-panel">
                                    <div className="upload-icon">↑</div>
                                    <h3>Upload your match screenshot</h3>
                                    <p>
                                        After playing, submit a clear screenshot
                                        showing both team names and the final score.
                                    </p>

                                    <form
                                        className="details-form"
                                        onSubmit={handleScreenshotSubmit}
                                    >
                                        <label htmlFor="match-screenshot">
                                            Select match screenshot
                                        </label>

                                        <input
                                            id="match-screenshot"
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) =>
                                                setScreenshot(
                                                    e.target.files?.[0] || null
                                                )
                                            }
                                            disabled={submitting}
                                            required
                                        />

                                        {screenshot && (
                                            <p className="selected-file">
                                                Selected: {screenshot.name}
                                            </p>
                                        )}

                                        <button
                                            className="details-primary-button upload-submit"
                                            type="submit"
                                            disabled={submitting || !screenshot}
                                        >
                                            {submitting
                                                ? "Uploading and analysing..."
                                                : "Submit Match Screenshot"}
                                        </button>

                                        <small>
                                            Image files only. Maximum size: 5 MB.
                                        </small>
                                    </form>
                                </div>
                            )
                        ) : (
                            <div className="result-info-panel">
                                <div>
                                    <h3>Automatic analysis unavailable</h3>
                                    <p>
                                        Automatic screenshot analysis is currently
                                        available for eFootball only.
                                    </p>
                                </div>
                            </div>
                        )}

                        {(analysisResult || challenge.resultAnalysisStatus) && (
                            <div className="analysis-result-panel">
                                <h3>Analysis Report</h3>

                                <p>
                                    <strong>Status:</strong>{" "}
                                    {resultStatus || "Pending"}
                                </p>

                                {(resultStatus === "Processing") && (
                                    <p>
                                        Your screenshot is being analysed.
                                        Please wait.
                                    </p>
                                )}

                                {resultStatus === "Verified" && (
                                    <>
                                        <div className="verified-scores">
                                            <div>
                                                <span>CREATOR'S SCORE</span>
                                                <strong>
                                                    {challenge.detectedCreatorScore ??
                                                        analysisResult?.creatorScore}
                                                </strong>
                                            </div>

                                            <div>
                                                <span>OPPONENT'S SCORE</span>
                                                <strong>
                                                    {challenge.detectedOpponentScore ??
                                                        analysisResult?.opponentScore}
                                                </strong>
                                            </div>
                                        </div>

                                        <p>
                                            <strong>Winner:</strong>{" "}
                                            {(challenge.winnerId ||
                                                analysisResult?.winnerId) ===
                                                challenge.creatorId
                                                ? challenge.player
                                                : challenge.opponent}
                                        </p>
                                    </>
                                )}

                                {resultStatus === "NeedsReview" && (
                                    <p>
                                        The screenshot could not be automatically
                                        verified. No winner has been confirmed.
                                    </p>
                                )}
                            </div>
                        )}
                    </section>

                    <section className="details-chat-section">
                        <div className="details-section-heading">
                            <div>
                                <span className="details-eyebrow">COMMUNICATION</span>
                                <h2>Match Chat</h2>
                            </div>
                        </div>

                        <ChallengeChat challengeId={challenge.id} />
                    </section>
                </>
            )}

            {isMatched && !isParticipant && (
                <div className="details-waiting-panel">
                    <h3>This match is no longer available.</h3>
                </div>
            )}

            <p className="details-demo-notice">
                This is a demo challenge. No real money is being collected or paid.
            </p>
        </div>
    );
}

export default ChallengeDetails;
