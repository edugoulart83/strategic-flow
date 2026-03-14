import { useRoute } from "wouter";
import { Layout } from "@/components/layout";
import { PageHeader, StatusBadge, PriorityBadge, FadeIn, EmptyState } from "@/components/ui-helpers";
import { useListActionPlans, useCreateActionPlan, getListActionPlansQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus, Calendar } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default function ActionPlansPage() {
  const [, params] = useRoute("/companies/:id/action-plans");
  const companyId = parseInt(params?.id || "0");

  const { data: plans = [] } = useListActionPlans(companyId, { query: { enabled: !!companyId } });

  return (
    <Layout companyId={companyId}>
      <PageHeader 
        title="Planos de Ação (5W2H)" 
        description="Transforme estratégia em execução clara e responsabilidades definidas."
        action={<Button className="rounded-xl bg-primary"><Plus className="w-4 h-4 mr-2"/> Novo Plano</Button>}
      />

      {plans.length === 0 ? (
        <EmptyState title="Nenhum plano de ação" description="Crie planos usando a metodologia 5W2H para garantir execução impecável." />
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider text-xs border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">O que (What)</th>
                <th className="px-6 py-4">Quem (Who)</th>
                <th className="px-6 py-4">Quando (When)</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Custo (How much)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {plans.map((plan, i) => (
                <tr key={plan.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-900">{plan.what}</div>
                    <div className="text-slate-500 mt-0.5">{plan.why}</div>
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-700">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold">
                        {plan.who.charAt(0)}
                      </div>
                      {plan.who}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center text-slate-600">
                      <Calendar className="w-4 h-4 mr-2 text-slate-400" />
                      {plan.when}
                    </div>
                  </td>
                  <td className="px-6 py-4"><StatusBadge status={plan.status} /></td>
                  <td className="px-6 py-4 font-mono font-medium text-slate-700">{formatCurrency(plan.howMuch)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}
