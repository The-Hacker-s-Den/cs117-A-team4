"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

interface JoinGroupButtonProps {
  groupUuid: string;
  initialJoined: boolean;
}

export function JoinGroupButton({ groupUuid, initialJoined }: JoinGroupButtonProps) {
  const router = useRouter();
  const [joined, setJoined] = useState(initialJoined);
  const [loading, setLoading] = useState(false);

  async function handleJoin() {
    if (joined || loading) return;
    setLoading(true);
    try {
      const response = await fetch(`/join/${groupUuid}`, {
        method: "POST",
      });
      const result = (await response.json()) as { message?: string; error?: string };

      if (!response.ok) {
        if (response.status === 409) {
          setJoined(true);
        }
        toast.info(result.error ?? "Unable to join group.");
        return;
      }

      setJoined(true);
      toast.success(result.message ?? "Joined group!");
      router.refresh();
    } catch {
      toast.error("Network error while joining group.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      className={`h-11 rounded-xl px-5 text-sm font-semibold transition ${
        joined
          ? "cursor-default border border-[#55734d]/30 bg-[#eaf0e5] text-[#3c5735]"
          : "bg-ink text-white shadow-sm hover:bg-ink-dark disabled:opacity-60"
      }`}
      disabled={joined || loading}
      onClick={handleJoin}
      type="button"
    >
      {joined ? "Joined ✓" : loading ? "Joining..." : "Join this group"}
    </button>
  );
}
