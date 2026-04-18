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
import { Textarea } from "@/components/ui/textarea";

const CATEGORIES = ["Hair", "Nails", "Skin", "Makeup", "Massage", "Other"];

export default function ServiceDialog({ open, onOpenChange, onSaved, editService }) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "", category: "", duration: "", price: "", description: "",
  });

  useEffect(() => {
    if (editService) {
      setForm({
        name: editService.name || "",
        category: editService.category || "",
        duration: editService.duration?.toString() || "",
        price: editService.price?.toString() || "",
        description: editService.description || "",
      });
    } else {
      setForm({ name: "", category: "", duration: "", price: "", description: "" });
    }
  }, [editService, open]);

  async function handleSave() {
    setSaving(true);
    const duration = parseInt(form.duration) || 0;
    const price = parseFloat(form.price) || 0;

    if (editService) {
      await sql`
        UPDATE services SET
          name = ${form.name},
          category = ${form.category},
          duration = ${duration},
          price = ${price},
          description = ${form.description},
          is_active = true
        WHERE id = ${editService.id}
      `;
    } else {
      await sql`
        INSERT INTO services (name, category, duration, price, description, is_active)
        VALUES (${form.name}, ${form.category}, ${duration}, ${price}, ${form.description}, true)
      `;
    }

    setSaving(false);
    onSaved();
    onOpenChange(false);
  }

  const canSave = form.name && form.category && form.duration && form.price;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">
            {editService ? "Edit Service" : "Add Service"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div>
            <Label>Service Name</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Haircut & Blowdry" />
          </div>
          <div>
            <Label>Category</Label>
            <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
              <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Duration (min)</Label>
              <Input type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="60" />
            </div>
            <div>
              <Label>Price ($)</Label>
              <Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="50" />
            </div>
          </div>
          <div>
            <Label>Description</Label>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="Optional description..." />
          </div>
          <Button onClick={handleSave} disabled={!canSave || saving} className="w-full">
            {saving ? "Saving..." : editService ? "Update Service" : "Add Service"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}