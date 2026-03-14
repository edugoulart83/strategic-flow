import { useState } from "react";
import { useRoute } from "wouter";
import { Layout } from "@/components/layout";
import { PageHeader, StatusBadge, PriorityBadge, FadeIn, EmptyState } from "@/components/ui-helpers";
import { useListObjectives, useCreateObjective, getListObjectivesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Target, Calendar } from "lucide-react";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";

type ObjForm = {
  title: string;
  description: string;
  area: any;
  priority: any;
  status: any;
};

export default function ObjectivesPage() {
  const [, params] = useRoute("/companies/:id/objectives");
  const companyId = parseInt(params?.id || "0");
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("marketing");

  const { data: objectives = [] } = useListObjectives(companyId, undefined, { query: { enabled: !!companyId } });
  const createMutation = useCreateObjective();

  const { register, handleSubmit, setValue, reset } = useForm<ObjForm>({
    defaultValues: { area: "marketing", priority: "medium", status: "not_started" }
  });

  const onSubmit = (data: ObjForm) => {
    createMutation.mutate({ companyId, data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListObjectivesQueryKey(companyId) });
        setOpen(false);
        reset();
        toast({ title: "Objetivo criado!" });
      }
    });
  };

  const areas = [
    { id: "marketing", label: "Marketing" },
    { id: "operations", label: "Operações" },
    { id: "logistics", label: "Logística" },
    { id: "hr", label: "RH" },
    { id: "finance", label: "Finanças" },
  ];

  const renderList = (areaId: string) => {
    const list = objectives.filter(o => o.area === areaId);
    if (list.length === 0) return <div className="mt-8"><EmptyState title="Nenhum objetivo nesta área" description="Adicione novos objetivos para direcionar os esforços do time." /></div>;
    
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        {list.map((o, i) => (
          <FadeIn key={o.id} delay={i * 0.1}>
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all h-full flex flex-col relative group">
              <div className="absolute top-0 right-0 p-4">
                <StatusBadge status={o.status} />
              </div>
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-4">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2 pr-20">{o.title}</h3>
              <p className="text-sm text-slate-500 flex-1">{o.description}</p>
              
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <PriorityBadge priority={o.priority} />
                {o.targetDate && (
                  <div className="flex items-center text-xs font-medium text-slate-400">
                    <Calendar className="w-3 h-3 mr-1" />
                    {new Date(o.targetDate).toLocaleDateString('pt-BR')}
                  </div>
                )}
              </div>
            </div>
          </FadeIn>
        ))}
      </div>
    );
  };

  return (
    <Layout companyId={companyId}>
      <PageHeader 
        title="Objetivos Estratégicos" 
        description="Defina os alvos de médio e longo prazo separados por perspectivas do negócio."
        action={
          <Button onClick={() => { setValue("area", activeTab); setOpen(true); }} className="bg-primary rounded-xl px-6 shadow-md shadow-primary/20">
            <Plus className="w-4 h-4 mr-2" /> Novo Objetivo
          </Button>
        }
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="flex flex-wrap h-auto bg-transparent gap-2">
          {areas.map(a => (
            <TabsTrigger 
              key={a.id} 
              value={a.id} 
              className="rounded-xl px-6 py-2.5 bg-white border border-slate-200 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:border-primary shadow-sm transition-all"
            >
              {a.label}
            </TabsTrigger>
          ))}
        </TabsList>
        
        {areas.map(a => (
          <TabsContent key={a.id} value={a.id}>
            {renderList(a.id)}
          </TabsContent>
        ))}
      </Tabs>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>Novo Objetivo Estratégico</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Título</Label>
              <Input {...register("title", { required: true })} className="rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label>Descrição</Label>
              <Input {...register("description")} className="rounded-xl" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Área</Label>
                <Select onValueChange={(v) => setValue("area", v as any)} defaultValue={activeTab}>
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {areas.map(a => <SelectItem key={a.id} value={a.id}>{a.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Prioridade</Label>
                <Select onValueChange={(v) => setValue("priority", v as any)} defaultValue="medium">
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">Alta</SelectItem>
                    <SelectItem value="medium">Média</SelectItem>
                    <SelectItem value="low">Baixa</SelectItem>
                  </SelectContent>
                </Select>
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
