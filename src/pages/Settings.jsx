
import React, { useEffect, useState } from "react";
import "../styles/Pages.css";

const defaultSettings = {
    notifications: true,
    matchAlerts: true,
    publicProfile: true,
    soundEffects: false,
};

function Settings() {
    const [settings, setSettings] = useState(() => {
        const saved = localStorage.getItem("gamestake_settings");

        return saved ? JSON.parse(saved) : defaultSettings;
    });

    const [saved, setSaved] = useState(false);

    const handleChange = (event) => {
        const { name, checked } = event.target;

        setSettings((previous) => ({
            ...previous,
            [name]: checked,
        }));

        setSaved(false);
    };

    const handleSave = () => {
        localStorage.setItem(
            "gamestake_settings",
            JSON.stringify(settings)
        );

        setSaved(true);
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1>Settings</h1>
                    <p>Customise your GameStake experience.</p>
                </div>
            </div>

            <div className="challenge-card">
                <div style={{ width: "100%" }}>
                    <h3>Notifications</h3>

                    <label>
                        <input
                            type="checkbox"
                            name="notifications"
                            checked={settings.notifications}
                            onChange={handleChange}
                        />
                        General notifications
                    </label>

                    <br />

                    <label>
                        <input
                            type="checkbox"
                            name="matchAlerts"
                            checked={settings.matchAlerts}
                            onChange={handleChange}
                        />
                        Match alerts
                    </label>

                    <hr />

                    <h3>Privacy</h3>

                    <label>
                        <input
                            type="checkbox"
                            name="publicProfile"
                            checked={settings.publicProfile}
                            onChange={handleChange}
                        />
                        Make my profile public
                    </label>

                    <hr />

                    <h3>Experience</h3>

                    <label>
                        <input
                            type="checkbox"
                            name="soundEffects"
                            checked={settings.soundEffects}
                            onChange={handleChange}
                        />
                        Enable sound effects
                    </label>

                    <br /><br />

                    <button type="button" onClick={handleSave}>
                        Save Settings
                    </button>

                    {saved && <p>Settings saved successfully!</p>}
                </div>
            </div>
        </div>
    );
}

export default Settings;
