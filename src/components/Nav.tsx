import Link from "next/link";
import { SearchBar } from "./SearchBar";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

export function Nav() {
  return (
    <header className="border-b border-border bg-surface/80 backdrop-blur sticky top-0 z-10">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-6 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Logo />
          <span>Review&nbsp;Critique</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm text-muted">
          <Link href="/" className="hover:text-foreground">
            Browse
          </Link>
          <Link href="/insights" className="hover:text-foreground">
            Insights
          </Link>
          <Link href="/import" className="hover:text-foreground">
            Import
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <SearchBar />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
