import Link from "next/link";
import { Bell, Heart, MessageCircle, Plus, UserRound } from "lucide-react";
import { Logo } from "@/components/Logo";
import { SearchBar } from "@/components/layout/SearchBar";
import { MegaMenu } from "@/components/layout/MegaMenu";
import { MobileNav } from "@/components/layout/MobileNav";
import { UserMenu } from "@/components/layout/UserMenu";
import { ButtonLink } from "@/components/ui/Button";
import { getCurrentProfile, isSupabaseConfigured } from "@/lib/supabase/server";
import { CATEGORY_TREE } from "@/lib/categories";
import { CategoryIcon } from "@/components/CategoryIcon";
import type { Profile } from "@/types/database";

export async function Header() {
  let profile: Profile | null = null;
  if (isSupabaseConfigured()) {
    try {
      profile = await getCurrentProfile();
    } catch {
      profile = null;
    }
  }

  const isLoggedIn = Boolean(profile);
  const isAdmin = profile?.role === "admin";

  const iconLink =
    "hidden h-10 w-10 items-center justify-center rounded-xl border border-transparent text-ink-500 transition-all duration-200 hover:border-white/10 hover:bg-white/5 hover:text-ink-900 sm:flex";

  return (
    <header className="relative z-40 border-b border-purple-400/15 bg-[#130e28]/80 backdrop-blur-xl transition-all duration-300">
      <div className="container-page">
        <div className="flex h-16 items-center gap-3">
          <MobileNav isLoggedIn={isLoggedIn} isAdmin={isAdmin} />
          <Logo />
          <div className="hidden flex-1 md:block">
            <SearchBar />
          </div>
          <div className="ml-auto flex items-center gap-1">
            {isLoggedIn ? (
              <>
                <Link
                  href="/profil/oblubene"
                  aria-label="Obľúbené inzeráty"
                  className={iconLink}
                >
                  <Heart className="h-5 w-5" />
                </Link>
                <Link
                  href="/profil/spravy"
                  aria-label="Správy"
                  className={iconLink}
                >
                  <MessageCircle className="h-5 w-5" />
                </Link>
                <Link
                  href="/profil/notifikacie"
                  aria-label="Notifikácie"
                  className={iconLink}
                >
                  <Bell className="h-5 w-5" />
                </Link>
                <UserMenu name={profile?.full_name ?? profile?.email ?? "Používateľ"} isAdmin={isAdmin} />
              </>
            ) : (
              <div className="hidden items-center gap-1 lg:flex">
                <ButtonLink href="/prihlasenie" variant="ghost" size="sm">
                  Prihlásenie
                </ButtonLink>
                <ButtonLink href="/registracia" variant="outline" size="sm">
                  Registrácia
                </ButtonLink>
              </div>
            )}
            <ButtonLink href="/pridat-inzerat" variant="primary" size="sm" className="sheen ml-1">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Pridať inzerát</span>
            </ButtonLink>
          </div>
        </div>

        <div className="border-t border-purple-400/10">
          <div className="flex gap-1.5 overflow-x-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CATEGORY_TREE.map((cat) => (
              <Link
                key={cat.slug}
                href={"/inzeraty?category=" + cat.slug}
                prefetch
                className="flex shrink-0 items-center gap-1.5 rounded-full border border-purple-400/15 bg-purple-500/[0.08] px-3 py-1.5 text-xs font-medium tracking-[-0.01em] text-ink-400 backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-400/40 hover:bg-brand-500/[0.12] hover:text-brand-700"
              >
                <CategoryIcon slug={cat.slug} className="h-3.5 w-3.5 text-brand-500/80" />
                {cat.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 pb-2 md:hidden">
          <SearchBar />
        </div>

        <nav className="hidden items-center gap-1 pb-1.5 lg:flex" aria-label="Hlavná navigácia">
          <MegaMenu />
          <Link href="/inzeraty" className="rounded-lg px-3 py-2 text-sm text-ink-500 transition-colors hover:bg-white/5 hover:text-ink-900">
            Všetky inzeráty
          </Link>
          <Link href="/externe-vyhladavanie" className="rounded-lg px-3 py-2 text-sm text-ink-500 transition-colors hover:bg-white/5 hover:text-ink-900">
            Hľadať na portáloch
          </Link>
          {!isLoggedIn && (
            <Link
              href="/profil/oblubene"
              className="ml-auto flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-ink-500 transition-colors hover:bg-white/5 hover:text-ink-900"
            >
              <Heart className="h-4 w-4" /> Obľúbené
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
