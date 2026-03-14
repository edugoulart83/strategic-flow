import { useRoute } from "wouter";
import { Layout } from "@/components/layout";
import { PageHeader, FadeIn } from "@/components/ui-helpers";
import { useGetReport } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, TrendingUp, CheckCircle2, AlertTriangle, Target, BarChart3, Lightbulb, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const areaLabels: Record<string, string> = {
  marketing: "Marketing",
  operations: "Operações",
  logistics: "Logística",
  hr: "RH",
  finance: "Finanças",
};

const strategyTypeColors: Record<string, string> = {
  FO: "bg-green-100 text-green-800 border-green-200",
  FA: "bg-blue-100 text-blue-800 border-blue-200",
  DO: "bg-yellow-100 text-yellow-800 border-yellow-200",
  DA: "bg-red-100 text-red-800 border-red-200",
};

export default function ReportPage() {
  const [, params] = useRoute("/companies/:id/report");
  const companyId = parseInt(params?.id || "0");
  const { data: report, isLoading, refetch } = useGetReport(companyId, { query: { enabled: !!companyId } });

  const handlePrint = () => window.print();

  return (
    <Layout companyId={companyId}>
      <FadeIn>
        <PageHeader
          title="Relatório Estratégico"
          description="Visão consolidada do planejamento estratégico da empresa"
          action={
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="gap-2" onClick={() => refetch()}>
                <RefreshCw className="h-4 w-4" />Atualizar
              </Button>
              <Button size="sm" className="gap-2" onClick={handlePrint}>
                <FileText className="h-4 w-4" />Imprimir / PDF
              </Button>
            </div>
          }
        />

        {isLoading ? (
          <div className="space-y-4 animate-pulse">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-muted rounded-lg" />)}
          </div>
        ) : !report ? (
          <div className="text-center py-20 text-muted-foreground">Relatório não disponível</div>
        ) : (
          <div className="space-y-6 print:space-y-4" id="strategic-report">
            {/* Report Header */}
            <div className="bg-primary rounded-xl p-6 text-primary-foreground">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 text-primary-foreground/70 text-sm mb-2">
                    <FileText className="h-4 w-4" />
                    Relatório Estratégico
                  </div>
                  <h1 className="text-2xl font-bold">{report.companyName}</h1>
                  <p className="text-primary-foreground/70 text-sm mt-1">
                    Gerado em {format(new Date(report.generatedAt), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-4xl font-bold">{report.strategicScore}</div>
                  <div className="text-primary-foreground/70 text-sm">Score Estratégico</div>
                  <div className="text-sm mt-1">{report.planningProgress}% completo</div>
                </div>
              </div>
            </div>

            {/* Executive Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Sumário Executivo
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">{report.executiveSummary}</p>
              </CardContent>
            </Card>

            {/* Metrics Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" />KPIs
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">No prazo</span>
                      <span className="font-semibold text-green-600">{report.kpiSummary.onTrack}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Em risco</span>
                      <span className="font-semibold text-yellow-600">{report.kpiSummary.atRisk}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Atrasado</span>
                      <span className="font-semibold text-red-600">{report.kpiSummary.offTrack}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Alcançado</span>
                      <span className="font-semibold text-blue-600">{report.kpiSummary.achieved}</span>
                    </div>
                    <div className="flex justify-between text-sm pt-1 border-t">
                      <span className="font-medium">Total</span>
                      <span className="font-bold">{report.kpiSummary.total}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Target className="h-4 w-4" />OKRs
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Total</span>
                      <span className="font-semibold">{report.okrSummary.total}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Em andamento</span>
                      <span className="font-semibold text-blue-600">{report.okrSummary.inProgress}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Concluídos</span>
                      <span className="font-semibold text-green-600">{report.okrSummary.completed}</span>
                    </div>
                    <div className="flex justify-between text-sm pt-1 border-t">
                      <span className="font-medium">Progresso Médio</span>
                      <span className="font-bold">{report.okrSummary.avgProgress}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" />Planos de Ação
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Total</span>
                      <span className="font-semibold">{report.actionPlanSummary.total}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Em andamento</span>
                      <span className="font-semibold text-blue-600">{report.actionPlanSummary.inProgress}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Concluídos</span>
                      <span className="font-semibold text-green-600">{report.actionPlanSummary.completed}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Atrasados</span>
                      <span className={`font-semibold ${report.actionPlanSummary.overdue > 0 ? "text-red-600" : "text-foreground"}`}>{report.actionPlanSummary.overdue}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Mission Vision Values */}
            {report.missionVisionValues && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Missão, Visão e Valores</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Missão</div>
                    <p className="text-sm">{report.missionVisionValues.mission || <span className="text-muted-foreground italic">Não definida</span>}</p>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Visão</div>
                    <p className="text-sm">{report.missionVisionValues.vision || <span className="text-muted-foreground italic">Não definida</span>}</p>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Valores</div>
                    <p className="text-sm">{report.missionVisionValues.values || <span className="text-muted-foreground italic">Não definidos</span>}</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* SWOT Summary */}
            {report.swotSummary && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Análise SWOT</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                      <div className="text-2xl font-bold text-green-700">{report.swotSummary.strengths}</div>
                      <div className="text-xs text-green-600 font-medium mt-1">Forças</div>
                    </div>
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
                      <div className="text-2xl font-bold text-red-700">{report.swotSummary.weaknesses}</div>
                      <div className="text-xs text-red-600 font-medium mt-1">Fraquezas</div>
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                      <div className="text-2xl font-bold text-blue-700">{report.swotSummary.opportunities}</div>
                      <div className="text-xs text-blue-600 font-medium mt-1">Oportunidades</div>
                    </div>
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-center">
                      <div className="text-2xl font-bold text-yellow-700">{report.swotSummary.threats}</div>
                      <div className="text-xs text-yellow-600 font-medium mt-1">Ameaças</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Top Strategies */}
            {report.topStrategies && report.topStrategies.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Principais Estratégias</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {report.topStrategies.map((strategy: any) => (
                    <div key={strategy.id} className="flex items-start gap-3 p-3 rounded-lg border border-border">
                      <Badge className={`${strategyTypeColors[strategy.type]} border text-xs shrink-0`}>{strategy.type}</Badge>
                      <div>
                        <div className="text-sm font-medium">{strategy.title}</div>
                        <div className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{strategy.description}</div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Recommendations */}
            {report.recommendations && report.recommendations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Lightbulb className="h-5 w-5 text-yellow-500" />
                    Recomendações
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {report.recommendations.map((rec: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-3 text-sm">
                        <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                          {idx + 1}
                        </div>
                        <span className="text-foreground">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </FadeIn>
    </Layout>
  );
}
