import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, companiesTable, missionVisionValuesTable, swotItemsTable, strategiesTable, objectivesTable, kpisTable, okrsTable, actionPlansTable, pdcaTable } from "@workspace/db";
import { GetDashboardParams, GetDashboardResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/companies/:companyId/dashboard", async (req, res): Promise<void> => {
  const params = GetDashboardParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const companyId = params.data.companyId;
  const now = new Date();

  const [mvv] = await db.select().from(missionVisionValuesTable).where(eq(missionVisionValuesTable.companyId, companyId));
  const swotItems = await db.select().from(swotItemsTable).where(eq(swotItemsTable.companyId, companyId));
  const objectives = await db.select().from(objectivesTable).where(eq(objectivesTable.companyId, companyId));
  const kpis = await db.select().from(kpisTable).where(eq(kpisTable.companyId, companyId));
  const okrs = await db.select().from(okrsTable).where(eq(okrsTable.companyId, companyId));
  const actionPlans = await db.select().from(actionPlansTable).where(eq(actionPlansTable.companyId, companyId));
  const pdcas = await db.select().from(pdcaTable).where(eq(pdcaTable.companyId, companyId));
  const strategies = await db.select().from(strategiesTable).where(eq(strategiesTable.companyId, companyId));

  // Planning modules scores (0-1)
  const hasMvv = mvv && (mvv.mission || mvv.vision || mvv.values) ? 1 : 0;
  const hasSwot = swotItems.length >= 4 ? 1 : swotItems.length > 0 ? 0.5 : 0;
  const hasStrategies = strategies.length >= 2 ? 1 : strategies.length > 0 ? 0.5 : 0;
  const hasObjectives = objectives.length >= 2 ? 1 : objectives.length > 0 ? 0.5 : 0;
  const hasKpis = kpis.length >= 2 ? 1 : kpis.length > 0 ? 0.5 : 0;
  const hasOkrs = okrs.length >= 1 ? 1 : 0;
  const hasActionPlans = actionPlans.length >= 1 ? 1 : 0;
  const hasPdca = pdcas.length >= 1 ? 1 : 0;

  const moduleScores = [hasMvv, hasSwot, hasStrategies, hasObjectives, hasKpis, hasOkrs, hasActionPlans, hasPdca];
  const filledModules = moduleScores.filter(s => s > 0).length;
  const planningProgress = Math.round((filledModules / moduleScores.length) * 100);
  const strategicScore = Math.round((moduleScores.reduce((a, b) => a + b, 0) / moduleScores.length) * 100);

  // KPI stats
  const kpiStats = {
    total: kpis.length,
    onTrack: kpis.filter(k => k.status === "on_track").length,
    atRisk: kpis.filter(k => k.status === "at_risk").length,
    offTrack: kpis.filter(k => k.status === "off_track").length,
    achieved: kpis.filter(k => k.status === "achieved").length,
  };

  // OKR stats
  const okrStats = {
    total: okrs.length,
    completed: okrs.filter(o => o.status === "completed").length,
    inProgress: okrs.filter(o => o.status === "in_progress").length,
    avgProgress: okrs.length > 0 ? Math.round(okrs.reduce((sum, o) => sum + o.progress, 0) / okrs.length) : 0,
  };

  // Action plan stats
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

  // SWOT counts
  const swotCount = {
    strengths: swotItems.filter(s => s.type === "strength").length,
    weaknesses: swotItems.filter(s => s.type === "weakness").length,
    opportunities: swotItems.filter(s => s.type === "opportunity").length,
    threats: swotItems.filter(s => s.type === "threat").length,
  };

  // Objectives by area
  const areas = ["marketing", "operations", "logistics", "hr", "finance"];
  const objectivesByArea = areas.map(area => {
    const areaObjs = objectives.filter(o => o.area === area);
    return {
      area,
      total: areaObjs.length,
      completed: areaObjs.filter(o => o.status === "completed").length,
      inProgress: areaObjs.filter(o => o.status === "in_progress").length,
    };
  });

  // Alerts
  const alerts: { type: string; title: string; description: string; severity: string; referenceId: number | null }[] = [];

  kpis.filter(k => k.status === "off_track").slice(0, 3).forEach(k => {
    alerts.push({
      type: "kpi_off_track",
      title: `KPI Fora da Meta: ${k.name}`,
      description: `Atual: ${k.currentValue}${k.unit}, Meta: ${k.targetValue}${k.unit}`,
      severity: "high",
      referenceId: k.id,
    });
  });

  overdueActions.slice(0, 3).forEach(a => {
    alerts.push({
      type: "action_plan_overdue",
      title: `Plano de Ação Atrasado: ${a.title}`,
      description: `Prazo: ${a.dueDate}, Status: ${a.status}`,
      severity: "high",
      referenceId: a.id,
    });
  });

  okrs.filter(o => o.status === "in_progress" && o.progress < 30).slice(0, 2).forEach(o => {
    alerts.push({
      type: "okr_delayed",
      title: `OKR com baixo progresso: ${o.objective.substring(0, 50)}`,
      description: `Progresso atual: ${Math.round(o.progress)}%`,
      severity: "medium",
      referenceId: o.id,
    });
  });

  const dashboard = {
    companyId,
    strategicScore,
    planningProgress,
    kpiStats,
    okrStats,
    actionPlanStats,
    alerts,
    swotCount,
    objectivesByArea,
  };

  res.json(GetDashboardResponse.parse(dashboard));
});

export default router;
