"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

export interface SerializedUserProfile {
  cmsId: string;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string | null;
  gender: string | null;
  phoneNumber: string | null;
  department: string | null;
  degree: string | null;
  semester: number | null;
  gpa: string | null;
  interestedCourses: string[];
  createdAt: string;
}

interface ProfileFormProps {
  initialUser: SerializedUserProfile;
  initialMissingFields: string[];
}

export function ProfileForm({ initialUser, initialMissingFields }: ProfileFormProps) {
  const router = useRouter();
  const [user, setUser] = useState<SerializedUserProfile>(initialUser);
  const [missingFields, setMissingFields] = useState<string[]>(initialMissingFields);
  const [editing, setEditing] = useState(initialMissingFields.length > 0);
  const [saving, setSaving] = useState(false);

  const [firstName, setFirstName] = useState(initialUser.firstName);
  const [lastName, setLastName] = useState(initialUser.lastName);
  const [email, setEmail] = useState(initialUser.email);
  const [dateOfBirth, setDateOfBirth] = useState(initialUser.dateOfBirth ?? "");
  const [gender, setGender] = useState(initialUser.gender ?? "");
  const [phoneNumber, setPhoneNumber] = useState(initialUser.phoneNumber ?? "");
  const [department, setDepartment] = useState(initialUser.department ?? "");
  const [degree, setDegree] = useState(initialUser.degree ?? "");
  const [semester, setSemester] = useState(initialUser.semester !== null ? String(initialUser.semester) : "");
  const [gpa, setGpa] = useState(initialUser.gpa ?? "");
  const [coursesInput, setCoursesInput] = useState(initialUser.interestedCourses.join(", "));

  const isComplete = missingFields.length === 0;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);

    const interestedCourses = coursesInput
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          dateOfBirth: dateOfBirth || null,
          gender: gender || null,
          phoneNumber: phoneNumber || null,
          department: department || null,
          degree: degree || null,
          semester: semester ? Number(semester) : null,
          gpa: gpa ? Number(gpa) : null,
          interestedCourses,
        }),
      });

      const result = (await response.json()) as {
        message?: string;
        error?: string;
        user?: SerializedUserProfile;
        missingFields?: string[];
      };

      if (!response.ok) {
        toast.error(result.error ?? "Could not update your profile.");
        return;
      }

      if (result.user) {
        setUser(result.user);
        setCoursesInput(result.user.interestedCourses.join(", "));
      }
      if (result.missingFields) {
        setMissingFields(result.missingFields);
      }

      toast.success(result.message ?? "Profile saved.");
      setEditing(false);
      router.refresh();
    } catch {
      toast.error("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {!isComplete && (
        <div
          className="rounded-2xl border border-[#e3c3b5] bg-[#fcf4f0] p-5 text-ink"
          role="alert"
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.16em] text-[#bd795f]">
                Profile incomplete
              </p>
              <h2 className="mt-1 font-display text-xl text-ink">
                Please complete your profile to get matched with relevant study groups
              </h2>
              <p className="mt-1 text-sm text-muted">
                Missing details: {missingFields.join(", ")}.
              </p>
            </div>
            {!editing && (
              <button
                className="shrink-0 rounded-xl bg-ink px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-ink-dark"
                onClick={() => setEditing(true)}
                type="button"
              >
                Complete profile
              </button>
            )}
          </div>
        </div>
      )}

      <section className="rounded-[24px] border border-line bg-white p-6 shadow-[0_6px_24px_rgba(17,39,77,.04)] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[.17em] text-[#bd795f]">
              Student record
            </p>
            <h1 className="mt-1 font-display text-3xl text-ink">
              {user.firstName} {user.lastName}
            </h1>
            <p className="mt-1 text-xs text-muted">
              CMS ID: <span className="font-semibold text-ink">{user.cmsId}</span> · Member since{" "}
              {new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(user.createdAt))}
            </p>
          </div>
          <button
            className="rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-semibold text-ink transition hover:border-[#c4cddd] hover:bg-slate-50"
            onClick={() => setEditing((prev) => !prev)}
            type="button"
          >
            {editing ? "Cancel editing" : "Edit profile"}
          </button>
        </div>

        {!editing ? (
          <dl className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="CMS ID" value={user.cmsId} />
            <DetailItem label="First name" value={user.firstName} />
            <DetailItem label="Last name" value={user.lastName} />
            <DetailItem label="Email" value={user.email} />
            <DetailItem label="Date of birth" value={user.dateOfBirth ?? "Not set"} />
            <DetailItem label="Gender" value={user.gender ?? "Not set"} />
            <DetailItem label="Phone number" value={user.phoneNumber ?? "Not set"} />
            <DetailItem label="Department" value={user.department ?? "Not set"} />
            <DetailItem label="Degree" value={user.degree ?? "Not set"} />
            <DetailItem label="Semester" value={user.semester !== null ? String(user.semester) : "Not set"} />
            <DetailItem label="GPA" value={user.gpa ?? "Not set"} />
            <div className="sm:col-span-2 lg:col-span-3">
              <dt className="text-[11px] font-bold uppercase tracking-[.14em] text-muted">
                Interested courses
              </dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {user.interestedCourses.length > 0 ? (
                  user.interestedCourses.map((course) => (
                    <span
                      className="rounded-full bg-[#e8eef8] px-3 py-1 text-xs font-semibold text-ink"
                      key={course}
                    >
                      {course}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-muted">No interested courses added yet.</span>
                )}
              </dd>
            </div>
          </dl>
        ) : (
          <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-ink">
                First name
                <input
                  className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-[#8095b8] focus:ring-4 focus:ring-[#eaf0f8]"
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                  value={firstName}
                />
              </label>
              <label className="block text-xs font-semibold text-ink">
                Last name
                <input
                  className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-[#8095b8] focus:ring-4 focus:ring-[#eaf0f8]"
                  onChange={(e) => setLastName(e.target.value)}
                  required
                  value={lastName}
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-ink">
                Email
                <input
                  className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-[#8095b8] focus:ring-4 focus:ring-[#eaf0f8]"
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  type="email"
                  value={email}
                />
              </label>
              <label className="block text-xs font-semibold text-ink">
                Phone number
                <input
                  className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-[#8095b8] focus:ring-4 focus:ring-[#eaf0f8]"
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+92 300 0000000"
                  value={phoneNumber}
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-ink">
                Date of birth
                <input
                  className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-[#8095b8] focus:ring-4 focus:ring-[#eaf0f8]"
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  type="date"
                  value={dateOfBirth}
                />
              </label>
              <label className="block text-xs font-semibold text-ink">
                Gender
                <select
                  className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-[#8095b8] focus:ring-4 focus:ring-[#eaf0f8]"
                  onChange={(e) => setGender(e.target.value)}
                  value={gender}
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block text-xs font-semibold text-ink">
                Department
                <input
                  className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-[#8095b8] focus:ring-4 focus:ring-[#eaf0f8]"
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Computer Science"
                  value={department}
                />
              </label>
              <label className="block text-xs font-semibold text-ink">
                Degree
                <input
                  className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-[#8095b8] focus:ring-4 focus:ring-[#eaf0f8]"
                  onChange={(e) => setDegree(e.target.value)}
                  placeholder="BSCS"
                  value={degree}
                />
              </label>
              <label className="block text-xs font-semibold text-ink">
                Semester
                <input
                  className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-[#8095b8] focus:ring-4 focus:ring-[#eaf0f8]"
                  max={20}
                  min={1}
                  onChange={(e) => setSemester(e.target.value)}
                  placeholder="4"
                  type="number"
                  value={semester}
                />
              </label>
              <label className="block text-xs font-semibold text-ink">
                GPA
                <input
                  className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-[#8095b8] focus:ring-4 focus:ring-[#eaf0f8]"
                  max={100}
                  min={0}
                  onChange={(e) => setGpa(e.target.value)}
                  placeholder="3.50"
                  step="0.01"
                  type="number"
                  value={gpa}
                />
              </label>
            </div>

            <label className="block text-xs font-semibold text-ink">
              Interested courses (comma-separated)
              <input
                className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-[#8095b8] focus:ring-4 focus:ring-[#eaf0f8]"
                onChange={(e) => setCoursesInput(e.target.value)}
                placeholder="Data Structures, Calculus II, Operating Systems"
                value={coursesInput}
              />
              <span className="mt-1.5 block text-[11px] font-normal text-muted">
                Used to recommend your top 5 study groups.
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                className="h-11 rounded-xl bg-ink px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-ink-dark disabled:opacity-60"
                disabled={saving}
                type="submit"
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
              <button
                className="h-11 rounded-xl border border-line bg-white px-5 text-sm font-semibold text-ink transition hover:bg-slate-50"
                onClick={() => setEditing(false)}
                type="button"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-[#f9fafd] p-4">
      <dt className="text-[11px] font-bold uppercase tracking-[.14em] text-muted">{label}</dt>
      <dd className="mt-1 text-sm font-semibold text-ink">{value}</dd>
    </div>
  );
}
