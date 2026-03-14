import { useRoute } from "wouter";
import { Layout } from "@/components/layout";
import { PageHeader, FadeIn } from "@/components/ui-helpers";
import { useGetMissionVisionValues, useUpsertMissionVisionValues, getGetMissionVisionValuesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import { Compass, Eye, Heart } from "lucide-react";

type MVVForm = {
  mission: string;
  vision: string;
  values: string;
};

export default function MissionVisionValuesPage() {
  const [, params] = useRoute("/companies/:id/mission-vision");
  const companyId = parseInt(params?.id || "0");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: mvv, isLoading } = useGetMissionVisionValues(companyId, {
    query: { enabled: !!companyId }
  });

  const upsertMutation = useUpsertMissionVisionValues();

  const { register, handleSubmit, reset } = useForm<MVVForm>({
    defaultValues: {
      mission: "",
      vision: "",
      values: ""
    }
  });

  useEffect(() => {
    if (mvv) {
      reset({
        mission: mvv.mission || "",
        vision: mvv.vision || "",
        values: mvv.values || ""
      });
    }
  }, [mvv, reset]);

  const onSubmit = (data: MVVForm) => {
    upsertMutation.mutate({ companyId, data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMissionVisionValuesQueryKey(companyId) });
        toast({ title: "Identidade organizacional atualizada com sucesso!" });
      },
      onError: () => {
        toast({ title: "Erro ao atualizar", variant: "destructive" });
      }
    });
  };

  if (isLoading) return <Layout companyId={companyId}><div className="animate-pulse p-8">Carregando...</div></Layout>;

  return (
    <Layout companyId={companyId}>
      <PageHeader 
        title="Missão, Visão e Valores" 
        description="Defina a identidade e o propósito fundamental da organização." 
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 max-w-4xl">
        <FadeIn delay={0.1}>
          <Card className="rounded-2xl shadow-sm border-slate-200 overflow-hidden">
            <div className="bg-primary/5 p-4 border-b border-slate-200 flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 text-primary rounded-lg flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">Missão</h3>
                <p className="text-sm text-slate-500">Qual é o propósito da empresa? Por que ela existe?</p>
              </div>
            </div>
            <CardContent className="p-6">
              <Textarea 
                {...register("mission")}
                className="min-h-[120px] rounded-xl resize-none text-base leading-relaxed" 
                placeholder="Ex: Fornecer soluções inovadoras de software que capacitam pequenas empresas a competir globalmente..." 
              />
            </CardContent>
          </Card>
        </FadeIn>

        <FadeIn delay={0.2}>
          <Card className="rounded-2xl shadow-sm border-slate-200 overflow-hidden">
            <div className="bg-purple-500/5 p-4 border-b border-slate-200 flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-500/10 text-purple-600 rounded-lg flex items-center justify-center">
                <Eye className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">Visão</h3>
                <p className="text-sm text-slate-500">Onde a empresa quer chegar no longo prazo?</p>
              </div>
            </div>
            <CardContent className="p-6">
              <Textarea 
                {...register("vision")}
                className="min-h-[120px] rounded-xl resize-none text-base leading-relaxed" 
                placeholder="Ex: Ser a plataforma líder mundial em gestão estratégica para PMEs até 2030..." 
              />
            </CardContent>
          </Card>
        </FadeIn>

        <FadeIn delay={0.3}>
          <Card className="rounded-2xl shadow-sm border-slate-200 overflow-hidden">
            <div className="bg-emerald-500/5 p-4 border-b border-slate-200 flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-500/10 text-emerald-600 rounded-lg flex items-center justify-center">
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">Valores</h3>
                <p className="text-sm text-slate-500">Quais são os princípios inegociáveis que guiam o comportamento?</p>
              </div>
            </div>
            <CardContent className="p-6">
              <Textarea 
                {...register("values")}
                className="min-h-[120px] rounded-xl resize-none text-base leading-relaxed" 
                placeholder="Ex: Inovação constante, Foco no cliente, Integridade absoluta..." 
              />
            </CardContent>
          </Card>
        </FadeIn>

        <FadeIn delay={0.4} className="flex justify-end pt-4">
          <Button 
            type="submit" 
            disabled={upsertMutation.isPending}
            className="px-8 py-6 rounded-xl text-base font-semibold shadow-lg shadow-primary/25 hover:-translate-y-0.5 transition-transform"
          >
            {upsertMutation.isPending ? "Salvando..." : "Salvar Identidade"}
          </Button>
        </FadeIn>
      </form>
    </Layout>
  );
}
