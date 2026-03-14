import { useRoute, useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { PageHeader, FadeIn } from "@/components/ui-helpers";
import { useListKpiLibrary, useCreateKpi, getListKpisQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function KpiLibraryPage() {
  const [, params] = useRoute("/companies/:id/kpi-library");
  const companyId = parseInt(params?.id || "0");
  const [_, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [importedIds, setImportedIds] = useState<Set<number>>(new Set());

  const { data: library = [] } = useListKpiLibrary();
  const createMutation = useCreateKpi();

  const handleImport = (kpi: any) => {
    createMutation.mutate({
      companyId,
      data: {
        name: kpi.name,
        area: kpi.area as any,
        unit: kpi.unit,
        currentValue: 0,
        targetValue: 100, // placeholder
        frequency: "monthly",
        status: "on_track",
        description: kpi.description
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListKpisQueryKey(companyId) });
        setImportedIds(prev => new Set(prev).add(kpi.id));
        toast({ title: "KPI importado para o painel!" });
      }
    });
  };

  return (
    <Layout companyId={companyId}>
      <PageHeader 
        title="Biblioteca de KPIs" 
        description="Descubra e importe indicadores padrão de mercado para o seu segmento."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {library.map((kpi, i) => (
          <FadeIn key={kpi.id} delay={i * 0.05}>
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col h-full">
              <div className="flex items-center gap-2 mb-3">
                <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider">{kpi.sector}</span>
                <span className="bg-primary/10 text-primary px-2 py-0.5 rounded text-xs font-semibold">{kpi.area}</span>
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2">{kpi.name}</h3>
              <p className="text-sm text-slate-500 mb-6 flex-1">{kpi.description}</p>
              
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded">Unidade: {kpi.unit}</span>
                <Button 
                  size="sm" 
                  className="rounded-lg bg-slate-900 hover:bg-slate-800 text-white"
                  onClick={() => handleImport(kpi)}
                  disabled={importedIds.has(kpi.id) || createMutation.isPending}
                >
                  {importedIds.has(kpi.id) ? <><Check className="w-4 h-4 mr-1"/> Adicionado</> : <><Plus className="w-4 h-4 mr-1"/> Importar</>}
                </Button>
              </div>
            </div>
          </FadeIn>
        ))}
      </div>
    </Layout>
  );
}
