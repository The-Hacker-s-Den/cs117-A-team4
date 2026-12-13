import { redirect } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { CreateGroupForm } from "@/components/create-group-form";
import { getSessionIdentity } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function CreateGroupPage() {
  const identity = await getSessionIdentity();
  if (!identity) {
    redirect("/login?next=/group/create");
  }

  return (
    <div className="flex min-h-screen bg-[#f5f7fb] text-ink">
      <AppSidebar activePath="/group/create" />
      <main className="min-w-0 flex-1 px-5 pb-8 pt-20 sm:px-10 lg:py-10">
        <div className="mx-auto max-w-3xl space-y-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[.17em] text-[#bd795f]">
              New study circle
            </p>
            <h1 className="mt-1 font-display text-3xl text-ink">Create a study group</h1>
            <p className="mt-1 text-sm text-muted">
              You will automatically be assigned as the group leader.
            </p>
          </div>
          <CreateGroupForm />
        </div>
      </main>
    </div>
  );
}
