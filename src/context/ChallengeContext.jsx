
import React, {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import { supabase } from "../lib/supabaseClient";
import { useAuth } from "./AuthContext";

const ChallengeContext = createContext();

const cleanText = (value) => String(value ?? "").trim();

export function ChallengeProvider({ children }) {
    const { user } = useAuth();

    const [challenges, setChallenges] = useState([]);
    const [loadingChallenges, setLoadingChallenges] = useState(true);
    const [error, setError] = useState("");

    async function loadChallenges() {
        setLoadingChallenges(true);
        setError("");

        const { data, error } = await supabase
            .from("challenges")
            .select(`
                id,
                creator_id,
                opponent_id,
                game,
                amount,
                status,
                created_at,
                creator_team,
                opponent_team,
                creator_confirmed,
                opponent_confirmed,
                details_locked,
                details_locked_at,
                match_scheduled_at,
                schedule_response,
                schedule_expires_at,
                match_deadline,
                creator_extension_approved,
                opponent_extension_approved,
                extension_used,
                screenshot_url,
                result_submitted_at,
                screenshot_submitted_by,
                result_analysis_status,
                detected_creator_team,
                detected_opponent_team,
                detected_creator_score,
                detected_opponent_score,
                winner_id,
                result_analysis_error,
                creator:profiles!challenges_creator_profile_fkey(username),
                opponent:profiles!challenges_opponent_profile_fkey(username)
            `)
            .order("created_at", { ascending: false });

        if (error) {
            setError(error.message);
            setLoadingChallenges(false);
            return;
        }

        const formattedChallenges = (data || []).map((item) => ({
            id: item.id,
            creatorId: item.creator_id,
            opponentId: item.opponent_id,
            game: item.game,
            player: item.creator?.username || "Player",
            opponent: item.opponent?.username || null,
            amount: Number(item.amount),
            status: item.status,
            createdAt: item.created_at,

            creatorTeam: item.creator_team || "",
            opponentTeam: item.opponent_team || "",

            creatorConfirmed: item.creator_confirmed,
            opponentConfirmed: item.opponent_confirmed,

            detailsLocked: item.details_locked,
            detailsLockedAt: item.details_locked_at,

            matchScheduledAt: item.match_scheduled_at,
            scheduleResponse: item.schedule_response,
            scheduleExpiresAt: item.schedule_expires_at,

            matchDeadline: item.match_deadline,

            creatorExtensionApproved: item.creator_extension_approved,
            opponentExtensionApproved: item.opponent_extension_approved,
            extensionUsed: item.extension_used,

            screenshotUrl: item.screenshot_url,
            resultSubmittedAt: item.result_submitted_at,
            screenshotSubmittedBy: item.screenshot_submitted_by,

            resultAnalysisStatus: item.result_analysis_status,
            detectedCreatorTeam: item.detected_creator_team,
            detectedOpponentTeam: item.detected_opponent_team,
            detectedCreatorScore: item.detected_creator_score,
            detectedOpponentScore: item.detected_opponent_score,
            winnerId: item.winner_id,
            resultAnalysisError: item.result_analysis_error,
        }));

        setChallenges(formattedChallenges);
        setLoadingChallenges(false);
    }

    useEffect(() => {
        loadChallenges();

        const channel = supabase
            .channel("challenges-changes")
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "challenges",
                },
                () => loadChallenges()
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [user?.id]);

    async function addChallenge(challenge) {
        if (!user) {
            return {
                success: false,
                message: "Please sign in first.",
            };
        }

        const creatorTeam = cleanText(challenge?.creatorTeam);

        if (!creatorTeam) {
            return {
                success: false,
                message: "Please enter your team name.",
            };
        }

        const matchDateTime = new Date(
            `${challenge?.matchDate || ""}T${challenge?.matchTime || ""}`
        );

        if (Number.isNaN(matchDateTime.getTime())) {
            return {
                success: false,
                message: "Please enter a valid match date and time.",
            };
        }

        if (matchDateTime <= new Date()) {
            return {
                success: false,
                message: "Match date and time must be in the future.",
            };
        }

        const { data, error } = await supabase
            .from("challenges")
            .insert({
                creator_id: user.id,
                game: challenge.game,
                amount: Number(challenge.amount),
                creator_team: creatorTeam,
                match_scheduled_at: matchDateTime.toISOString(),
                creator_confirmed: true,
                opponent_confirmed: false,
                details_locked: false,
            })
            .select()
            .single();

        if (error) {
            return {
                success: false,
                message: error.message,
            };
        }

        await loadChallenges();

        return {
            success: true,
            data,
        };
    }

    async function joinChallenge(id, opponentTeam) {
        if (!user) {
            return {
                success: false,
                message: "Please sign in first.",
            };
        }

        const teamName = cleanText(opponentTeam);

        if (!teamName) {
            return {
                success: false,
                message: "Please enter your team name.",
            };
        }

        if (teamName.length > 50) {
            return {
                success: false,
                message: "Team name cannot exceed 50 characters.",
            };
        }

        const { data, error } = await supabase.rpc("join_challenge", {
            p_challenge_id: id,
            p_opponent_team: teamName,
        });

        if (error) {
            return {
                success: false,
                message: error.message,
            };
        }

        await loadChallenges();

        return {
            success: true,
            message: data?.message || "Challenge joined successfully!",
        };
    }

    async function proposeMatchSchedule(
        challengeId,
        teamName,
        matchTime
    ) {
        if (!user) {
            return {
                success: false,
                message: "Please sign in first.",
            };
        }

        const { data, error } = await supabase.rpc(
            "propose_match_schedule",
            {
                p_challenge_id: Number(challengeId),
                p_creator_team: cleanText(teamName),
                p_match_time: matchTime,
            }
        );

        if (error) {
            return {
                success: false,
                message: error.message,
            };
        }

        await loadChallenges();

        return data;
    }

    async function respondMatchSchedule(
        challengeId,
        teamName,
        accept
    ) {
        if (!user) {
            return {
                success: false,
                message: "Please sign in first.",
            };
        }

        const { data, error } = await supabase.rpc(
            "respond_match_schedule",
            {
                p_challenge_id: Number(challengeId),
                p_opponent_team: cleanText(teamName),
                p_accept: accept,
            }
        );

        if (error) {
            return {
                success: false,
                message: error.message,
            };
        }

        await loadChallenges();

        return data;
    }

    async function requestMatchExtension(challengeId) {
        if (!user) {
            return {
                success: false,
                message: "Please sign in first.",
            };
        }

        const { data, error } = await supabase.rpc(
            "request_match_extension",
            {
                p_challenge_id: Number(challengeId),
            }
        );

        if (error) {
            return {
                success: false,
                message: error.message,
            };
        }

        await loadChallenges();

        return data;
    }

    return (
        <ChallengeContext.Provider
            value={{
                challenges,
                loadingChallenges,
                error,
                addChallenge,
                joinChallenge,
                loadChallenges,
                proposeMatchSchedule,
                respondMatchSchedule,
                requestMatchExtension,
            }}
        >
            {children}
        </ChallengeContext.Provider>
    );
}

export function useChallenges() {
    return useContext(ChallengeContext);
}
