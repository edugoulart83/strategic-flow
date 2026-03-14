import { useRoute } from "wouter";
import { Layout } from "@/components/layout";
import { PageHeader, FadeIn } from "@/components/ui-helpers";
import { useGetDashboard } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, AlertCircle, BarChart3, Target, TrendingUp, CheckCircle2, Clock } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";

export default function CompanyDashboard() {
  const [, params] = useRoute("/companies/:id/dashboard");
  const companyId = parseInt(params?.id || "0");

  const { data: dashboard, isLoading } = useGetDashboard(companyId, {
    query: { enabled: !!companyId }
  });

  if (isLoading) {
    return <Layout companyId={companyId}><div className="animate-pulse flex space-x-4"><div className="flex-1 space-y-6 py-1"><div className="h-2 bg-slate-200 rounded"></div><div className="space-y-3"><div className="grid grid-cols-3 gap-4"><div className="h-20 bg-slate-200 rounded col-span-1"></div><div className="h-20 bg-slate-200 rounded col-span-1"></div><div className="h-20 bg-slate-200 rounded col-span-1"></div></div></div></div></div></Layout>;
  }

  if (!dashboard) return null;

  const kpiData = [
    { name: 'No Prazo', value: dashboard.kpiStats.onTrack + dashboard.kpiStats.achieved, color: 'hsl(142 71% 45%)' },
    { name: 'Em Risco', value: dashboard.kpiStats.atRisk, color: 'hsl(38 92% 50%)' },
    { name: 'Atrasado', value: dashboard.kpiStats.offTrack, color: 'hsl(0 84% 60%)' },
  ].filter(d => d.value > 0);

  const radarData = dashboard.objectivesByArea.map(area => ({
    subject: area.area,
    A: area.total > 0 ? (area.completed / area.total) * 100 : 0,
    fullMark: 100,
  }));

  return (
    <Layout companyId={companyId}>
      <PageHeader title="Dashboard Estratégico" description="Visão geral do desempenho e saúde do seu planejamento." />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <FadeIn delay={0.1}>
          <Card className="rounded-2xl border-none shadow-md bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-indigo-100 font-medium mb-1">Score Estratégico</p>
                  <h3 className="font-display text-4xl font-bold">{dashboard.strategicScore}<span className="text-xl text-indigo-200 font-medium">/100</span></h3>
                </div>
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <Activity className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="mt-4">
                <div className="w-full bg-black/20 rounded-full h-2">
                  <div className="bg-white h-2 rounded-full" style={{ width: `${dashboard.strategicScore}%` }}></div>
                </div>
              </div>
            </CardContent>
          </Card>
        </FadeIn>

        <FadeIn delay={0.2}>
          <Card className="rounded-2xl shadow-sm border-slate-200">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-500 font-medium mb-1">Progresso OKRs</p>
                  <h3 className="font-display text-3xl font-bold text-slate-900">{Math.round(dashboard.okrStats.avgProgress)}%</h3>
                </div>
                <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center">
                  <Target className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <p className="text-sm text-slate-500 mt-4 font-medium">
                {dashboard.okrStats.completed} de {dashboard.okrStats.total} concluídos
              </p>
            </CardContent>
          </Card>
        </FadeIn>

        <FadeIn delay={0.3}>
          <Card className="rounded-2xl shadow-sm border-slate-200">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-500 font-medium mb-1">Saúde dos KPIs</p>
                  <h3 className="font-display text-3xl font-bold text-slate-900">{dashboard.kpiStats.total > 0 ? Math.round(((dashboard.kpiStats.onTrack + dashboard.kpiStats.achieved) / dashboard.kpiStats.total) * 100) : 0}%</h3>
                </div>
                <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-emerald-600" />
                </div>
              </div>
              <p className="text-sm text-slate-500 mt-4 font-medium flex items-center gap-2">
                 <span className="w-2 h-2 rounded-full bg-emerald-500"></span> {dashboard.kpiStats.onTrack + dashboard.kpiStats.achieved} saudáveis
              </p>
            </CardContent>
          </Card>
        </FadeIn>

        <FadeIn delay={0.4}>
          <Card className="rounded-2xl shadow-sm border-slate-200">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-500 font-medium mb-1">Planos de Ação</p>
                  <h3 className="font-display text-3xl font-bold text-slate-900">{dashboard.actionPlanStats.completed}/{dashboard.actionPlanStats.total}</h3>
                </div>
                <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-amber-600" />
                </div>
              </div>
              <p className="text-sm text-red-500 mt-4 font-medium flex items-center gap-1">
                <AlertCircle className="w-4 h-4" /> {dashboard.actionPlanStats.overdue} atrasados
              </p>
            </CardContent>
          </Card>
        </FadeIn>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <FadeIn delay={0.5} className="lg:col-span-2">
          <Card className="rounded-2xl shadow-sm border-slate-200 h-full">
            <CardHeader>
              <CardTitle className="font-display text-lg">Desempenho por Área</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              {radarData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar name="Conclusão (%)" dataKey="A" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.5} />
                    <RechartsTooltip />
                  </RadarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400">Sem dados de objetivos</div>
              )}
            </CardContent>
          </Card>
        </FadeIn>

        <FadeIn delay={0.6}>
          <Card className="rounded-2xl shadow-sm border-slate-200 h-full">
            <CardHeader>
              <CardTitle className="font-display text-lg">Distribuição SWOT</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 mt-2">
                <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                  <p className="text-emerald-700 text-sm font-medium mb-1">Forças</p>
                  <p className="text-2xl font-bold text-emerald-800">{dashboard.swotCount.strengths}</p>
                </div>
                <div className="bg-red-50 rounded-xl p-4 border border-red-100">
                  <p className="text-red-700 text-sm font-medium mb-1">Fraquezas</p>
                  <p className="text-2xl font-bold text-red-800">{dashboard.swotCount.weaknesses}</p>
                </div>
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                  <p className="text-blue-700 text-sm font-medium mb-1">Oportunidades</p>
                  <p className="text-2xl font-bold text-blue-800">{dashboard.swotCount.opportunities}</p>
                </div>
                <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
                  <p className="text-amber-700 text-sm font-medium mb-1">Ameaças</p>
                  <p className="text-2xl font-bold text-amber-800">{dashboard.swotCount.threats}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </FadeIn>
      </div>

      <FadeIn delay={0.7}>
        <Card className="rounded-2xl shadow-sm border-slate-200">
          <CardHeader>
            <CardTitle className="font-display text-lg flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-500" />
              Alertas Recentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {dashboard.alerts.length === 0 ? (
              <p className="text-slate-500">Nenhum alerta ativo no momento. Excelente trabalho!</p>
            ) : (
              <div className="space-y-4">
                {dashboard.alerts.map((alert, i) => (
                  <div key={i} className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      alert.severity === 'high' ? 'bg-red-100 text-red-600' :
                      alert.severity === 'medium' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'
                    }`}>
                      {alert.type.includes('delayed') || alert.type.includes('overdue') ? <Clock className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900">{alert.title}</h4>
                      <p className="text-sm text-slate-600 mt-1">{alert.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </FadeIn>

    </Layout>
  );
}
