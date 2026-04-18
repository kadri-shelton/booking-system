import { useState, useEffect } from "react";
import { sql } from "@/api/db";
import { Plus, Edit2, Trash2, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import StaffDialog from "@/components/staff/StaffDialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const roleColors = {
  "Stylist": "bg-purple-100 text-purple-700",
  "Nail Technician": "bg-pink-100 text-pink-700",
  "Esthetician": "bg-teal-100 text-teal-700",
  "Makeup Artist": "bg-rose-100 text-rose-700",
  "Massage Therapist": "bg-blue-100 text-blue-700",
  "Manager": "bg-amber-100 text-amber-700",
};

export default function Staff() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editStaff, setEditStaff] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  async function loadStaff() {
    const data = await sql`SELECT * FROM staff ORDER BY created_date DESC`;
    setStaff(data);
    setLoading(false);
  }

  useEffect(() => { loadStaff(); }, []);

  async function handleDelete() {
    await sql`DELETE FROM staff WHERE id = ${deleteId}`;
    setDeleteId(null);
    loadStaff();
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
          <h1 className="font-heading text-3xl font-semibold tracking-tight">Staff</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your team members</p>
        </div>
        <Button className="gap-2 shadow-lg shadow-primary/20" onClick={() => { setEditStaff(null); setDialogOpen(true); }}>
          <Plus className="h-4 w-4" /> Add Staff
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {staff.map((member) => (
          <div
            key={member.id}
            className="bg-card rounded-xl border border-border p-6 hover:shadow-md hover:shadow-primary/5 transition-all duration-300 group"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-accent flex items-center justify-center">
                  <span className="font-heading text-lg font-semibold text-accent-foreground">
                    {member.name?.charAt(0)?.toUpperCase()}
                  </span>
                </div>
                <div>
                  <h3 className="font-medium">{member.name}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleColors[member.role] || "bg-muted text-muted-foreground"}`}>
                    {member.role}
                  </span>
                </div>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditStaff(member); setDialogOpen(true); }}>
                  <Edit2 className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setDeleteId(member.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              {member.email && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="h-3.5 w-3.5" />
                  <span className="truncate">{member.email}</span>
                </div>
              )}
              {member.phone && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="h-3.5 w-3.5" />
                  <span>{member.phone}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {staff.length === 0 && (
        <div className="text-center py-20">
          <p className="text-muted-foreground">No staff members yet. Add your team to get started.</p>
        </div>
      )}

      <StaffDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSaved={loadStaff}
        editStaff={editStaff}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this staff member?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">Remove</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}