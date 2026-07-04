import { useAuth } from "@clerk/clerk-expo";
import { useMutation, useQuery } from "convex/react";
import { useEffect, useRef } from "react";
import { api } from "../convex/_generated/api";

/** Ensures a Convex user exists for the signed-in Clerk session and returns it. */
export function useEnsureUser() {
  const { isSignedIn, isLoaded } = useAuth();
  const ensureCurrentUser = useMutation(api.users.ensureCurrentUser);
  const currentUser = useQuery(
    api.users.getCurrentUser,
    isSignedIn ? {} : "skip"
  );
  const ensuring = useRef(false);

  useEffect(() => {
    if (!isLoaded || !isSignedIn || currentUser || ensuring.current) return;

    ensuring.current = true;
    ensureCurrentUser({})
      .catch(console.error)
      .finally(() => {
        ensuring.current = false;
      });
  }, [isLoaded, isSignedIn, currentUser, ensureCurrentUser]);

  return {
    user: currentUser,
    isLoading: isSignedIn && currentUser === undefined,
  };
}
