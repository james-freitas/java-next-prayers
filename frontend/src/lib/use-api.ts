"use client";
import { useSession } from "next-auth/react";
import { useCallback } from "react";
import { apiFetch } from "@/lib/api";

export function useApi() {
  const { data: session } = useSession();
  const token = session?.user?.backendToken ?? "";

  const get = useCallback(
    <T>(path: string) => apiFetch<T>(path, { token }),
    [token]
  );

  const post = useCallback(
    <T>(path: string, body: unknown) =>
      apiFetch<T>(path, { method: "POST", body, token }),
    [token]
  );

  const del = useCallback(
    <T>(path: string) => apiFetch<T>(path, { method: "DELETE", token }),
    [token]
  );

  return { get, post, del };
}
