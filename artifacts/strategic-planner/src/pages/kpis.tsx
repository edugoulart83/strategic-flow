import { useState } from "react";
import { useRoute, Link } from "wouter";
import { Layout } from "@/components/layout";
import { PageHeader, StatusBadge, AreaBadge, FadeIn, EmptyState } from "@/components/ui-helpers";
import {
  useListKpis,
  useCreateKpi,
  useUpdateKpi,
  useDeleteKpi,
  getListKpisQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency, formatPercentage } from "@/lib/utils";
import { cn } from "@/lib/utils";

type KpiForm = {
  name: string;
  area: string;
  unit: string;
  currentValue: number;
  targetValue: number;
  frequency: string;
  status: string;
};

type EditingKpi = KpiForm & { id: number };

export default function KpisPage() {
  const [, params] = useRoute("/companies/:id/kpis");
  const companyId = parseInt(params?.id || "0");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [open, setOpen] = useState(false);
  const [editingKpi, setEditingKpi] = useState<EditingKpi | null>(null);

  const { data: kpis = [] } = useListKpis(companyId, { query: { enabled: !!companyId } });
  const createMutation = useCreateKpi();
  const updateMutation = useUpdateKpi();
  const deleteMutation = useDeleteKpi();

  const { register, handleSubmit, setValue, reset } = useForm<KpiForm>({
    defaultValues: { area: "finance", frequency: "monthly", status: "on_track", unit: "number" },
  });

  const closeModal = () => {
    setOpen(false);
    setEditingKpi(null);
    reset({ area: "finance", frequency: "monthly", status: "on_track", unit: "number" });
  };

  const openAdd = () => {
    setEditingKpi(null);
    reset({ area: "finance", frequency: "monthly", status: "on_track", unit: "number" });
    setOpen(true);
  };

  const openEdit = (kpi: typeof kpis[0]) => {
    const editing: EditingKpi = {
      id: kpi.id,
      name: kpi.name,
      area: kpi.area,
      unit: kpi.unit,
      currentValue: kpi.currentValue,
      targetValue: kpi.targetValue,
      frequency: kpi.frequency,
      status: kpi.status,
    };
    setEditingKpi(editing);
    reset({
      name: kpi.name,
      area: kpi.area,
      unit: kpi.unit,
      currentValue: kpi.currentValue,
      targetValue: kpi.targetValue,
      frequency: kpi.frequency,
      status: kpi.status,
    });
    setOpen(true);
  };

  const onSubmit = (data: KpiForm) => {
    data.currentValue = Number(data.currentValue);
    data.targetValue = Number(data.targetValue);

    if (editingKpi) {
      updateMutation.mutate(
        { companyId, id: editingKpi.id, data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListKpisQueryKey(companyId) });
            closeModal();
            toast({ title: "KPI atualizado com sucesso!" });
          },
        }
      );
    } else {
      createMutation.mutate({ companyId, data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListKpisQueryKey(companyId) });
          closeModal();
          toast({ title: "KPI criado!" });
        },
      });
    }
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate({ companyId, id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListKpisQueryKey(companyId) });
        toast({ title: "KPI removido." });
      },
    });
  };

  const formatValue = (val: number, unit: string) => {
    if (unit === "currency") return formatCurrency(val);
    if (unit === "percentage") return formatPercentage(val);
    return val.toLocaleString("pt-BR");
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
            <Button onClick={openAdd} className="bg-primary rounded-xl shadow-md">
              <Plus className="w-4 h-4 mr-2" /> Novo KPI
            </Button>
          </div>
        }
      />

      {kpis.length === 0 ? (
        <EmptyState
          title="Nenhum KPI rastreado"
          description="Adicione KPIs manualmente ou importe da nossa biblioteca por setor."
          action={
            <Button onClick={openAdd} className="rounded-xl mt-4">
              <Plus className="w-4 h-4 mr-2" /> Criar KPI
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {kpis.map((kpi, i) => {
            const progress =
              kpi.targetValue > 0
                ? Math.min(100, Math.round((kpi.currentValue / kpi.targetValue) * 100))
                : 0;
            return (
              <FadeIn key={kpi.id} delay={i * 0.05}>
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-lg transition-all h-full group relative">
                  {/* Action buttons — aparecem no hover */}
                  <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openEdit(kpi)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-blue-500 hover:bg-blue-50 transition-colors"
                      title="Editar KPI"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(kpi.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      title="Excluir KPI"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex justify-between items-start mb-4 pr-16">
                    <AreaBadge area={kpi.area} />
                    <StatusBadge status={kpi.status} />
                  </div>

                  <h3 className="font-display font-bold text-lg text-slate-900 leading-tight mb-6">
                    {kpi.name}
                  </h3>

                  <div className="flex items-end justify-between mb-2">
                    <div>
                      <p className="text-xs text-slate-500 font-medium mb-1">Atual</p>
                      <p className="text-3xl font-bold font-display text-slate-900">
                        {formatValue(kpi.currentValue, kpi.unit)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500 font-medium mb-1">Meta</p>
                      <p className="text-lg font-semibold text-slate-600">
                        {formatValue(kpi.targetValue, kpi.unit)}
                      </p>
                    </div>
                  </div>

                  <div className="w-full bg-slate-100 rounded-full h-2.5 mb-1 overflow-hidden">
                    <div
                      className={cn(
                        "h-2.5 rounded-full transition-all",
                        progress >= 100
                          ? "bg-emerald-500"
                          : progress >= 75
                          ? "bg-blue-500"
                          : progress >= 50
                          ? "bg-amber-500"
                          : "bg-red-500"
                      )}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="text-right text-xs font-bold text-slate-400">{progress}%</div>
                </div>
              </FadeIn>
            );
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={(v) => { if (!v) closeModal(); }}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>{editingKpi ? "Editar KPI" : "Novo KPI"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Nome do Indicador</Label>
              <Input {...register("name", { required: true })} className="rounded-xl" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Área</Label>
                <Select
                  key={`area-${editingKpi?.id ?? "new"}`}
                  onValueChange={(v) => setValue("area", v)}
                  defaultValue={editingKpi?.area ?? "finance"}
                >
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="marketing">Marketing</SelectItem>
                    <SelectItem value="operations">Operações</SelectItem>
                    <SelectItem value="logistics">Logística</SelectItem>
                    <SelectItem value="finance">Finanças</SelectItem>
                    <SelectItem value="hr">RH</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Unidade</Label>
                <Select
                  key={`unit-${editingKpi?.id ?? "new"}`}
                  onValueChange={(v) => setValue("unit", v)}
                  defaultValue={editingKpi?.unit ?? "number"}
                >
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
                <Input
                  type="number"
                  step="0.01"
                  {...register("currentValue", { required: true })}
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label>Meta</Label>
                <Input
                  type="number"
                  step="0.01"
                  {...register("targetValue", { required: true })}
                  className="rounded-xl"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                key={`status-${editingKpi?.id ?? "new"}`}
                onValueChange={(v) => setValue("status", v)}
                defaultValue={editingKpi?.status ?? "on_track"}
              >
                <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="on_track">No Prazo</SelectItem>
                  <SelectItem value="at_risk">Em Risco</SelectItem>
                  <SelectItem value="off_track">Atrasado</SelectItem>
                  <SelectItem value="achieved">Atingido</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="pt-4 flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={closeModal} className="rounded-xl">
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                className="rounded-xl bg-primary"
              >
                {editingKpi ? "Salvar alterações" : "Criar KPI"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
