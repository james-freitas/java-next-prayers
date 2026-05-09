"use client";
import { useEffect, useState } from "react";
import { Plus, Trash2, Users, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { personSchema, reasonSchema, type PersonInput, type ReasonInput } from "@/lib/validations";
import { useApi } from "@/lib/use-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";

// Spring Boot with SNAKE_CASE strategy
type Reason = { id: string; title: string; description?: string; active: boolean };
type Person = {
  id: string; name: string; description?: string;
  avatar_color: string; reasons: Reason[]; prayer_count: number;
};

const COLORS = ["#f59e0b","#10b981","#6366f1","#ef4444","#8b5cf6","#0ea5e9","#f97316","#ec4899"];

export default function PersonsPage() {
  const { get, post, del } = useApi();
  const [persons, setPersons] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [openAdd, setOpenAdd] = useState(false);
  const [openReason, setOpenReason] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const personForm = useForm<PersonInput>({
    resolver: zodResolver(personSchema),
    defaultValues: { avatar_color: COLORS[0] },
  });
  const reasonForm = useForm<ReasonInput>({ resolver: zodResolver(reasonSchema) });

  const fetchPersons = async () => {
    try {
      const data = await get<Person[]>("/persons");
      setPersons(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao carregar pessoas.");
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchPersons(); }, []); // eslint-disable-line

  const addPerson = async (data: PersonInput) => {
    setSaving(true);
    setError("");
    try {
      await post("/persons", { name: data.name, description: data.description, avatar_color: data.avatar_color });
      await fetchPersons();
      personForm.reset({ avatar_color: COLORS[0] });
      setOpenAdd(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao criar pessoa.");
    } finally {
      setSaving(false);
    }
  };

  const deletePerson = async (id: string) => {
    if (!confirm("Remover esta pessoa?")) return;
    try {
      await del(`/persons/${id}`);
      setPersons((prev) => prev.filter((p) => p.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao remover pessoa.");
    }
  };

  const addReason = async (data: ReasonInput) => {
    setSaving(true);
    setError("");
    try {
      await post("/persons/reasons", { person_id: data.person_id, title: data.title, description: data.description });
      await fetchPersons();
      reasonForm.reset();
      setOpenReason(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao criar motivo.");
    } finally {
      setSaving(false);
    }
  };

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
          <h1 className="text-3xl font-bold">Pessoas</h1>
          <p className="mt-1 text-stone-500">Gerencie as pessoas pelas quais você ora</p>
        </div>

        <Dialog open={openAdd} onOpenChange={setOpenAdd}>
          <DialogTrigger asChild>
            <Button variant="amber"><Plus className="h-4 w-4" /> Adicionar</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nova pessoa</DialogTitle>
              <DialogDescription>Adicione uma pessoa pela qual deseja orar</DialogDescription>
            </DialogHeader>
            <form onSubmit={personForm.handleSubmit(addPerson)} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Nome *</Label>
                <Input placeholder="Nome da pessoa" {...personForm.register("name")} />
                {personForm.formState.errors.name && (
                  <p className="text-xs text-red-600">{personForm.formState.errors.name.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label>Descrição</Label>
                <Textarea placeholder="Contexto opcional…" {...personForm.register("description")} />
              </div>
              <div className="space-y-1.5">
                <Label>Cor do avatar</Label>
                <div className="flex gap-2 flex-wrap">
                  {COLORS.map((c) => (
                    <button key={c} type="button"
                      onClick={() => personForm.setValue("avatar_color", c)}
                      className="h-7 w-7 rounded-full border-2 transition-transform hover:scale-110"
                      style={{ backgroundColor: c, borderColor: personForm.watch("avatar_color") === c ? "#1c1917" : "transparent" }}
                    />
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setOpenAdd(false)}>Cancelar</Button>
                <Button type="submit" variant="amber" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />} Salvar
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-stone-400" /></div>
      ) : persons.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Users className="mx-auto mb-3 h-10 w-10 text-stone-300" />
            <p className="font-medium text-stone-600">Nenhuma pessoa adicionada</p>
            <p className="mt-1 text-sm text-stone-400">Clique em "Adicionar" para começar.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {persons.map((person) => (
            <Card key={person.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base font-bold text-white"
                    style={{ backgroundColor: person.avatar_color }}>
                    {person.name[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-base">{person.name}</CardTitle>
                    {person.description && <p className="mt-0.5 text-sm text-stone-500 line-clamp-2">{person.description}</p>}
                    <div className="mt-1.5 flex items-center gap-2">
                      <Badge variant="secondary">{person.prayer_count} orações</Badge>
                      <Badge variant="outline">{person.reasons?.length ?? 0} motivos</Badge>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="shrink-0 text-stone-400 hover:text-red-600"
                    onClick={() => deletePerson(person.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="pt-0 space-y-2">
                {(person.reasons?.length ?? 0) > 0 && (
                  <div>
                    <button onClick={() => setExpanded(expanded === person.id ? null : person.id)}
                      className="flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-stone-800">
                      {expanded === person.id ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                      Ver motivos de oração
                    </button>
                    {expanded === person.id && (
                      <ul className="mt-2 space-y-1">
                        {person.reasons.map((r) => (
                          <li key={r.id} className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm">
                            <span className="mt-0.5 text-amber-500">✦</span>
                            <span className="font-medium text-stone-800">{r.title}
                              {r.description && <span className="ml-1 font-normal text-stone-500">— {r.description}</span>}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                <Dialog open={openReason === person.id}
                  onOpenChange={(o) => { setOpenReason(o ? person.id : null); reasonForm.reset({ person_id: person.id }); }}>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="sm" className="text-xs text-stone-400 hover:text-stone-700 px-0">
                      <Plus className="h-3.5 w-3.5" /> Adicionar motivo
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Motivo de oração</DialogTitle>
                      <DialogDescription>Para {person.name}</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={reasonForm.handleSubmit(addReason)} className="space-y-4">
                      <input type="hidden" {...reasonForm.register("person_id")} value={person.id} />
                      <div className="space-y-1.5">
                        <Label>Título *</Label>
                        <Input placeholder="Ex: Saúde, Família…" {...reasonForm.register("title")} />
                        {reasonForm.formState.errors.title && (
                          <p className="text-xs text-red-600">{reasonForm.formState.errors.title.message}</p>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <Label>Detalhes</Label>
                        <Textarea placeholder="Descreva o motivo…" {...reasonForm.register("description")} />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setOpenReason(null)}>Cancelar</Button>
                        <Button type="submit" variant="amber" disabled={saving}>
                          {saving && <Loader2 className="h-4 w-4 animate-spin" />} Salvar
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
