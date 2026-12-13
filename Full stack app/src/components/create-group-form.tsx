"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "react-toastify";

export function CreateGroupForm() {
  const router = useRouter();
  const [topic, setTopic] = useState("");
  const [location, setLocation] = useState("");
  const [startTime, setStartTime] = useState("");
  const [duration, setDuration] = useState("60");
  const [status, setStatus] = useState<"open" | "upcoming" | "active">("open");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (topic.trim().length < 3) {
      toast.error("Please enter a topic (at least 3 characters).");
      return;
    }
    if (location.trim().length < 2) {
      toast.error("Please enter a study location.");
      return;
    }
    if (!startTime || Number.isNaN(Date.parse(startTime))) {
      toast.error("Please select a valid start date and time.");
      return;
    }
    const parsedDuration = Number(duration);
    if (!Number.isInteger(parsedDuration) || parsedDuration < 15 || parsedDuration > 480) {
      toast.error("Duration must be between 15 and 480 minutes.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/group/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: topic.trim(),
          location: location.trim(),
          startTime: new Date(startTime).toISOString(),
          duration: parsedDuration,
          status,
        }),
      });

      const result = (await response.json()) as {
        message?: string;
        error?: string;
        group?: { uuid: string };
      };

      if (!response.ok) {
        toast.error(result.error ?? "Could not create study group.");
        return;
      }

      toast.success(result.message ?? "Study group created!");
      if (result.group?.uuid) {
        router.push(`/group/${result.group.uuid}`);
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch {
      toast.error("Network error while creating group.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      className="space-y-5 rounded-[24px] border border-line bg-white p-6 shadow-[0_6px_24px_rgba(17,39,77,.04)] sm:p-8"
      onSubmit={handleSubmit}
    >
      <label className="block text-xs font-semibold text-ink">
        Study topic / course
        <input
          className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-[#8095b8] focus:ring-4 focus:ring-[#eaf0f8]"
          maxLength={200}
          minLength={3}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g., Data Structures & Algorithms Midterm Prep"
          required
          value={topic}
        />
      </label>

      <label className="block text-xs font-semibold text-ink">
        Campus location
        <input
          className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-[#8095b8] focus:ring-4 focus:ring-[#eaf0f8]"
          maxLength={150}
          minLength={2}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g., Main Library · 3rd Floor Table 4"
          required
          value={location}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-xs font-semibold text-ink">
          Start date & time
          <input
            className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-[#8095b8] focus:ring-4 focus:ring-[#eaf0f8]"
            onChange={(e) => setStartTime(e.target.value)}
            required
            type="datetime-local"
            value={startTime}
          />
        </label>

        <label className="block text-xs font-semibold text-ink">
          Duration (minutes)
          <input
            className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-[#8095b8] focus:ring-4 focus:ring-[#eaf0f8]"
            max={480}
            min={15}
            onChange={(e) => setDuration(e.target.value)}
            required
            type="number"
            value={duration}
          />
        </label>

        <label className="block text-xs font-semibold text-ink">
          Status
          <select
            className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-[#8095b8] focus:ring-4 focus:ring-[#eaf0f8]"
            onChange={(e) => setStatus(e.target.value as "open" | "upcoming" | "active")}
            value={status}
          >
            <option value="open">Open</option>
            <option value="upcoming">Upcoming</option>
            <option value="active">Active</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          className="h-11 rounded-xl bg-ink px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-ink-dark disabled:opacity-60"
          disabled={submitting}
          type="submit"
        >
          {submitting ? "Creating group..." : "Create group"}
        </button>
        <Link
          className="inline-flex h-11 items-center rounded-xl border border-line bg-white px-5 text-sm font-semibold text-ink no-underline transition hover:bg-slate-50"
          href="/dashboard"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
