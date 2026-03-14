import { useState } from "react";
import { useRoute } from "wouter";
import { Layout } from "@/components/layout";
import { PageHeader, FadeIn } from "@/components/ui-helpers";
import { useGetSwot, useCreateSwotItem, useDeleteSwotItem, getGetSwotQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, Zap, TrendingDown, TrendingUp, ShieldAlert } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { cn } from "@/lib/utils";

type SwotType = "strength" | "weakness" | "opportunity" | "threat";
type SwotForm = {
  type: SwotType;
  description: string;
  impact: "high" | "medium" | "low";
};

export default function SwotPage() {
  const [, params] = useRoute("/companies/:id/swot");
  const companyId = parseInt(params?.id || "0");
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [open, setOpen] = useState(false);
  const [activeType, setActiveType] = useState<SwotType>("strength");

  const { data: swotItems = [] } = useGetSwot(companyId, { query: { enabled: !!companyId } });
  const createMutation = useCreateSwotItem();
  const deleteMutation = useDeleteSwotItem();

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<SwotForm>();

  const onSubmit = (data: SwotForm) => {
    createMutation.mutate({ companyId, data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetSwotQueryKey(companyId) });
        setOpen(false);
        reset();
        toast({ title: "Item adicionado com sucesso" });
      }
    });
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate({ companyId, id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetSwotQueryKey(companyId) });
        toast({ title: "Item removido" });
      }
    });
  };

  const openModal = (type: SwotType) => {
    setActiveType(type);
    setValue("type", type);
    setValue("impact", "medium");
    setOpen(true);
  };

  const strengths = swotItems.filter(i => i.type === "strength");
  const weaknesses = swotItems.filter(i => i.type === "weakness");
  const opportunities = swotItems.filter(i => i.type === "opportunity");
  const threats = swotItems.filter(i => i.type === "threat");

  const Quadrant = ({ title, icon: Icon, color, bgClass, borderClass, items, type }: any) => (
    <div className={cn("p-6 rounded-2xl border-2 flex flex-col min-h-[300px]", bgClass, borderClass)}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm", color)}>
            <Icon className="w-5 h-5" />
          </div>
          <h3 className="font-display font-bold text-xl text-slate-900">{title}</h3>
        </div>
        <Button size="icon" variant="ghost" className="rounded-full hover:bg-white/50" onClick={() => openModal(type)}>
          <Plus className="w-5 h-5" />
        </Button>
      </div>
      
      <div className="flex-1 space-y-3">
        {items.length === 0 ? (
          <div className="h-full flex items-center justify-center text-slate-400 text-sm font-medium">
            Nenhum item adicionado
          </div>
        ) : (
          items.map((item: any) => (
            <div key={item.id} className="bg-white/80 backdrop-blur-sm p-4 rounded-xl border border-white/40 shadow-sm flex items-start gap-3 group">
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-800 leading-snug">{item.description}</p>
                <div className="mt-2 flex items-center gap-2">
                  <span className={cn("text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full",
                    item.impact === 'high' ? 'bg-red-100 text-red-700' :
                    item.impact === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                  )}>
                    Impacto {item.impact === 'high' ? 'Alto' : item.impact === 'medium' ? 'Médio' : 'Baixo'}
                  </span>
                </div>
              </div>
              <button onClick={() => handleDelete(item.id)} className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <Layout companyId={companyId}>
      <PageHeader 
        title="Análise SWOT" 
        description="Identifique forças, fraquezas, oportunidades e ameaças do ambiente interno e externo." 
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-6xl">
        <FadeIn delay={0.1}>
          <Quadrant 
            title="Forças" type="strength" items={strengths} icon={Zap}
            color="bg-emerald-500" bgClass="bg-emerald-50" borderClass="border-emerald-100"
          />
        </FadeIn>
        <FadeIn delay={0.2}>
          <Quadrant 
            title="Fraquezas" type="weakness" items={weaknesses} icon={TrendingDown}
            color="bg-red-500" bgClass="bg-red-50" borderClass="border-red-100"
          />
        </FadeIn>
        <FadeIn delay={0.3}>
          <Quadrant 
            title="Oportunidades" type="opportunity" items={opportunities} icon={TrendingUp}
            color="bg-blue-500" bgClass="bg-blue-50" borderClass="border-blue-100"
          />
        </FadeIn>
        <FadeIn delay={0.4}>
          <Quadrant 
            title="Ameaças" type="threat" items={threats} icon={ShieldAlert}
            color="bg-amber-500" bgClass="bg-amber-50" borderClass="border-amber-100"
          />
        </FadeIn>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">Adicionar Item SWOT</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <div className="space-y-2 hidden">
              <Input {...register("type")} />
            </div>
            <div className="space-y-2">
              <Label>Descrição</Label>
              <Input {...register("description", { required: true })} className="rounded-xl" placeholder="Descreva o fator..." />
            </div>
            <div className="space-y-2">
              <Label>Nível de Impacto</Label>
              <Select onValueChange={(v) => setValue("impact", v as any)} defaultValue="medium">
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">Alto Impacto</SelectItem>
                  <SelectItem value="medium">Médio Impacto</SelectItem>
                  <SelectItem value="low">Baixo Impacto</SelectItem>
                </SelectContent>
              </Select>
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
