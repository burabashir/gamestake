
import React, { useEffect, useState } from "react";
import "../styles/Pages.css";

const defaultProfile = {
    username: "GamePlayer",
    email: "player@example.com",
    country: "Kenya",
    favouriteGame: "eFootball",
    bio: "Competitive gamer.",
};

function Profile() {
    const [profile, setProfile] = useState(() => {
        const saved = localStorage.getItem("gamestake_profile");

        return saved ? JSON.parse(saved) : defaultProfile;
    });

    const [saved, setSaved] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setProfile((previous) => ({
            ...previous,
            [name]: value,
        }));

        setSaved(false);
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        localStorage.setItem(
            "gamestake_profile",
            JSON.stringify(profile)
        );

        setSaved(true);
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1>My Profile</h1>
                    <p>Manage your gaming identity.</p>
                </div>
            </div>

            <form className="challenge-card" onSubmit={handleSubmit}>
                <div style={{ width: "100%" }}>
                    <label>Username</label>
                    <input
                        name="username"
                        value={profile.username}
                        onChange={handleChange}
                    />

                    <label>Email</label>
                    <input
                        name="email"
                        type="email"
                        value={profile.email}
                        onChange={handleChange}
                    />

                    <label>Country</label>
                    <input
                        name="country"
                        value={profile.country}
                        onChange={handleChange}
                    />

                    <label>Favourite Game</label>
                    <select
                        name="favouriteGame"
                        value={profile.favouriteGame}
                        onChange={handleChange}
                    >
                        <option>eFootball</option>
                        <option>EA FC</option>
                        <option>PUBG</option>
                        <option>Call of Duty</option>
                    </select>

                    <label>Bio</label>
                    <textarea
                        name="bio"
                        value={profile.bio}
                        onChange={handleChange}
                    />

                    <button type="submit">Save Profile</button>

                    {saved && <p>Profile saved successfully!</p>}
                </div>
            </form>
        </div>
    );
}

export default Profile;
