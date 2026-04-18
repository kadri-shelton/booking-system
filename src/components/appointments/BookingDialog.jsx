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

const TIME_SLOTS = [];
for (let h = 8; h <= 20; h++) {
  for (let m = 0; m < 60; m += 30) {
    const hh = h.toString().padStart(2, "0");
    const mm = m.toString().padStart(2, "0");
    TIME_SLOTS.push(`${hh}:${mm}`);
  }
}

export default function BookingDialog({ open, onOpenChange, onBooked, editAppointment }) {
  const [services, setServices] = useState([]);
  const [staffList, setStaff] = useState([]);
  const [clients, setClients] = useState([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    client_name: "", client_id: "", staff_id: "", service_id: "",
    date: "", time: "", notes: "", status: "Scheduled",
  });

  useEffect(() => {
    async function load() {
      const [svcs, stf, cls] = await Promise.all([
        sql`SELECT * FROM services WHERE is_active = true`,
        sql`SELECT * FROM staff WHERE is_active = true`,
        sql`SELECT * FROM clients ORDER BY created_date DESC LIMIT 100`,
      ]);
      setServices(svcs);
      setStaff(stf);
      setClients(cls);
    }
    load();
  }, [open]);

  useEffect(() => {
    if (editAppointment) {
      setForm({
        client_name: editAppointment.client_name || "",
        client_id: editAppointment.client_id || "",
        staff_id: editAppointment.staff_id || "",
        service_id: editAppointment.service_id || "",
        date: editAppointment.date || "",
        time: editAppointment.time || "",
        notes: editAppointment.notes || "",
        status: editAppointment.status || "Scheduled",
      });
    } else {
      setForm({
        client_name: "", client_id: "", staff_id: "", service_id: "",
        date: "", time: "", notes: "", status: "Scheduled",
      });
    }
  }, [editAppointment, open]);

  const selectedService = services.find((s) => s.id === form.service_id);

  async function handleSave() {
    setSaving(true);

    let clientId = form.client_id;

    if (!clientId && form.client_name) {
      const existing = await sql`
        SELECT id FROM clients 
        WHERE LOWER(name) = LOWER(${form.client_name}) 
        LIMIT 1
      `;
      if (existing.length > 0) {
        clientId = existing[0].id;
      } else {
        const [newClient] = await sql`
          INSERT INTO clients (name) VALUES (${form.client_name}) RETURNING id
        `;
        clientId = newClient.id;
      }
    }

    const data = {
      client_name: form.client_name,
      client_id: clientId,
      staff_id: form.staff_id,
      service_id: form.service_id,
      date: form.date,
      time: form.time,
      notes: form.notes,
      status: form.status,
      service_name: selectedService?.name || "",
      staff_name: staffList.find((s) => s.id === form.staff_id)?.name || "",
      duration: selectedService?.duration || 0,
      price: selectedService?.price || 0,
    };

    if (editAppointment) {
      await sql`
        UPDATE appointments SET
          client_name = ${data.client_name},
          client_id = ${data.client_id},
          staff_id = ${data.staff_id},
          service_id = ${data.service_id},
          date = ${data.date},
          time = ${data.time},
          notes = ${data.notes},
          status = ${data.status},
          service_name = ${data.service_name},
          staff_name = ${data.staff_name},
          duration = ${data.duration},
          price = ${data.price}
        WHERE id = ${editAppointment.id}
      `;
    } else {
      await sql`
        INSERT INTO appointments
          (client_name, client_id, staff_id, service_id, date, time, notes, status, service_name, staff_name, duration, price)
        VALUES
          (${data.client_name}, ${data.client_id}, ${data.staff_id}, ${data.service_id},
           ${data.date}, ${data.time}, ${data.notes}, ${data.status},
           ${data.service_name}, ${data.staff_name}, ${data.duration}, ${data.price})
      `;
    }

    setSaving(false);
    onBooked();
    onOpenChange(false);
  }

  const canSave = form.client_name && form.staff_id && form.service_id && form.date && form.time;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">
            {editAppointment ? "Edit Appointment" : "New Booking"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div>
            <Label>Client</Label>
            <Input
              placeholder="Client name"
              value={form.client_name}
              onChange={(e) => setForm({ ...form, client_name: e.target.value, client_id: "" })}
              list="clients-list"
            />
            <datalist id="clients-list">
              {clients.map((c) => (
                <option key={c.id} value={c.name} />
              ))}
            </datalist>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Service</Label>
              <Select value={form.service_id} onValueChange={(v) => setForm({ ...form, service_id: v })}>
                <SelectTrigger><SelectValue placeholder="Select service" /></SelectTrigger>
                <SelectContent>
                  {services.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} — ${s.price}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Stylist</Label>
              <Select value={form.staff_id} onValueChange={(v) => setForm({ ...form, staff_id: v })}>
                <SelectTrigger><SelectValue placeholder="Select staff" /></SelectTrigger>
                <SelectContent>
                  {staffList.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Date</Label>
              <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div>
              <Label>Time</Label>
              <Select value={form.time} onValueChange={(v) => setForm({ ...form, time: v })}>
                <SelectTrigger><SelectValue placeholder="Select time" /></SelectTrigger>
                <SelectContent>
                  {TIME_SLOTS.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {editAppointment && (
            <div>
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Scheduled", "Confirmed", "In Progress", "Completed", "Cancelled", "No Show"].map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div>
            <Label>Notes</Label>
            <Textarea
              placeholder="Any special requests..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
            />
          </div>

          {selectedService && (
            <div className="bg-accent rounded-lg p-3 text-sm">
              <span className="font-medium">{selectedService.name}</span>
              <span className="text-muted-foreground"> — {selectedService.duration} min • ${selectedService.price}</span>
            </div>
          )}

          <Button onClick={handleSave} disabled={!canSave || saving} className="w-full">
            {saving ? "Saving..." : editAppointment ? "Update Appointment" : "Book Appointment"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}