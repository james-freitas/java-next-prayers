"use client";
import { useEffect, useState } from "react";
import { Plus, BookOpen, Loader2, HandHeart } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { prayerSchema, type PrayerInput } from "@/lib/validations";
import { useApi } from "@/lib/use-api";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Spring Boot with SNAKE_CASE Jackson strategy
type Reason = { id: string; title: string };
type Person = { id: string; name: string; avatar_color: string; reasons: Reason[] };
type Prayer = {
  id: string; notes?: string; prayed_at: string;
  person: { id: string; name: string; avatar_color: string };
  reason?: { id: string; title: string } | null;
};

export default function PrayersPage() {
  const { get, post } = useApi();
  const [prayers, setPrayers]   = useState<Prayer[]>([]);
  const [persons, setPersons]   = useState<Person[]>([]);
  const [loading, setLoading]   = useState(true);
  const [open, setOpen]         = useState(false);
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState("");
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<PrayerInput>({
    resolver: zodResolver(prayerSchema),
  });
  const personId = watch("person_id");

  useEffect(() => {
    Promise.all([get<Prayer[]>("/prayers"), get<Person[]>("/persons")])
      .then(([pr, pe]) => { setPrayers(pr); setPersons(pe); setLoading(false); })
      .catch((e) => { setError(e instanceof Error ? e.message : "Erro ao carregar dados."); setLoading(false); });
  }, []); // eslint-disable-line

  useEffect(() => {
    setSelectedPerson(persons.find((p) => p.id === personId) ?? null);
    setValue("reason_id", null);
  }, [personId, persons, setValue]);

  const addPrayer = async (data: PrayerInput) => {
    setSaving(true);
    setError("");
    try {
      const newPrayer = await post<Prayer>("/prayers", {
        person_id: data.person_id,
        reason_id: data.reason_id ?? null,
        notes: data.notes,
      });
      setPrayers((prev) => [newPrayer, ...prev]);
      reset();
      setOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao registrar oração.");
    } finally {
      setSaving(false);
    }
  };

  const grouped = prayers.reduce<Record<string, Prayer[]>>((acc, p) => {
    const date = new Date(p.prayed_at).toLocaleDateString("pt-BR", {
      weekday: "long", day: "numeric", month: "long",
    });
    (acc[date] ??= []).push(p);
    return acc;
  }, {});

  return (
    <div className="space-y-6 animate-fade-in">
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 flex items-start justify-between gap-2">
          <span>{error}</span>
          <button onClick={() => setError("")} className="shrink-0 text-red-400 hover:text-red-700">✕</button>
        </div>
      )}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Orações</h1>
          <p className="mt-1 text-stone-500">Histórico das suas orações registradas</p>
        </div>

        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
          <DialogTrigger asChild>
            <Button variant="amber" disabled={persons.length === 0}>
              <Plus className="h-4 w-4" /> Registrar oração
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Registrar oração</DialogTitle>
              <DialogDescription>Por quem você orou agora?</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(addPrayer)} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Pessoa *</Label>
                <Select onValueChange={(v) => setValue("person_id", v)}>
                  <SelectTrigger><SelectValue placeholder="Selecione uma pessoa" /></SelectTrigger>
                  <SelectContent>
                    {persons.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        <span className="flex items-center gap-2">
                          <span className="inline-flex h-4 w-4 rounded-full" style={{ backgroundColor: p.avatar_color }} />
                          {p.name}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.person_id && <p className="text-xs text-red-600">{errors.person_id.message}</p>}
              </div>

              {selectedPerson && (selectedPerson.reasons?.length ?? 0) > 0 && (
                <div className="space-y-1.5">
                  <Label>Motivo (opcional)</Label>
                  <Select onValueChange={(v) => setValue("reason_id", v)}>
                    <SelectTrigger><SelectValue placeholder="Selecione um motivo" /></SelectTrigger>
                    <SelectContent>
                      {selectedPerson.reasons.map((r) => (
                        <SelectItem key={r.id} value={r.id}>{r.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-1.5">
                <Label>Notas</Label>
                <Textarea placeholder="O que você orou? (opcional)" {...register("notes")} />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
                <Button type="submit" variant="amber" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  <HandHeart className="h-4 w-4" /> Registrar
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {persons.length === 0 && !loading && (
        <Card>
          <CardContent className="py-10 text-center text-sm text-stone-500">
            Adicione pessoas na aba <strong>Pessoas</strong> antes de registrar orações.
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-stone-400" /></div>
      ) : prayers.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <BookOpen className="mx-auto mb-3 h-10 w-10 text-stone-300" />
            <p className="font-medium text-stone-600">Nenhuma oração registrada</p>
            <p className="mt-1 text-sm text-stone-400">Clique em "Registrar oração" para começar.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([date, items]) => (
            <div key={date}>
              <h2 className="mb-3 text-sm font-semibold capitalize text-stone-500">{date}</h2>
              <div className="space-y-2">
                {items.map((prayer) => (
                  <Card key={prayer.id}>
                    <CardContent className="flex items-start gap-4 p-4">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                        style={{ backgroundColor: prayer.person.avatar_color }}>
                        {prayer.person.name[0].toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-stone-900">{prayer.person.name}</span>
                          {prayer.reason && <Badge variant="amber">{prayer.reason.title}</Badge>}
                        </div>
                        {prayer.notes && <p className="mt-1 text-sm text-stone-500 line-clamp-3">{prayer.notes}</p>}
                      </div>
                      <time className="shrink-0 text-xs text-stone-400 mt-0.5">
                        {new Date(prayer.prayed_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                      </time>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
