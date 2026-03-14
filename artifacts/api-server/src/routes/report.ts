import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, companiesTable, missionVisionValuesTable, swotItemsTable, strategiesTable, objectivesTable, kpisTable, okrsTable, actionPlansTable, pdcaTable } from "@workspace/db";
import { GetReportParams, GetReportResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/companies/:companyId/report", async (req, res): Promise<void> => {
  const params = GetReportParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const companyId = params.data.companyId;
  const now = new Date();

  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, companyId));
  if (!company) {
    res.status(404).json({ error: "Company not found" });
    return;
  }

  const [mvv] = await db.select().from(missionVisionValuesTable).where(eq(missionVisionValuesTable.companyId, companyId));
  const swotItems = await db.select().from(swotItemsTable).where(eq(swotItemsTable.companyId, companyId));
  const objectives = await db.select().from(objectivesTable).where(eq(objectivesTable.companyId, companyId));
  const kpis = await db.select().from(kpisTable).where(eq(kpisTable.companyId, companyId));
  const okrs = await db.select().from(okrsTable).where(eq(okrsTable.companyId, companyId));
  const actionPlans = await db.select().from(actionPlansTable).where(eq(actionPlansTable.companyId, companyId));
  const strategies = await db.select().from(strategiesTable).where(eq(strategiesTable.companyId, companyId));

  // Scores
  const hasMvv = mvv && (mvv.mission || mvv.vision || mvv.values) ? 1 : 0;
  const hasSwot = swotItems.length >= 4 ? 1 : swotItems.length > 0 ? 0.5 : 0;
  const hasStrategies = strategies.length >= 2 ? 1 : strategies.length > 0 ? 0.5 : 0;
  const hasObjectives = objectives.length >= 2 ? 1 : objectives.length > 0 ? 0.5 : 0;
  const hasKpis = kpis.length >= 2 ? 1 : kpis.length > 0 ? 0.5 : 0;
  const hasOkrs = okrs.length >= 1 ? 1 : 0;
  const hasActionPlans = actionPlans.length >= 1 ? 1 : 0;
  const hasPdca = 1; // assume pdca is tracked

  const moduleScores = [hasMvv, hasSwot, hasStrategies, hasObjectives, hasKpis, hasOkrs, hasActionPlans, hasPdca];
  const filledModules = moduleScores.filter(s => s > 0).length;
  const planningProgress = Math.round((filledModules / moduleScores.length) * 100);
  const strategicScore = Math.round((moduleScores.reduce((a, b) => a + b, 0) / moduleScores.length) * 100);

  const swotCount = {
    strengths: swotItems.filter(s => s.type === "strength").length,
    weaknesses: swotItems.filter(s => s.type === "weakness").length,
    opportunities: swotItems.filter(s => s.type === "opportunity").length,
    threats: swotItems.filter(s => s.type === "threat").length,
  };

  const kpiStats = {
    total: kpis.length,
    onTrack: kpis.filter(k => k.status === "on_track").length,
    atRisk: kpis.filter(k => k.status === "at_risk").length,
    offTrack: kpis.filter(k => k.status === "off_track").length,
    achieved: kpis.filter(k => k.status === "achieved").length,
  };

  const okrStats = {
    total: okrs.length,
    completed: okrs.filter(o => o.status === "completed").length,
    inProgress: okrs.filter(o => o.status === "in_progress").length,
    avgProgress: okrs.length > 0 ? Math.round(okrs.reduce((sum, o) => sum + o.progress, 0) / okrs.length) : 0,
  };

  const overdueActions = actionPlans.filter(a => {
    if (!a.dueDate || a.status === "completed" || a.status === "cancelled") return false;
    return new Date(a.dueDate) < now;
  });

  const actionPlanStats = {
    total: actionPlans.length,
    completed: actionPlans.filter(a => a.status === "completed").length,
    inProgress: actionPlans.filter(a => a.status === "in_progress").length,
    overdue: overdueActions.length,
  };

  // Generate recommendations
  const recommendations: string[] = [];
  if (!mvv || (!mvv.mission && !mvv.vision && !mvv.values)) {
    recommendations.push("Defina a Missão, Visão e Valores da empresa — eles são a base do planejamento estratégico.");
  }
  if (swotItems.length < 4) {
    recommendations.push("Complete a Análise SWOT com pelo menos uma força, fraqueza, oportunidade e ameaça.");
  }
  if (strategies.length === 0) {
    recommendations.push("Utilize o Motor Estratégico para gerar estratégias FO, FA, DO e DA a partir da análise SWOT.");
  }
  if (kpis.filter(k => k.status === "off_track").length > 0) {
    recommendations.push(`${kpis.filter(k => k.status === "off_track").length} KPI(s) estão abaixo da meta — revise as estratégias e planos de ação relacionados.`);
  }
  if (overdueActions.length > 0) {
    recommendations.push(`${overdueActions.length} plano(s) de ação estão atrasados — reprioritize e reatribua responsáveis.`);
  }
  if (okrs.length === 0) {
    recommendations.push("Defina OKRs (Objectives and Key Results) para o trimestre atual para dar direcionamento à equipe.");
  }
  if (actionPlans.length === 0) {
    recommendations.push("Crie Planos de Ação (5W2H) para implementar suas estratégias aprovadas.");
  }
  if (recommendations.length === 0) {
    recommendations.push("Excelente! O planejamento estratégico está bem estruturado. Mantenha o monitoramento contínuo dos KPIs e OKRs.");
    recommendations.push("Realize revisões mensais do PDCA para garantir a melhoria contínua dos processos.");
  }

  // Executive summary
  const executiveSummary = `
O planejamento estratégico da ${company.name} apresenta um Score Estratégico de ${strategicScore}/100, com ${planningProgress}% de progresso no preenchimento dos módulos de planejamento.

A empresa possui ${swotCount.strengths} força(s), ${swotCount.weaknesses} fraqueza(s), ${swotCount.opportunities} oportunidade(s) e ${swotCount.threats} ameaça(s) mapeadas. ${strategies.filter(s => s.status === "approved" || s.status === "in_progress").length} estratégia(s) estão em andamento.

Em termos de performance, ${kpiStats.onTrack} de ${kpiStats.total} KPIs estão no caminho certo, e os OKRs apresentam progresso médio de ${okrStats.avgProgress}%. ${actionPlanStats.overdue > 0 ? `Há ${actionPlanStats.overdue} plano(s) de ação com atraso que requerem atenção imediata.` : "Todos os planos de ação estão dentro do prazo."}
  `.trim();

  const topStrategies = strategies.filter(s => s.status === "approved" || s.status === "in_progress").slice(0, 5);

  const report = {
    companyId,
    companyName: company.name,
    generatedAt: now,
    executiveSummary,
    missionVisionValues: mvv || { id: 0, companyId, mission: null, vision: null, values: null, createdAt: now, updatedAt: now },
    swotSummary: swotCount,
    strategicScore,
    planningProgress,
    topStrategies,
    kpiSummary: kpiStats,
    okrSummary: okrStats,
    actionPlanSummary: actionPlanStats,
    recommendations,
  };

  res.json(GetReportResponse.parse(report));
});

export default router;
