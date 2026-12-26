
import React, { useEffect, useState, useRef } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/AuthContext";
import "../styles/Pages.css";

function ChallengeChat({ challengeId }) {
    const { user } = useAuth();

    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");
    const [usernames, setUsernames] = useState({});

    const bottomRef = useRef(null);

    useEffect(() => {
        if (!challengeId || !user) return;

        let active = true;

        async function loadChat() {
            const { data: challenge, error: challengeError } =
                await supabase
                    .from("challenges")
                    .select(`
                        creator_id,
                        opponent_id,
                        creator:profiles!challenges_creator_profile_fkey(username),
                        opponent:profiles!challenges_opponent_profile_fkey(username)
                    `)
                    .eq("id", challengeId)
                    .single();

            if (!active) return;

            if (challengeError) {
                setError(challengeError.message);
                setLoading(false);
                return;
            }

            const names = {
                [challenge.creator_id]:
                    challenge.creator?.username || "Creator",
                [challenge.opponent_id]:
                    challenge.opponent?.username || "Opponent",
            };

            setUsernames(names);

            const { data, error: messageError } = await supabase
                .from("challenge_messages")
                .select("*")
                .eq("challenge_id", challengeId)
                .order("created_at", { ascending: true });

            if (!active) return;

            if (messageError) {
                setError(messageError.message);
            } else {
                setMessages(data || []);
            }

            setLoading(false);
        }

        loadChat();

        const channel = supabase
            .channel(`challenge-chat-${challengeId}`)
            .on(
                "postgres_changes",
                {
                    event: "INSERT",
                    schema: "public",
                    table: "challenge_messages",
                    filter: `challenge_id=eq.${challengeId}`,
                },
                (payload) => {
                    setMessages((previous) => {
                        if (
                            previous.some(
                                (item) => item.id === payload.new.id
                            )
                        ) {
                            return previous;
                        }

                        return [...previous, payload.new];
                    });
                }
            )
            .subscribe();

        return () => {
            active = false;
            supabase.removeChannel(channel);
        };
    }, [challengeId, user?.id]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages]);

    async function sendMessage(e) {
        e.preventDefault();

        const cleanMessage = message.trim();

        if (!cleanMessage || sending) return;

        setSending(true);
        setError("");

        try {
            const { error } = await supabase
                .from("challenge_messages")
                .insert({
                    challenge_id: challengeId,
                    sender_id: user.id,
                    message: cleanMessage,
                });

            if (error) {
                setError(error.message);
            } else {
                setMessage("");
            }
        } catch (err) {
            setError(err.message || "Could not send message.");
        } finally {
            setSending(false);
        }
    }

    return (
        <div className="challenge-card">
            <h2>Match Chat</h2>
            <p>Chat privately with your opponent.</p>

            <div
                style={{
                    height: "300px",
                    overflowY: "auto",
                    padding: "12px",
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    marginBottom: "15px",
                }}
            >
                {loading ? (
                    <p>Loading messages...</p>
                ) : messages.length === 0 ? (
                    <p>No messages yet. Start the conversation!</p>
                ) : (
                    messages.map((item) => {
                        const isMine = item.sender_id === user?.id;

                        return (
                            <div
                                key={item.id}
                                style={{
                                    display: "flex",
                                    justifyContent: isMine
                                        ? "flex-end"
                                        : "flex-start",
                                    marginBottom: "12px",
                                }}
                            >
                                <div
                                    style={{
                                        maxWidth: "80%",
                                        padding: "10px 14px",
                                        borderRadius: "10px",
                                        background: isMine
                                            ? "#d1fae5"
                                            : "#eeeeee",
                                        color: "#111",
                                        overflowWrap: "anywhere",
                                    }}
                                >
                                    <strong
                                        style={{
                                            display: "block",
                                            marginBottom: "5px",
                                            fontSize: "12px",
                                        }}
                                    >
                                        {isMine
                                            ? `You (${usernames[user.id] || "Player"})`
                                            : usernames[item.sender_id] || "Opponent"}
                                    </strong>

                                    <p style={{ margin: "0 0 5px" }}>
                                        {item.message}
                                    </p>

                                    <small>
                                        {new Date(
                                            item.created_at
                                        ).toLocaleTimeString("en-KE", {
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        })}
                                    </small>
                                </div>
                            </div>
                        );
                    })
                )}

                <div ref={bottomRef} />
            </div>

            {error && (
                <p style={{ color: "red" }}>{error}</p>
            )}

            <form onSubmit={sendMessage}>
                <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type your message..."
                    maxLength={1000}
                    disabled={sending}
                />

                <button
                    type="submit"
                    disabled={sending || !message.trim()}
                >
                    {sending ? "Sending..." : "Send"}
                </button>
            </form>
        </div>
    );
}

export default ChallengeChat;
