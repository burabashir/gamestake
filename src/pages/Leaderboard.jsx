
import React from "react";
import "../styles/Pages.css";

const players = [
    {
        id: 1,
        name: "ProGamer",
        game: "eFootball",
        wins: 28,
        losses: 4,
        points: 840,
    },
    {
        id: 2,
        name: "KingFIFA",
        game: "EA FC",
        wins: 24,
        losses: 6,
        points: 720,
    },
    {
        id: 3,
        name: "ShadowX",
        game: "PUBG",
        wins: 20,
        losses: 8,
        points: 600,
    },
    {
        id: 4,
        name: "NinjaPlay",
        game: "Call of Duty",
        wins: 17,
        losses: 9,
        points: 510,
    },
];

function Leaderboard() {
    const rankedPlayers = [...players].sort(
        (a, b) => b.points - a.points
    );

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1>Leaderboard</h1>
                    <p>See the top players competing on GameStake.</p>
                </div>
            </div>

            <div className="challenge-list">
                {rankedPlayers.map((player, index) => (
                    <div className="challenge-card" key={player.id}>
                        <div>
                            <h2>#{index + 1}</h2>
                            <h3>{player.name}</h3>
                            <p>{player.game}</p>
                        </div>

                        <div>
                            <p>Wins: {player.wins}</p>
                            <p>Losses: {player.losses}</p>
                            <h3>{player.points} points</h3>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Leaderboard;
