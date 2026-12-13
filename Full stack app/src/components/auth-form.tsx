"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "react-toastify";
import { CirqleMark } from "@/components/app-sidebar";

type AuthFormProps = { mode: "login" | "register" };

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const isRegister = mode === "register";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries([...formData.entries()].filter(([, value]) => typeof value === "string" && value.length > 0));
    try {
      const response = await fetch(isRegister ? "/api/auth/register" : "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) { toast.error(result.error ?? "Something went wrong. Please try again."); return; }
      toast.success(result.message ?? (isRegister ? "Account created." : "Welcome back."));
      if (isRegister) {
        router.push("/dashboard");
        router.refresh();
      } else {
        const next = new URLSearchParams(window.location.search).get("next");
        router.push(next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
        router.refresh();
      }
    } catch { toast.error("Could not connect. Check your connection and try again."); }
    finally { setPending(false); }
  }

  return (
    <main className="min-h-screen bg-white text-ink lg:grid lg:grid-cols-[minmax(360px,0.9fr)_minmax(520px,1.1fr)]">
      <aside className="relative hidden min-h-screen overflow-hidden bg-[#142f61] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <span aria-hidden="true" className="absolute -right-36 top-[18%] h-[560px] w-[560px] rounded-full border border-white/10" /><span aria-hidden="true" className="absolute -right-8 top-[23%] h-[420px] w-[420px] rounded-full border border-white/10" /><span aria-hidden="true" className="absolute right-16 top-[28%] h-[280px] w-[280px] rounded-full border border-white/10" />
        <Link className="relative flex items-center gap-3 text-white no-underline" href="/"><CirqleMark /><span className="font-display text-3xl font-semibold">cirqle</span></Link>
        <div className="relative max-w-xl pb-10"><p className="mb-5 text-xs font-bold uppercase tracking-[.2em] text-[#d5c5a8]">Better together</p><h1 className="font-display text-5xl leading-[1.12] xl:text-6xl">Make room for a new way to learn.</h1><p className="mt-6 max-w-md text-base leading-7 text-white/65">Meet your people, share what you know, and make every study session count.</p><div className="mt-12 flex items-center gap-4"><div className="flex -space-x-3"><i className="grid h-10 w-10 place-items-center rounded-full border-2 border-[#142f61] bg-[#dfb994] text-xs not-italic text-[#45342c]">A</i><i className="grid h-10 w-10 place-items-center rounded-full border-2 border-[#142f61] bg-[#b7c7d4] text-xs not-italic text-[#263b4c]">H</i><i className="grid h-10 w-10 place-items-center rounded-full border-2 border-[#142f61] bg-[#c6b4d0] text-xs not-italic text-[#4b3d53]">Z</i></div><span className="text-xs text-white/65">Good company makes great study sessions.</span></div></div>
        <p className="relative text-xs text-white/45">Find your circle. Find your focus.</p>
      </aside>

      <section aria-label="Cirqle account access" className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:items-center lg:justify-center lg:px-14 xl:px-20">
        <Link aria-label="Cirqle home" className="mb-10 flex w-fit items-center gap-2 text-ink no-underline lg:hidden" href="/"><CirqleMark /><span className="font-display text-[26px] font-semibold">cirqle</span></Link>
        <div className="mx-auto w-full max-w-[440px] py-5 lg:py-0">
          <p className="text-[11px] font-bold tracking-[.19em] text-[#bd795f]">{isRegister ? "JOIN THE CIRCLE" : "WELCOME BACK"}</p>
          <h2 className="mt-3 font-display text-[34px] leading-tight tracking-tight text-ink sm:text-[40px]">{isRegister ? "Create your account" : "Sign in to Cirqle"}</h2>
          <p className="mt-3 text-sm leading-6 text-muted">{isRegister ? "Find the people who make studying feel easier." : "Your next study session is waiting for you."}</p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            {isRegister && <><div className="grid gap-4 sm:grid-cols-2"><label className="block text-xs font-semibold text-ink">First name<input autoComplete="given-name" className="mt-2 h-12 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none transition placeholder:text-[#a2adbd] focus:border-[#8095b8] focus:ring-4 focus:ring-[#eaf0f8]" name="firstName" placeholder="Your first name" required /></label><label className="block text-xs font-semibold text-ink">Last name<input autoComplete="family-name" className="mt-2 h-12 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none transition placeholder:text-[#a2adbd] focus:border-[#8095b8] focus:ring-4 focus:ring-[#eaf0f8]" name="lastName" placeholder="Your last name" required /></label></div><label className="block text-xs font-semibold text-ink">Campus ID<input autoComplete="username" className="mt-2 h-12 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none transition placeholder:text-[#a2adbd] focus:border-[#8095b8] focus:ring-4 focus:ring-[#eaf0f8]" name="cmsId" placeholder="Enter your campus ID" required /></label></>}
            <label className="block text-xs font-semibold text-ink">Email address<input autoComplete="email" className="mt-2 h-12 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none transition placeholder:text-[#a2adbd] focus:border-[#8095b8] focus:ring-4 focus:ring-[#eaf0f8]" name="email" placeholder="you@example.com" required type="email" /></label>
            <label className="block text-xs font-semibold text-ink">Password<input autoComplete={isRegister ? "new-password" : "current-password"} className="mt-2 h-12 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none transition placeholder:text-[#a2adbd] focus:border-[#8095b8] focus:ring-4 focus:ring-[#eaf0f8]" minLength={isRegister ? 8 : 1} name="password" placeholder="Enter your password" required type="password" />{isRegister && <span className="mt-2 block text-[11px] font-normal text-muted">Use at least 8 characters.</span>}</label>
            {!isRegister && <div className="-mt-1 flex justify-end"><button className="text-xs font-semibold text-ink hover:text-[#bd795f]" onClick={() => toast.info("Password reset is not set up yet.")} type="button">Forgot password?</button></div>}
            <button className="flex h-[50px] w-full items-center justify-center gap-3 rounded-xl bg-ink px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-ink-dark focus:outline-none focus:ring-4 focus:ring-[#e8eef8] disabled:cursor-wait disabled:opacity-65" disabled={pending} type="submit">{pending ? "Please wait…" : isRegister ? "Create account" : "Sign in"}<span aria-hidden="true">→</span></button>
          </form>
          <p className="mt-7 text-center text-xs text-muted">{isRegister ? "Already have an account?" : "New to Cirqle?"} <Link className="font-semibold text-ink hover:text-[#bd795f]" href={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create an account"}</Link></p>
        </div>
        <Link className="mx-auto mt-auto pt-8 text-xs text-muted no-underline hover:text-ink lg:absolute lg:bottom-7" href="/">← Back to home</Link>
      </section>
    </main>
  );
}
