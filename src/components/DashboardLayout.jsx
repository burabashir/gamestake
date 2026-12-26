
import React from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabaseClient";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import "../App.css";

function DashboardLayout() {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, loading } = useAuth();

    const menu = [
        { name: "Dashboard", path: "/dashboard" },
        { name: "Challenges", path: "/challenges" },
        { name: "My Matches", path: "/matches" },
        { name: "Match History", path: "/match-history" },
        { name: "Leaderboard", path: "/leaderboard" },
    ];

    const account = [
        { name: "My Wallet", path: "/wallet" },
        { name: "Profile", path: "/profile" },
        { name: "Settings", path: "/settings" },
    ];

    const activePage =
        [...menu, ...account].find(
            item => item.path === location.pathname
        )?.name || "Dashboard";

    async function handleLogout() {
        const { error } = await supabase.auth.signOut();

        if (error) {
            alert(error.message);
            return;
        }

        navigate("/login", { replace: true });
    }

    return (
        <div className="app">
            <Sidebar user={user} />

            <main className="main">
                <Navbar
                    activePage={activePage}
                    user={user}
                    loading={loading}
                    onLogout={handleLogout}
                />

                <section className="content">
                    <Outlet />
                </section>
            </main>
        </div>
    );
}

export default DashboardLayout;
