import { useState, useEffect } from "react";
import { sql } from "@/api/db";
import { Plus, Search, Filter, Trash2, Edit2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import AppointmentRow from "@/components/dashboard/AppointmentRow";
import BookingDialog from "@/components/appointments/BookingDialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const statusColors = {
  "Scheduled": "bg-blue-50 text-blue-700 border-blue-200",
  "Confirmed": "bg-emerald-50 text-emerald-700 border-emerald-200",
  "In Progress": "bg-amber-50 text-amber-700 border-amber-200",
  "Completed": "bg-green-50 text-green-700 border-green-200",
  "Cancelled": "bg-red-50 text-red-700 border-red-200",
  "No Show": "bg-gray-50 text-gray-700 border-gray-200",
};

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editAppt, setEditAppt] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const urlParams = new URLSearchParams(window.location.search);
  useEffect(() => {
    if (urlParams.get("new") === "true") {
      setDialogOpen(true);
      window.history.replaceState({}, "", "/appointments");
    }
  }, []);

  async function loadAppointments() {
    const data = await sql`SELECT * FROM appointments ORDER BY date DESC LIMIT 200`;
    setAppointments(data);
    setLoading(false);
  }

  useEffect(() => { loadAppointments(); }, []);

  const filtered = appointments.filter((a) => {
    const matchSearch = !search ||
      a.client_name?.toLowerCase().includes(search.toLowerCase()) ||
      a.service_name?.toLowerCase().includes(search.toLowerCase()) ||
      a.staff_name?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  async function handleDelete() {
    await sql`DELETE FROM appointments WHERE id = ${deleteId}`;
    setDeleteId(null);
    loadAppointments();
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-semibold tracking-tight">Appointments</h1>
          <p className="text-muted-foreground text-sm mt-1">{appointments.length} total bookings</p>
        </div>
        <Button className="gap-2 shadow-lg shadow-primary/20" onClick={() => { setEditAppt(null); setDialogOpen(true); }}>
          <Plus className="h-4 w-4" /> New Booking
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search appointments..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {["Scheduled", "Confirmed", "In Progress", "Completed", "Cancelled", "No Show"].map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="bg-card rounded-xl border border-border divide-y divide-border">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground text-sm">
            No appointments found
          </div>
        ) : (
          filtered.map((appt) => (
            <div key={appt.id} className="flex items-center group">
              <div className="flex-1">
                <AppointmentRow appointment={appt} />
              </div>
              <div className="flex items-center gap-1 pr-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditAppt(appt); setDialogOpen(true); }}>
                  <Edit2 className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setDeleteId(appt.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <BookingDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onBooked={loadAppointments}
        editAppointment={editAppt}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this appointment?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}