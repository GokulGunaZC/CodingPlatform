import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Code2, Trophy, ListChecks, Swords, FileCode, LogOut,
  User as UserIcon, Menu, X, ChevronDown, LayoutDashboard,
  Flame, ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthStore } from "@/store/auth.store";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/problems", label: "Problems", icon: FileCode },
  { to: "/contests", label: "Contests", icon: Swords },
  { to: "/submissions", label: "Submissions", icon: ListChecks },
  { to: "/leaderboard", label: "Leaderboard", icon: Trophy },
] as const;

function UserAvatar({ username }: { username: string }) {
  const initials = username.slice(0, 2).toUpperCase();
  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 border border-primary/30 text-xs font-semibold text-primary">
      {initials}
    </div>
  );
}

export function Header() {
  const { isAuthenticated, user, logout, role } = useAuthStore();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate({ to: "/login" });
  };

  return (
    <header className="z-50 border-b border-border/60 bg-background/85 backdrop-blur-md shrink-0">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-4 px-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 font-bold tracking-tight shrink-0">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <Code2 className="h-3.5 w-3.5" />
          </span>
          <span className="gradient-text text-[15px]">codearena</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-0.5 md:flex ml-2">
          {role === "Admin" && (
            <Link
              to="/admin"
              className="group relative flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium text-muted-foreground transition-all duration-150 hover:bg-accent/60 hover:text-foreground"
              activeProps={{ className: "group relative flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium text-foreground bg-accent/70" }}
            >
              <ShieldCheck className="h-3.5 w-3.5 opacity-70 group-hover:opacity-100 text-primary" />
              Admin
            </Link>
          )}
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="group relative flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium text-muted-foreground transition-all duration-150 hover:bg-accent/60 hover:text-foreground"
              activeProps={{
                className: "group relative flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium text-foreground bg-accent/70"
              }}
            >
              <item.icon className="h-3.5 w-3.5 opacity-70 group-hover:opacity-100" />
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div className="ml-auto flex items-center gap-2">
          {isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-accent/60 outline-none">
                  <UserAvatar username={user.username} />
                  <span className="hidden text-[13px] font-medium text-foreground sm:block">{user.username}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="flex items-center gap-2 py-2">
                  <UserAvatar username={user.username} />
                  <div className="flex flex-col">
                    <span className="text-[13px] font-semibold">{user.username}</span>
                    <span className="text-[11px] text-muted-foreground truncate">{user.email}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {role === "Admin" && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin" className="flex items-center gap-2">
                      <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                      Admin Dashboard
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild>
                  <Link to="/submissions" className="flex items-center gap-2">
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    My Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/submissions" className="flex items-center gap-2">
                    <ListChecks className="h-3.5 w-3.5" />
                    My Submissions
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/leaderboard" className="flex items-center gap-2">
                    <Flame className="h-3.5 w-3.5" />
                    Leaderboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut className="h-3.5 w-3.5 mr-2" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Button asChild variant="ghost" size="sm" className="text-[13px]">
                <Link to="/login">Sign in</Link>
              </Button>
              <Button asChild size="sm" className="text-[13px] glow-primary">
                <Link to="/register">Sign up free</Link>
              </Button>
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground transition-colors md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="border-t border-border/60 bg-background/95 backdrop-blur-md md:hidden animate-fade-in-up">
          <div className="mx-auto max-w-[1400px] px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm text-muted-foreground hover:bg-accent/60 hover:text-foreground transition-colors"
                activeProps={{ className: "flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm text-foreground bg-accent/70" }}
                onClick={() => setMobileOpen(false)}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
            {isAuthenticated && role === "Admin" && (
              <Link
                to="/admin"
                className="flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm text-primary hover:bg-accent/60 transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                <ShieldCheck className="h-4 w-4" />
                Admin Dashboard
              </Link>
            )}
            {!isAuthenticated && (
              <div className={cn("pt-2 flex gap-2 border-t border-border/40 mt-2")}>
                <Button asChild variant="outline" size="sm" className="flex-1">
                  <Link to="/login" onClick={() => setMobileOpen(false)}>Sign in</Link>
                </Button>
                <Button asChild size="sm" className="flex-1">
                  <Link to="/register" onClick={() => setMobileOpen(false)}>Sign up</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
