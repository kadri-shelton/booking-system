import { useState, useEffect } from "react";
import { sql } from "@/api/db";
import { Plus, Edit2, Trash2, Clock, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import ServiceDialog from "@/components/services/ServiceDialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const categoryIcons = {
  Hair: "✂️", Nails: "💅", Skin: "✨", Makeup: "💄", Massage: "💆", Other: "🌟",
};

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editService, setEditService] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  async function loadServices() {
    const data = await sql`SELECT * FROM services ORDER BY created_date DESC`;
    setServices(data);
    setLoading(false);
  }

  useEffect(() => { loadServices(); }, []);

  async function handleDelete() {
    await sql`DELETE FROM services WHERE id = ${deleteId}`;
    setDeleteId(null);
    loadServices();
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
          <h1 className="font-heading text-3xl font-semibold tracking-tight">Services</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your salon's service menu</p>
        </div>
        <Button className="gap-2 shadow-lg shadow-primary/20" onClick={() => { setEditService(null); setDialogOpen(true); }}>
          <Plus className="h-4 w-4" /> Add Service
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {services.map((service) => (
          <div
            key={service.id}
            className="bg-card rounded-xl border border-border p-6 hover:shadow-md hover:shadow-primary/5 transition-all duration-300 group"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{categoryIcons[service.category] || "🌟"}</span>
                <div>
                  <h3 className="font-medium">{service.name}</h3>
                  <p className="text-xs text-muted-foreground">{service.category}</p>
                </div>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditService(service); setDialogOpen(true); }}>
                  <Edit2 className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setDeleteId(service.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
            {service.description && (
              <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{service.description}</p>
            )}
            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border">
              <div className="flex items-center gap-1.5 text-sm">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                <span>{service.duration} min</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm font-medium">
                <DollarSign className="h-3.5 w-3.5 text-muted-foreground" />
                <span>${service.price}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {services.length === 0 && (
        <div className="text-center py-20">
          <p className="text-muted-foreground">No services yet. Add your first service to get started.</p>
        </div>
      )}

      <ServiceDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSaved={loadServices}
        editService={editService}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this service?</AlertDialogTitle>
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