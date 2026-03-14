import { useState } from "react";
import { useRoute } from "wouter";
import { Layout } from "@/components/layout";
import { PageHeader, StatusBadge, FadeIn, EmptyState } from "@/components/ui-helpers";
import { useListOkrs, useCreateOkr, getListOkrsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Target, ChevronDown, ChevronUp, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";

export default function OkrsPage() {
  const [, params] = useRoute("/companies/:id/okrs");
  const companyId = parseInt(params?.id || "0");
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  const { data: okrs = [] } = useListOkrs(companyId, { query: { enabled: !!companyId } });
  const createMutation = useCreateOkr();

  const { register, handleSubmit, reset } = useForm();

  const onSubmit = (data: any) => {
    createMutation.mutate({ 
      companyId, 
      data: { ...data, year: Number(data.year), status: "in_progress" } 
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListOkrsQueryKey(companyId) });
        setOpen(false);
        reset();
        toast({ title: "OKR Criado" });
      }
    });
  };

  const toggleExpand = (id: number) => {
    const newSet = new Set(expanded);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setExpanded(newSet);
  };

  return (
    <Layout companyId={companyId}>
      <PageHeader 
        title="OKRs (Objectives & Key Results)" 
        description="Alinhe e engaje toda a empresa em torno de objetivos mensuráveis."
        action={<Button onClick={() => setOpen(true)} className="rounded-xl bg-primary"><Plus className="w-4 h-4 mr-2"/> Novo OKR</Button>}
      />

      {okrs.length === 0 ? (
        <EmptyState title="Nenhum OKR definido" description="Crie seu primeiro Objective and Key Results para o trimestre." />
      ) : (
        <div className="space-y-4 max-w-4xl">
          {okrs.map((okr, i) => (
            <FadeIn key={okr.id} delay={i * 0.1}>
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all">
                <div 
                  className="p-6 flex items-center justify-between cursor-pointer hover:bg-slate-50"
                  onClick={() => toggleExpand(okr.id)}
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Target className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded uppercase tracking-wider">{okr.quarter} {okr.year}</span>
                        <StatusBadge status={okr.status} />
                      </div>
                      <h3 className="font-display font-bold text-xl text-slate-900">{okr.objective}</h3>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="text-2xl font-bold font-display text-slate-900">{Math.round(okr.progress)}%</div>
                      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Progresso</div>
                    </div>
                    {expanded.has(okr.id) ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                  </div>
                </div>
                
                {expanded.has(okr.id) && (
                  <div className="p-6 bg-slate-50 border-t border-slate-100">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="font-semibold text-slate-700">Key Results</h4>
                      <Button variant="outline" size="sm" className="rounded-lg h-8"><Plus className="w-3 h-3 mr-1"/> Adicionar KR</Button>
                    </div>
                    <div className="space-y-3">
                      {/* Placeholder for KRs since we didn't fetch them specifically here to save complex nested state in a single file, but in a real app we'd map over okr.keyResults if included or fetch them */}
                      <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-4">
                        <div className="flex-1">
                          <p className="font-medium text-slate-800">Aumentar leads qualificados</p>
                          <div className="flex justify-between items-center mt-2 text-sm text-slate-500">
                            <span>0</span>
                            <span className="font-bold text-slate-900">45%</span>
                            <span>1000</span>
                          </div>
                          <div className="w-full bg-slate-100 h-2 rounded-full mt-1">
                            <div className="bg-blue-500 h-2 rounded-full" style={{ width: '45%' }}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </FadeIn>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>Novo Objetivo (OKR)</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Objetivo Qualitativo</Label>
              <Input {...register("objective", { required: true })} className="rounded-xl" placeholder="Ex: Dominar o mercado regional" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Trimestre</Label>
                <Input {...register("quarter", { required: true })} className="rounded-xl" placeholder="Q1" defaultValue="Q1" />
              </div>
              <div className="space-y-2">
                <Label>Ano</Label>
                <Input type="number" {...register("year", { required: true })} className="rounded-xl" defaultValue={new Date().getFullYear()} />
              </div>
            </div>
            <div className="pt-4 flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-xl">Cancelar</Button>
              <Button type="submit" disabled={createMutation.isPending} className="rounded-xl bg-primary">Salvar</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
