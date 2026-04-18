import { useState, useEffect } from "react";
import { sql } from "@/api/db";
import { Plus, Search, Edit2, Trash2, Mail, Phone, UserCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editClient, setEditClient] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", notes: "" });
  const [saving, setSaving] = useState(false);

  async function loadClients() {
    const data = await sql`SELECT * FROM clients ORDER BY created_date DESC LIMIT 200`;
    setClients(data);
    setLoading(false);
  }

  useEffect(() => { loadClients(); }, []);

  useEffect(() => {
    if (editClient) {
      setForm({
        name: editClient.name || "",
        email: editClient.email || "",
        phone: editClient.phone || "",
        notes: editClient.notes || "",
      });
    } else {
      setForm({ name: "", email: "", phone: "", notes: "" });
    }
  }, [editClient, dialogOpen]);

  async function handleSave() {
    setSaving(true);
    if (editClient) {
      await sql`
        UPDATE clients SET
          name = ${form.name},
          email = ${form.email},
          phone = ${form.phone},
          notes = ${form.notes}
        WHERE id = ${editClient.id}
      `;
    } else {
      await sql`
        INSERT INTO clients (name, email, phone, notes)
        VALUES (${form.name}, ${form.email}, ${form.phone}, ${form.notes})
      `;
    }
    setSaving(false);
    setDialogOpen(false);
    loadClients();
  }

  async function handleDelete() {
    await sql`DELETE FROM clients WHERE id = ${deleteId}`;
    setDeleteId(null);
    loadClients();
  }

  const filtered = clients.filter((c) =>
    !search || c.name?.toLowerCase().includes(search.toLowerCase()) || c.email?.toLowerCase().includes(search.toLowerCase())
  );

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
          <h1 className="font-heading text-3xl font-semibold tracking-tight">Clients</h1>
          <p className="text-muted-foreground text-sm mt-1">{clients.length} clients</p>
        </div>
        <Button className="gap-2 shadow-lg shadow-primary/20" onClick={() => { setEditClient(null); setDialogOpen(true); }}>
          <Plus className="h-4 w-4" /> Add Client
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search clients..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="bg-card rounded-xl border border-border divide-y divide-border">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <UserCircle className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">No clients found</p>
          </div>
        ) : (
          filtered.map((client) => (
            <div key={client.id} className="flex items-center p-4 hover:bg-muted/50 transition-colors group">
              <div className="h-10 w-10 rounded-full bg-accent flex items-center justify-center flex-shrink-0">
                <span className="font-heading font-semibold text-accent-foreground">
                  {client.name?.charAt(0)?.toUpperCase()}
                </span>
              </div>
              <div className="ml-4 flex-1 min-w-0">
                <p className="font-medium text-sm">{client.name}</p>
                <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                  {client.email && (
                    <span className="flex items-center gap-1 truncate">
                      <Mail className="h-3 w-3" /> {client.email}
                    </span>
                  )}
                  {client.phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="h-3 w-3" /> {client.phone}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditClient(client); setDialogOpen(true); }}>
                  <Edit2 className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setDeleteId(client.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">
              {editClient ? "Edit Client" : "Add Client"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <Label>Full Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Client name" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" />
              </div>
              <div>
                <Label>Phone</Label>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="(555) 123-4567" />
              </div>
            </div>
            <div>
              <Label>Notes</Label>
              <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} placeholder="Preferences, allergies, etc." />
            </div>
            <Button onClick={handleSave} disabled={!form.name || saving} className="w-full">
              {saving ? "Saving..." : editClient ? "Update Client" : "Add Client"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this client?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}