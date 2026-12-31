import { useEffect, useRef, useState } from "react";
import { usePersistentState } from "./usePersistentState";
import { supabase } from "../supabaseClient";

const DEFAULTS = { savedStreak: 0, botElo: 800, drillElo: 1100 };
const SAVE_DELAY = 800;

function rowToProfile(id, row, fallbackName = "") {
  return {
    id,
    accountUsername: row.account_username || fallbackName,
    chessUsername: row.chess_username || "",
    savedStreak: row.saved_streak ?? DEFAULTS.savedStreak,
    botElo: row.bot_elo ?? DEFAULTS.botElo,
    drillElo: row.drill_elo ?? DEFAULTS.drillElo,
  };
}

async function fetchRow(id) {
  const { data, error } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error("Couldn't load your saved progress. Please try again.");
  return data;
}

const progressKey = (p) => `${p.savedStreak}|${p.botElo}|${p.drillElo}`;

/**
 * Account details plus streak and difficulty settings. Nothing is written to
 * the cloud until the cloud copy has been read, so an old device can't
 * overwrite newer progress.
 */
export function useProfileSync() {
  const [profile, setProfile] = usePersistentState("kangaroo_chess_profile", null);
  const [syncError, setSyncError] = useState("");
  const [cloudId, setCloudId] = useState(null);
  const [guest, setGuest] = useState(DEFAULTS);
  const lastSavedRef = useRef("");

  const progress = profile
    ? {
        savedStreak: profile.savedStreak ?? DEFAULTS.savedStreak,
        botElo: profile.botElo ?? DEFAULTS.botElo,
        drillElo: profile.drillElo ?? DEFAULTS.drillElo,
      }
    : guest;

  const updateProgress = (change) => {
    const apply = (prev) => ({ ...prev, ...change({ ...DEFAULTS, ...prev }) });
    // Both, so a change made while signing up lands on the new profile too.
    setProfile((prev) => (prev ? apply(prev) : prev));
    setGuest(apply);
  };

  const adoptCloudProfile = (cloudProfile) => {
    lastSavedRef.current = progressKey(cloudProfile);
    setCloudId(cloudProfile.id);
    setSyncError("");
    setProfile(cloudProfile);
  };

  // On page load, pick up the signed-in account from the cloud.
  useEffect(() => {
    if (!supabase) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (cancelled || error) return;
        const user = data.session?.user;
        if (!user) {
          setProfile(null);
          return;
        }
        const row = await fetchRow(user.id);
        if (cancelled || !row) return;
        const cloud = rowToProfile(user.id, row);
        setCloudId(user.id);
        lastSavedRef.current = progressKey(cloud);
        // Streaks only go up, so the higher count is the newer one.
        setProfile((local) => ({
          ...cloud,
          savedStreak:
            local?.id === user.id ? Math.max(cloud.savedStreak, local.savedStreak || 0) : cloud.savedStreak,
        }));
      } catch (err) {
        if (!cancelled) setSyncError(err.message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [setProfile]);

  // Save progress once it has stopped changing.
  const { savedStreak, botElo, drillElo } = progress;
  const profileId = profile?.id;
  useEffect(() => {
    if (!supabase || !profileId || cloudId !== profileId) return undefined;
    const key = progressKey({ savedStreak, botElo, drillElo });
    if (key === lastSavedRef.current) return undefined;
    const timer = setTimeout(async () => {
      const { error } = await supabase
        .from("profiles")
        .update({
          saved_streak: savedStreak,
          bot_elo: botElo,
          drill_elo: drillElo,
          updated_at: new Date().toISOString(),
        })
        .eq("id", profileId);
      if (error) {
        setSyncError("Your latest progress hasn't reached the cloud yet.");
      } else {
        lastSavedRef.current = key;
        setSyncError("");
      }
    }, SAVE_DELAY);
    return () => clearTimeout(timer);
  }, [profileId, cloudId, savedStreak, botElo, drillElo]);

  const createProfile = async (user, accountUsername, chessUsername) => {
    const next = { id: user.id, accountUsername, chessUsername, ...progress };
    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      account_username: accountUsername,
      chess_username: chessUsername,
      saved_streak: next.savedStreak,
      bot_elo: next.botElo,
      drill_elo: next.drillElo,
    });
    if (error) throw new Error("Your account exists, but its profile couldn't be saved. Try logging in.");
    adoptCloudProfile(next);
  };

  const signUp = async ({ email, password, accountUsername, chessUsername }) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    if (!data?.user) throw new Error("Sign up failed. Try another username.");
    if (!data.session) {
      throw new Error(
        "Account created, but Supabase is waiting for email confirmation. Turn off “Confirm email” in Supabase to use usernames."
      );
    }
    await createProfile(data.user, accountUsername, chessUsername);
  };

  const logIn = async ({ email, password, accountUsername }) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      throw new Error(
        error.status === 400 ? "Invalid username or password." : "Couldn't log in right now. Please try again."
      );
    }
    const row = await fetchRow(data.user.id);
    if (!row) {
      await createProfile(data.user, accountUsername, "");
      return;
    }
    const cloud = rowToProfile(data.user.id, row, accountUsername);
    adoptCloudProfile(cloud);
  };

  const linkChessAccount = async (chessUsername) => {
    if (supabase && profile?.id) {
      const { error } = await supabase
        .from("profiles")
        .update({ chess_username: chessUsername, updated_at: new Date().toISOString() })
        .eq("id", profile.id);
      if (error) throw new Error("Couldn't save your Chess.com link. Please try again.");
    }
    setProfile((prev) => (prev ? { ...prev, chessUsername } : prev));
  };

  const logOut = async () => {
    await supabase?.auth.signOut();
    setCloudId(null);
    setSyncError("");
    setGuest(DEFAULTS);
    setProfile(null);
  };

  return {
    profile,
    syncError,
    drillStreak: savedStreak,
    botElo,
    drillElo,
    setBotElo: (value) => updateProgress(() => ({ botElo: value })),
    setDrillElo: (value) => updateProgress(() => ({ drillElo: value })),
    addStreak: () => updateProgress((prev) => ({ savedStreak: prev.savedStreak + 1 })),
    signUp,
    logIn,
    linkChessAccount,
    logOut,
  };
}
