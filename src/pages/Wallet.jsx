
import React, { useEffect, useState } from "react";
import "../styles/Pages.css";

function Wallet() {
    const [balance, setBalance] = useState(() => {
        const saved = localStorage.getItem("gamestake_balance");
        return saved !== null ? Number(saved) : 1000;
    });

    const [transactions, setTransactions] = useState(() => {
        const saved = localStorage.getItem("gamestake_transactions");

        return saved
            ? JSON.parse(saved)
            : [
                {
                    id: 1,
                    type: "Welcome Bonus",
                    amount: 1000,
                    date: "23 Dec 2026",
                },
            ];
    });

    useEffect(() => {
        localStorage.setItem("gamestake_balance", balance);
        localStorage.setItem(
            "gamestake_transactions",
            JSON.stringify(transactions)
        );
    }, [balance, transactions]);

    const addDemoCredits = () => {
        setBalance((previous) => previous + 500);

        setTransactions((previous) => [
            {
                id: Date.now(),
                type: "Demo Credits Added",
                amount: 500,
                date: new Date().toLocaleDateString(),
            },
            ...previous,
        ]);

        alert("500 demo credits added!");
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1>My Wallet</h1>
                    <p>Manage your GameStake demo credits.</p>
                </div>
            </div>

            <div className="challenge-card">
                <div>
                    <p>Available Demo Balance</p>
                    <h1>KSh {balance.toLocaleString()}</h1>
                    <p>Demo credits only — no cash value.</p>
                </div>

                <button type="button" onClick={addDemoCredits}>
                    Add Demo Credits
                </button>
            </div>

            <h2>Transaction History</h2>

            <div className="challenge-list">
                {transactions.map((transaction) => (
                    <div className="challenge-card" key={transaction.id}>
                        <div>
                            <h3>{transaction.type}</h3>
                            <p>{transaction.date}</p>
                        </div>

                        <h3>+ KSh {transaction.amount}</h3>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Wallet;
