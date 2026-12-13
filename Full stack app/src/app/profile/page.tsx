import { redirect } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { ProfileForm } from "@/components/profile-form";
import { getCurrentUserProfile, getMissingProfileFields } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentUserProfile();
  if (!user) {
    redirect("/login?next=/profile");
  }

  const missingFields = getMissingProfileFields(user);

  return (
    <div className="flex min-h-screen bg-[#f5f7fb] text-ink">
      <AppSidebar activePath="/profile" />
      <main className="min-w-0 flex-1 px-5 pb-8 pt-20 sm:px-10 lg:py-10">
        <div className="mx-auto max-w-4xl">
          <ProfileForm
            initialMissingFields={missingFields}
            initialUser={{
              ...user,
              createdAt: user.createdAt.toISOString(),
            }}
          />
        </div>
      </main>
    </div>
  );
}
