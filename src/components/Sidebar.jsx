
import React from "react";
import "../styles/Sidebar.css";
import { useLocation, useNavigate } from "react-router-dom";

function Sidebar({ user }) {
    const navigate = useNavigate();
    const location = useLocation();

    const menu = [
        { name: "Dashboard", path: "/dashboard", icon: "◈" },
        { name: "Challenges", path: "/challenges", icon: "⚔" },
        { name: "My Matches", path: "/matches", icon: "▣" },
        { name: "Match History", path: "/match-history", icon: "◷" },
        { name: "Leaderboard", path: "/leaderboard", icon: "♛" },
    ];

    const account = [
        { name: "My Wallet", path: "/wallet", icon: "◇" },
        { name: "Profile", path: "/profile", icon: "◉" },
        { name: "Settings", path: "/settings", icon: "⚙" },
    ];

    return (
        <aside className="sidebar">
            <div className="brand">
                <div className="brand-icon">G</div>
                <span>GAME<span className="green">STAKE</span></span>
            </div>

            <div className="menu-label">MENU</div>

            {menu.map(item => {
                if (item.path === "/matches" && !user) return null;

                return (
                    <button
                        key={item.path}
                        title={item.name}
                        aria-label={item.name}
                        className={`nav-item ${location.pathname === item.path ? "active" : ""
                            }`}
                        onClick={() => navigate(item.path)}
                    >
                        <span>{item.icon}</span>
                        {item.name}
                    </button>
                );
            })}

            {user && (
                <>
                    <div className="menu-label second-label">ACCOUNT</div>

                    {account.map(item => (
                        <button
                            key={item.path}
                            title={item.name}
                            aria-label={item.name}
                            className={`nav-item ${location.pathname === item.path ? "active" : ""
                                }`}
                            onClick={() => navigate(item.path)}
                        >
                            <span>{item.icon}</span>
                            {item.name}
                        </button>
                    ))}
                </>
            )}

            <div className="sidebar-bottom">
                <div className="online-dot"></div>
                <span>Platform online</span>
                <div className="version">v1.0</div>
            </div>
        </aside>
    );
}

export default Sidebar;
