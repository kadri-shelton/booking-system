import { useState, useEffect } from "react";
import { sql } from "@/api/db";
import { Calendar, Users, DollarSign, Plus, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import StatCard from "@/components/dashboard/StatCard";
import AppointmentRow from "@/components/dashboard/AppointmentRow";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { useAuth } from "@/lib/AuthContext";

export default function Dashboard() {
  const [appointments, setAppointments] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    async function load() {
      const [appts, cls] = await Promise.all([
        sql`SELECT * FROM appointments ORDER BY date DESC LIMIT 200`,
        sql`SELECT * FROM clients ORDER BY created_date DESC LIMIT 50`,
      ]);
      setAppointments(appts);
      setClients(cls);
      setLoading(false);
    }
    load();
  }, []);

  const today = format(new Date(), "yyyy-MM-dd");
  const monthStart = format(startOfMonth(new Date()), "yyyy-MM-dd");
  const monthEnd = format(endOfMonth(new Date()), "yyyy-MM-dd");

  const todayAppointments = appointments.filter((a) => a.date === today);
  const todayRevenue = todayAppointments
    .filter((a) => a.status === "Completed")
    .reduce((sum, a) => sum + (Number(a.price) || 0), 0);
  const monthRevenue = appointments
    .filter((a) => a.status === "Completed" && a.date >= monthStart && a.date <= monthEnd)
    .reduce((sum, a) => sum + (Number(a.price) || 0), 0);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 18 ? "Good Afternoon" : "Good Evening";

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-6 h-6 border-2 border-muted border-t-foreground rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-1">
            {format(new Date(), "EEEE, MMMM d, yyyy")}
          </p>
          <h1 className="font-heading font-semibold text-foreground leading-none">
            {greeting}
          </h1>
        </div>
        <Link to="/appointments?new=true">
          <Button className="gap-2 shadow-lg">
            <Plus className="h-4 w-4" />
            New Booking
          </Button>
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Calendar, label: "Today's Bookings", value: todayAppointments.length, subtitle: `${appointments.filter(a => a.status === 'Scheduled' && a.date === today).length} upcoming` },
          { icon: DollarSign, label: "Today's Revenue", value: `$${todayRevenue.toFixed(0)}`, subtitle: "From completed" },
          { icon: TrendingUp, label: "Month Revenue", value: `$${monthRevenue.toFixed(0)}`, subtitle: format(new Date(), "MMMM yyyy") },
          { icon: Users, label: "Total Clients", value: clients.length, subtitle: "All time" },
        ].map((stat) => (
          <div key={stat.label} className="luxury-panel stat-accent rounded-xl p-5 relative card-hover border border-border">
            <div className="flex items-start justify-between mb-3">
              <p className="text-xs tracking-[0.12em] uppercase text-muted-foreground">{stat.label}</p>
              <div className="h-8 w-8 rounded-lg bg-accent flex items-center justify-center">
                <stat.icon className="h-3.5 w-3.5 text-champagne" />
              </div>
            </div>
            <p className="font-heading text-3xl font-semibold text-foreground leading-none mb-1">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
          </div>
        ))}
      </div>

      {/* Today's Schedule */}
      <div className="luxury-panel rounded-xl border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-heading text-xl font-semibold">Today's Schedule</h2>
          <span className="text-xs tracking-widest uppercase text-muted-foreground">
            {format(new Date(), "MMM d")}
          </span>
        </div>
        <div className="divide-y divide-border">
          {todayAppointments.length === 0 ? (
            <div className="p-14 text-center">
              <Calendar className="h-8 w-8 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">No appointments today</p>
              <Link to="/appointments?new=true">
                <Button variant="outline" size="sm" className="mt-4">
                  Book an appointment
                </Button>
              </Link>
            </div>
          ) : (
            todayAppointments
              .sort((a, b) => (a.time || "").localeCompare(b.time || ""))
              .map((appt) => <AppointmentRow key={appt.id} appointment={appt} />)
          )}
        </div>
      </div>
    </div>
  );
}