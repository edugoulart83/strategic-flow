import { useState } from "react";
import { useRoute, Link } from "wouter";
import { Layout } from "@/components/layout";
import { PageHeader, StatusBadge, AreaBadge, FadeIn, EmptyState } from "@/components/ui-helpers";
import { useListKpis, useCreateKpi, getListKpisQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, TrendingUp, Search } from "lucide-react";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency, formatPercentage } from "@/lib/utils";

type KpiForm = {
  name: string; area: any; unit: string; currentValue: number; targetValue: number; frequency: any; status: any;
};

export default function KpisPage() {
  const [, params] = useRoute("/companies/:id/kpis");
  const companyId = parseInt(params?.id || "0");
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const { data: kpis = [] } = useListKpis(companyId, { query: { enabled: !!companyId } });
  const createMutation = useCreateKpi();

  const { register, handleSubmit, setValue, reset } = useForm<KpiForm>({
    defaultValues: { area: "finance", frequency: "monthly", status: "on_track", unit: "number" }
  });

  const onSubmit = (data: KpiForm) => {
    // coerce numbers
    data.currentValue = Number(data.currentValue);
    data.targetValue = Number(data.targetValue);
    
    createMutation.mutate({ companyId, data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListKpisQueryKey(companyId) });
        setOpen(false);
        reset();
        toast({ title: "KPI criado!" });
      }
    });
  };

  const formatValue = (val: number, unit: string) => {
    if (unit === 'currency') return formatCurrency(val);
    if (unit === 'percentage') return formatPercentage(val);
    return val.toLocaleString('pt-BR');
  };

  return (
    <Layout companyId={companyId}>
      <PageHeader 
        title="Key Performance Indicators" 
        description="Monitore as métricas vitais que indicam o sucesso da sua estratégia."
        action={
          <div className="flex gap-3">
            <Link href={`/companies/${companyId}/kpi-library`}>
              <Button variant="outline" className="rounded-xl border-primary text-primary hover:bg-primary/5">
                <Search className="w-4 h-4 mr-2" /> Biblioteca
              </Button>
            </Link>
            <Button onClick={() => setOpen(true)} className="bg-primary rounded-xl shadow-md">
              <Plus className="w-4 h-4 mr-2" /> Novo KPI
            </Button>
          </div>
        }
      />

      {kpis.length === 0 ? (
        <EmptyState 
          title="Nenhum KPI rastreado" 
          description="Adicione KPIs manualmente ou importe da nossa biblioteca por setor."
          action={<Button onClick={() => setOpen(true)} className="rounded-xl mt-4"><Plus className="w-4 h-4 mr-2"/> Criar KPI</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {kpis.map((kpi, i) => {
            const progress = kpi.targetValue > 0 ? Math.min(100, Math.round((kpi.currentValue / kpi.targetValue) * 100)) : 0;
            return (
              <FadeIn key={kpi.id} delay={i * 0.1}>
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-lg transition-all h-full">
                  <div className="flex justify-between items-start mb-4">
                    <AreaBadge area={kpi.area} />
                    <StatusBadge status={kpi.status} />
                  </div>
                  
                  <h3 className="font-display font-bold text-lg text-slate-900 leading-tight mb-6">{kpi.name}</h3>
                  
                  <div className="flex items-end justify-between mb-2">
                    <div>
                      <p className="text-xs text-slate-500 font-medium mb-1">Atual</p>
                      <p className="text-3xl font-bold font-display text-slate-900">{formatValue(kpi.currentValue, kpi.unit)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500 font-medium mb-1">Meta</p>
                      <p className="text-lg font-semibold text-slate-600">{formatValue(kpi.targetValue, kpi.unit)}</p>
                    </div>
                  </div>
                  
                  <div className="w-full bg-slate-100 rounded-full h-2.5 mb-1 overflow-hidden">
                    <div 
                      className={`h-2.5 rounded-full ${progress >= 100 ? 'bg-emerald-500' : progress >= 75 ? 'bg-blue-500' : progress >= 50 ? 'bg-amber-500' : 'bg-red-500'}`} 
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                  <div className="text-right text-xs font-bold text-slate-400">{progress}%</div>
                </div>
              </FadeIn>
            );
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>Novo KPI</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Nome do Indicador</Label>
              <Input {...register("name", { required: true })} className="rounded-xl" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Área</Label>
                <Select onValueChange={(v) => setValue("area", v as any)} defaultValue="finance">
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="marketing">Marketing</SelectItem>
                    <SelectItem value="operations">Operações</SelectItem>
                    <SelectItem value="finance">Finanças</SelectItem>
                    <SelectItem value="hr">RH</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Unidade</Label>
                <Select onValueChange={(v) => setValue("unit", v as any)} defaultValue="number">
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="number">Número Absoluto</SelectItem>
                    <SelectItem value="currency">Moeda (R$)</SelectItem>
                    <SelectItem value="percentage">Porcentagem (%)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Valor Atual</Label>
                <Input type="number" step="0.01" {...register("currentValue", { required: true })} className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>Meta</Label>
                <Input type="number" step="0.01" {...register("targetValue", { required: true })} className="rounded-xl" />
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
