import { useRoute } from "wouter";
import { Layout } from "@/components/layout";
import { PageHeader, StatusBadge, EmptyState, FadeIn } from "@/components/ui-helpers";
import { useGetStrategies, useGenerateStrategies, getGetStrategiesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Wand2, Lightbulb } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function StrategiesPage() {
  const [, params] = useRoute("/companies/:id/strategies");
  const companyId = parseInt(params?.id || "0");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: strategies = [], isLoading } = useGetStrategies(companyId, { query: { enabled: !!companyId } });
  const generateMutation = useGenerateStrategies();

  const handleGenerate = () => {
    generateMutation.mutate({ companyId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetStrategiesQueryKey(companyId) });
        toast({ title: "Estratégias geradas com sucesso!" });
      },
      onError: () => {
        toast({ title: "Erro ao gerar. Verifique se há itens na SWOT.", variant: "destructive" });
      }
    });
  };

  const renderList = (type: string) => {
    const list = strategies.filter(s => s.type === type);
    if (list.length === 0) return <div className="p-8 text-center text-slate-500">Nenhuma estratégia gerada para este cruzamento.</div>;
    
    return (
      <div className="space-y-4 mt-4">
        {list.map((s, i) => (
          <FadeIn key={s.id} delay={i * 0.1}>
            <Card className="rounded-xl overflow-hidden border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1">
                  <h4 className="text-lg font-bold text-slate-900 mb-1 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-amber-500" /> {s.title}
                  </h4>
                  <p className="text-slate-600 text-sm leading-relaxed">{s.description}</p>
                </div>
                <div>
                  <StatusBadge status={s.status} />
                </div>
              </CardContent>
            </Card>
          </FadeIn>
        ))}
      </div>
    );
  };

  return (
    <Layout companyId={companyId}>
      <PageHeader 
        title="Motor Estratégico" 
        description="Cruzamento SWOT gerando estratégias ofensivas, de confronto, de reforço e defensivas."
        action={
          <Button 
            onClick={handleGenerate} 
            disabled={generateMutation.isPending}
            className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl shadow-lg shadow-purple-500/25"
          >
            <Wand2 className="w-4 h-4 mr-2" />
            {generateMutation.isPending ? "Gerando..." : "Gerar Automático (IA)"}
          </Button>
        }
      />

      {strategies.length === 0 && !isLoading ? (
        <EmptyState 
          title="Nenhuma estratégia definida" 
          description="Preencha sua matriz SWOT e use o Motor Estratégico para gerar sugestões automaticamente."
        />
      ) : (
        <Tabs defaultValue="FO" className="w-full">
          <TabsList className="grid w-full max-w-2xl grid-cols-4 bg-slate-100 p-1 rounded-xl">
            <TabsTrigger value="FO" className="rounded-lg font-semibold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">FO (Ofensivas)</TabsTrigger>
            <TabsTrigger value="FA" className="rounded-lg font-semibold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">FA (Confronto)</TabsTrigger>
            <TabsTrigger value="DO" className="rounded-lg font-semibold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">DO (Reforço)</TabsTrigger>
            <TabsTrigger value="DA" className="rounded-lg font-semibold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">DA (Defensivas)</TabsTrigger>
          </TabsList>
          <div className="mt-8">
            <TabsContent value="FO">{renderList("FO")}</TabsContent>
            <TabsContent value="FA">{renderList("FA")}</TabsContent>
            <TabsContent value="DO">{renderList("DO")}</TabsContent>
            <TabsContent value="DA">{renderList("DA")}</TabsContent>
          </div>
        </Tabs>
      )}
    </Layout>
  );
}
