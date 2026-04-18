import { useState, useEffect } from "react";
import { sql } from "@/api/db";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

const ROLES = ["Stylist", "Nail Technician", "Esthetician", "Makeup Artist", "Massage Therapist", "Manager"];

export default function StaffDialog({ open, onOpenChange, onSaved, editStaff }) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "", role: "", email: "", phone: "",
  });

  useEffect(() => {
    if (editStaff) {
      setForm({
        name: editStaff.name || "",
        role: editStaff.role || "",
        email: editStaff.email || "",
        phone: editStaff.phone || "",
      });
    } else {
      setForm({ name: "", role: "", email: "", phone: "" });
    }
  }, [editStaff, open]);

  async function handleSave() {
    setSaving(true);
    if (editStaff) {
      await sql`
        UPDATE staff SET
          name = ${form.name},
          role = ${form.role},
          email = ${form.email},
          phone = ${form.phone},
          is_active = true
        WHERE id = ${editStaff.id}
      `;
    } else {
      await sql`
        INSERT INTO staff (name, role, email, phone, is_active)
        VALUES (${form.name}, ${form.role}, ${form.email}, ${form.phone}, true)
      `;
    }
    setSaving(false);
    onSaved();
    onOpenChange(false);
  }

  const canSave = form.name && form.role;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">
            {editStaff ? "Edit Staff" : "Add Staff Member"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div>
            <Label>Full Name</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jane Smith" />
          </div>
          <div>
            <Label>Role</Label>
            <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
              <SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger>
              <SelectContent>
                {ROLES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="jane@salon.com" />
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="(555) 123-4567" />
            </div>
          </div>
          <Button onClick={handleSave} disabled={!canSave || saving} className="w-full">
            {saving ? "Saving..." : editStaff ? "Update Staff" : "Add Staff"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}