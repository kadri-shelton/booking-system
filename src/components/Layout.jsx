import { Outlet, Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Scissors, Users, Calendar, UserCircle, Menu, X, LogOut, Pencil, Check } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/AuthContext";

const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/appointments", label: "Appointments", icon: Calendar },
  { path: "/services", label: "Services", icon: Scissors },
  { path: "/staff", label: "Staff", icon: Users },
  { path: "/clients", label: "Clients", icon: UserCircle },
];

export default function Layout() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState("");
  const [savingName, setSavingName] = useState(false);
  const { user, logout, checkAppState } = useAuth();

  const userInitial = user?.email?.charAt(0)?.toUpperCase() || "?";
  const salonName = user?.salon_name || "My Salon";

  async function handleSaveName() {
    if (!newName.trim()) return;
    setSavingName(true);
    try {
      const token = localStorage.getItem("auth_token");
      await fetch("/api/auth/setup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ salonName: newName }),
      });
      await checkAppState();
      setEditingName(false);
    } catch (err) {
      console.error("Failed to save salon name");
    } finally {
      setSavingName(false);
    }
  }

  return (
    <div className="min-h-screen flex bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border relative overflow-hidden">

        {/* Subtle top glow */}
        <div className="absolute top-0 left-0 right-0 h-32 pointer-events-none"
          style={{ background: "radial-gradient(ellipse at top, hsl(28 40% 68% / 0.08), transparent 70%)" }} />

        {/* Salon name */}
        <div className="p-6 border-b border-sidebar-border relative">
          {editingName ? (
            <div className="flex items-center gap-2">
              <input
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSaveName();
                  if (e.key === "Escape") setEditingName(false);
                }}
                className="bg-sidebar-accent text-champagne font-heading text-lg font-semibold rounded px-2 py-1 w-full outline-none border border-sidebar-border focus:border-sidebar-primary"
              />
              <button
                onClick={handleSaveName}
                disabled={savingName}
                className="text-champagne hover:text-white transition-colors flex-shrink-0"
              >
                <Check className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 group">
              <h1 className="font-heading text-2xl font-semibold tracking-tight text-champagne flex-1 leading-tight">
                {salonName}
              </h1>
              <button
                onClick={() => { setNewName(salonName); setEditingName(true); }}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-sidebar-foreground/30 hover:text-champagne"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Gold divider line */}
          <div className="absolute bottom-0 left-6 right-6 h-px"
            style={{ background: "linear-gradient(90deg, transparent, hsl(34 46% 66% / 0.4), transparent)" }} />
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-0.5">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 relative group",
                  isActive
                    ? "sidebar-active-glow text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                )}
              >
                <item.icon className={cn(
                  "h-4 w-4 flex-shrink-0 transition-colors",
                  isActive ? "text-champagne" : "group-hover:text-champagne"
                )} />
                <span>{item.label}</span>
                {isActive && (
                  <div className="absolute right-3 w-1 h-1 rounded-full bg-champagne opacity-70" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom gold line */}
        <div className="mx-4 h-px mb-0"
          style={{ background: "linear-gradient(90deg, transparent, hsl(34 46% 66% / 0.25), transparent)" }} />

        {/* User section */}
        <div className="p-4">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-sidebar-accent transition-colors group">
            <div className="h-7 w-7 rounded-full flex items-center justify-center flex-shrink-0 border border-champagne/30"
              style={{ background: "linear-gradient(135deg, hsl(34 46% 66% / 0.3), hsl(34 46% 66% / 0.1))" }}>
              <span className="text-xs font-semibold text-champagne">{userInitial}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-sidebar-foreground/50 truncate">{user?.email || "Guest"}</p>
            </div>
            <button
              onClick={() => logout()}
              title="Logout"
              className="p-1 rounded text-sidebar-foreground/30 hover:text-champagne transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-sidebar text-sidebar-foreground border-b border-sidebar-border">
        <div className="flex items-center justify-between px-4 py-3">
          <h1 className="font-heading text-xl font-semibold text-champagne">{salonName}</h1>
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-full flex items-center justify-center border border-champagne/30"
              style={{ background: "linear-gradient(135deg, hsl(34 46% 66% / 0.3), transparent)" }}>
              <span className="text-xs font-semibold text-champagne">{userInitial}</span>
            </div>
            <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 text-sidebar-foreground/70">
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {mobileOpen && (
          <nav className="px-4 pb-4 space-y-0.5">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all",
                    isActive
                      ? "sidebar-active-glow text-sidebar-primary-foreground"
                      : "text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                  )}
                >
                  <item.icon className={cn("h-4 w-4", isActive && "text-champagne")} />
                  {item.label}
                </Link>
              );
            })}
            <button
              onClick={() => logout()}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/60 hover:bg-sidebar-accent transition-all"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </nav>
        )}
      </div>

      <main className="flex-1 lg:overflow-y-auto relative z-10">
        <div className="pt-16 lg:pt-0">
          <Outlet />
        </div>
      </main>
    </div>
  );
}