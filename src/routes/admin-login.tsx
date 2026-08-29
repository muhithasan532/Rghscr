import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Lock, ShieldCheck } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ADMIN_PASSWORD, AUTH_KEY, SCHOOL } from "@/lib/cms";

export const Route = createFileRoute("/admin-login")({
  head: () => ({
    meta: [
      { title: "এডমিন লগইন | রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়" },
      {
        name: "description",
        content: "বিদ্যালয়ের কনটেন্ট ব্যবস্থাপনা প্যানেলে প্রবেশের জন্য অনুমোদিত এডমিন লগইন পাতা।",
      },
      { property: "og:title", content: "এডমিন লগইন | রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়" },
      { property: "og:description", content: "শুধুমাত্র অনুমোদিত ব্যবহারকারীর জন্য।" },
      { property: "og:type", content: "website" },
      { name: "robots", content: "noindex" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminLogin,
});

function AdminLogin() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      window.sessionStorage.setItem(AUTH_KEY, "true");
      navigate({ to: "/admin-dashboard" });
    } else {
      setError("ভুল পাসওয়ার্ড। আবার চেষ্টা করুন।");
    }
  };

  return (
    <SiteLayout>
      <section className="mx-auto flex max-w-md flex-col justify-center px-4 py-24">
        <div className="glass rounded-3xl p-8">
          <span className="gradient-royal grid size-14 place-items-center rounded-2xl text-primary-foreground">
            <Lock className="size-6" />
          </span>
          <h1 className="mt-5 text-2xl font-bold">এডমিন প্যানেল লগইন</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {SCHOOL.name} — কনটেন্ট ব্যবস্থাপনা সিস্টেম
          </p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            <label className="block text-sm">
              <span className="font-bold">পাসওয়ার্ড</span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                placeholder="••••••••"
                className="mt-2 w-full rounded-xl border border-input bg-background px-3 py-2.5 outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
            {error && <p className="text-sm font-medium text-destructive">{error}</p>}
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02]"
            >
              <ShieldCheck className="size-4" /> প্রবেশ করুন
            </button>
          </form>
        </div>
      </section>
    </SiteLayout>
  );
}
