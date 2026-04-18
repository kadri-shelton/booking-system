import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/AuthContext";

export default function Setup() {
  const [salonName, setSalonName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { checkAppState } = useAuth();

  async function handleSave() {
    if (!salonName.trim()) return;
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("auth_token");

      if (!token) {
        setError("Not logged in. Please refresh and try again.");
        setLoading(false);
        return;
      }

      const res = await fetch("/api/auth/setup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ salonName }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong");
        setLoading(false);
        return;
      }

      await checkAppState();
      window.location.href = "/";
    } catch (err) {
      setError("Cannot connect to server. Is server.js running on port 3001?");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md bg-card rounded-2xl border border-border shadow-xl p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="text-4xl mb-4">✨</div>
          <h1 className="font-heading text-2xl font-semibold">Welcome!</h1>
          <p className="text-muted-foreground text-sm">
            Let's set up your salon. You can change this later.
          </p>
        </div>

        {error && (
          <div className="bg-destructive/10 text-destructive text-sm px-4 py-3 rounded-lg border border-destructive/20">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <Label>Salon Name</Label>
          <Input
            placeholder="e.g. Belle Beauty Studio"
            value={salonName}
            onChange={(e) => setSalonName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
            autoFocus
          />
        </div>

        <Button
          onClick={handleSave}
          disabled={!salonName.trim() || loading}
          className="w-full h-11 text-base"
        >
          {loading ? "Saving..." : "Get Started →"}
        </Button>
      </div>
    </div>
  );
}