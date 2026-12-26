
import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Navbar.css";

function Navbar({ activePage, user, loading, onLogout }) {
    const navigate = useNavigate();

    const username =
        user?.user_metadata?.username ||
        user?.email?.split("@")[0] ||
        "Player";

    return (
        <header className="topbar">
            <div className="breadcrumb">
                GAMESTAKE <span>/</span> {activePage.toUpperCase()}
            </div>

            <div className="top-actions">
                {loading ? (
                    <div className="user-profile">
                        <strong>Loading account...</strong>
                    </div>
                ) : user ? (
                    <div className="user-profile">
                        <div className="avatar">
                            {username.charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <strong>{username}</strong>
                            <small>{user.email}</small>
                        </div>

                        <button
                            onClick={onLogout}
                            style={{
                                marginLeft: "16px",
                                padding: "9px 14px",
                                borderRadius: "6px",
                                border: "1px solid #444",
                                background: "transparent",
                                color: "white",
                                cursor: "pointer"
                            }}
                        >
                            Logout
                        </button>
                    </div>
                ) : (
                    <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px"
                    }}>
                        <div className="user-profile">
                            <div className="avatar">G</div>
                            <div>
                                <strong>Guest Mode</strong>
                                <small>Browsing GameStake</small>
                            </div>
                        </div>

                        <button
                            className="text-button"
                            onClick={() => navigate("/login")}
                        >
                            Sign In
                        </button>

                        <button
                            className="primary-button"
                            onClick={() => navigate("/register")}
                        >
                            Register
                        </button>
                    </div>
                )}
            </div>
        </header>
    );
}

export default Navbar;
