
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useChallenges } from "../context/ChallengeContext";
import "../styles/Pages.css";

const games = ["eFootball", "EA FC", "PUBG", "Call of Duty"];

function CreateChallenge() {
    const navigate = useNavigate();
    const { addChallenge } = useChallenges();

    const [game, setGame] = useState("eFootball");
    const [amount, setAmount] = useState("100");
    const [teamName, setTeamName] = useState("");
    const [matchDate, setMatchDate] = useState("");
    const [matchTime, setMatchTime] = useState("");
    const [creating, setCreating] = useState(false);

    const today = new Date();
    const minimumDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
    ].join("-");

    async function handleSubmit(e) {
        e.preventDefault();

        if (!teamName.trim() || !matchDate || !matchTime) {
            alert("Please fill in all match details.");
            return;
        }

        if (Number(amount) < 10 || Number(amount) > 10000) {
            alert("Entry amount must be between 10 and 10,000 credits.");
            return;
        }

        setCreating(true);

        try {
            const result = await addChallenge({
                game,
                amount,
                creatorTeam: teamName,
                matchDate,
                matchTime,
            });

            if (!result.success) {
                alert(result.message);
                return;
            }

            alert("Challenge published successfully!");
            navigate("/challenges");
        } catch (error) {
            alert(error.message || "Could not create challenge.");
        } finally {
            setCreating(false);
        }
    }

    return (
        <div className="page-container">
            <div className="eyebrow">ENTER THE ARENA</div>
            <h1>Create a challenge</h1>
            <p>
                Set your game, team and match schedule.
                Other players will see these details before joining.
            </p>

            <form className="challenge-modal create-challenge-form" onSubmit={handleSubmit}>
                <label>Game</label>
                <select value={game} onChange={(e) => setGame(e.target.value)}>
                    {games.map((item) => (
                        <option key={item} value={item}>{item}</option>
                    ))}
                </select>

                <label>Entry amount (demo credits)</label>
                <input
                    type="number"
                    min="10"
                    max="10000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                />

                <label>Your team name</label>
                <input
                    type="text"
                    placeholder="Enter your team name"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    maxLength={50}
                    required
                />

                <label>Match date</label>
                <input
                    type="date"
                    min={minimumDate}
                    value={matchDate}
                    onChange={(e) => setMatchDate(e.target.value)}
                    required
                />

                <label>Match time</label>
                <input
                    type="time"
                    value={matchTime}
                    onChange={(e) => setMatchTime(e.target.value)}
                    required
                />

                <div className="prize-preview">
                    <span>Total demo prize pool</span>
                    <strong>{Number(amount) * 2} CR</strong>
                </div>

                <button
                    className="primary-button modal-submit"
                    type="submit"
                    disabled={creating}
                >
                    {creating ? "Publishing..." : "Publish challenge →"}
                </button>

                <small className="modal-note">
                    Demo credits only. No real-money wagering.
                </small>
            </form>
        </div>
    );
}

export default CreateChallenge;
