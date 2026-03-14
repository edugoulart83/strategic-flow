import { useState } from "react";
import { useRoute } from "wouter";
import { Layout } from "@/components/layout";
import { PageHeader, FadeIn } from "@/components/ui-helpers";
import { useListPdca, useCreatePdca, useUpdatePdca, useDeletePdca, getListPdcaQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, RotateCcw, Trash2, ChevronRight } from "lucide-react";
import { useForm, Controller } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";

const phases = [
  { key: "plan", label: "Plan", color: "bg-blue-100 text-blue-800 border-blue-200", dot: "bg-blue-500", description: "Planejamento" },
  { key: "do", label: "Do", color: "bg-yellow-100 text-yellow-800 border-yellow-200", dot: "bg-yellow-500", description: "Execução" },
  { key: "check", label: "Check", color: "bg-orange-100 text-orange-800 border-orange-200", dot: "bg-orange-500", description: "Verificação" },
  { key: "act", label: "Act", color: "bg-green-100 text-green-800 border-green-200", dot: "bg-green-500", description: "Ação" },
];

const phaseOrder = ["plan", "do", "check", "act"];

function PdcaCycleCard({ cycle, companyId }: { cycle: any; companyId: number }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const updateMutation = useUpdatePdca();
  const deleteMutation = useDeletePdca();
  const currentPhaseIdx = phaseOrder.indexOf(cycle.currentPhase);

  const advancePhase = () => {
    const nextPhase = phaseOrder[currentPhaseIdx + 1];
    if (!nextPhase) return;
    updateMutation.mutate({ companyId, id: cycle.id, data: { currentPhase: nextPhase as any } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPdcaQueryKey(companyId) });
        toast({ title: "Fase avançada!" });
      }
    });
  };

  const handleDelete = () => {
    deleteMutation.mutate({ companyId, id: cycle.id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPdcaQueryKey(companyId) });
        toast({ title: "Ciclo PDCA excluído" });
      }
    });
  };

  const currentPhaseInfo = phases.find(p => p.key === cycle.currentPhase);

  return (
    <Card className="border shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <CardTitle className="text-base font-semibold">{cycle.title}</CardTitle>
            <div className="flex items-center gap-2 mt-1">
              {currentPhaseInfo && (
                <Badge className={currentPhaseInfo.color + " border text-xs font-medium"}>
                  {currentPhaseInfo.label} — {currentPhaseInfo.description}
                </Badge>
              )}
              <Badge variant={cycle.status === "completed" ? "default" : cycle.status === "cancelled" ? "secondary" : "outline"} className="text-xs">
                {cycle.status === "active" ? "Ativo" : cycle.status === "completed" ? "Concluído" : "Cancelado"}
              </Badge>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={handleDelete}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Phase progress */}
        <div className="flex items-center gap-1">
          {phases.map((phase, idx) => (
            <div key={phase.key} className="flex items-center">
              <div className={`flex flex-col items-center ${idx <= currentPhaseIdx ? "opacity-100" : "opacity-30"}`}>
                <div className={`w-8 h-8 rounded-full ${phase.dot} flex items-center justify-center text-white text-xs font-bold`}>
                  {phase.label[0]}
                </div>
                <span className="text-[10px] text-muted-foreground mt-0.5">{phase.description}</span>
              </div>
              {idx < 3 && <ChevronRight className={`h-4 w-4 mx-1 ${idx < currentPhaseIdx ? "text-primary" : "text-muted-foreground/30"}`} />}
            </div>
          ))}
        </div>

        {/* Phase content */}
        <div className="space-y-2">
          {phases.map(phase => {
            const content = cycle[phase.key as keyof typeof cycle] as string | null;
            if (!content) return null;
            const isActive = phase.key === cycle.currentPhase;
            return (
              <div key={phase.key} className={`rounded-lg p-3 border ${isActive ? "border-primary/30 bg-primary/5" : "border-border bg-muted/30"}`}>
                <div className="flex items-center gap-2 mb-1">
                  <div className={`w-2 h-2 rounded-full ${phase.dot} ${!isActive && "opacity-50"}`} />
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{phase.label}</span>
                </div>
                <p className="text-sm text-foreground">{content}</p>
              </div>
            );
          })}
        </div>

        {currentPhaseIdx < 3 && cycle.status !== "completed" && cycle.status !== "cancelled" && (
          <Button variant="outline" size="sm" className="w-full gap-2" onClick={advancePhase}>
            <ChevronRight className="h-4 w-4" />
            Avançar para {phases[currentPhaseIdx + 1]?.description}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export default function PdcaPage() {
  const [, params] = useRoute("/companies/:id/pdca");
  const companyId = parseInt(params?.id || "0");
  const { data: cycles, isLoading } = useListPdca(companyId, { query: { enabled: !!companyId } });
  const queryClient = useQueryClient();
  const createMutation = useCreatePdca();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const { register, handleSubmit, reset, control } = useForm({
    defaultValues: {
      title: "",
      plan: "",
      do: "",
      check: "",
      act: "",
      currentPhase: "plan" as const,
      status: "active" as const,
    }
  });

  const onSubmit = (data: any) => {
    createMutation.mutate({ companyId, data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPdcaQueryKey(companyId) });
        setOpen(false);
        reset();
        toast({ title: "Ciclo PDCA criado!" });
      },
      onError: () => toast({ title: "Erro ao criar ciclo", variant: "destructive" })
    });
  };

  const active = cycles?.filter(c => c.status === "active") || [];
  const completed = cycles?.filter(c => c.status === "completed") || [];

  return (
    <Layout companyId={companyId}>
      <FadeIn>
        <PageHeader
          title="PDCA"
          description="Ciclos de melhoria contínua: Plan, Do, Check, Act"
          action={
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2"><Plus className="h-4 w-4" />Novo Ciclo</Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Novo Ciclo PDCA</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
                  <div>
                    <Label>Título *</Label>
                    <Input {...register("title", { required: true })} placeholder="Ex: Redução de custos operacionais" />
                  </div>
                  <div>
                    <Label>Plan — O que planejar? *</Label>
                    <Textarea {...register("plan", { required: true })} placeholder="Descreva o planejamento, objetivos e metas..." rows={3} />
                  </div>
                  <div>
                    <Label>Do — Como executar?</Label>
                    <Textarea {...register("do")} placeholder="Descreva as ações executadas..." rows={2} />
                  </div>
                  <div>
                    <Label>Check — O que verificar?</Label>
                    <Textarea {...register("check")} placeholder="Descreva o que foi verificado e os resultados..." rows={2} />
                  </div>
                  <div>
                    <Label>Act — Que ações corretivas tomar?</Label>
                    <Textarea {...register("act")} placeholder="Descreva as ações de melhoria e padronização..." rows={2} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Fase Atual</Label>
                      <Controller name="currentPhase" control={control} render={({ field }) => (
                        <Select onValueChange={field.onChange} value={field.value}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="plan">Plan</SelectItem>
                            <SelectItem value="do">Do</SelectItem>
                            <SelectItem value="check">Check</SelectItem>
                            <SelectItem value="act">Act</SelectItem>
                          </SelectContent>
                        </Select>
                      )} />
                    </div>
                    <div>
                      <Label>Status</Label>
                      <Controller name="status" control={control} render={({ field }) => (
                        <Select onValueChange={field.onChange} value={field.value}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="active">Ativo</SelectItem>
                            <SelectItem value="completed">Concluído</SelectItem>
                            <SelectItem value="cancelled">Cancelado</SelectItem>
                          </SelectContent>
                        </Select>
                      )} />
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 pt-2">
                    <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
                    <Button type="submit" disabled={createMutation.isPending}>Criar Ciclo</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          }
        />

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
            {[1, 2].map(i => <div key={i} className="h-64 bg-muted rounded-lg" />)}
          </div>
        ) : cycles?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <RotateCcw className="h-12 w-12 text-muted-foreground/40 mb-4" />
            <h3 className="text-lg font-semibold text-foreground">Nenhum ciclo PDCA</h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-sm">Crie ciclos de melhoria contínua para sistematizar e aprimorar seus processos.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {active.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Ciclos Ativos ({active.length})</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {active.map(c => <PdcaCycleCard key={c.id} cycle={c} companyId={companyId} />)}
                </div>
              </div>
            )}
            {completed.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Concluídos ({completed.length})</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {completed.map(c => <PdcaCycleCard key={c.id} cycle={c} companyId={companyId} />)}
                </div>
              </div>
            )}
          </div>
        )}
      </FadeIn>
    </Layout>
  );
}
