import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, strategiesTable, swotItemsTable } from "@workspace/db";
import {
  GetStrategiesParams,
  GenerateStrategiesParams,
  UpdateStrategyParams,
  UpdateStrategyBody,
  DeleteStrategyParams,
  GetStrategiesResponse,
  GenerateStrategiesResponse,
  UpdateStrategyResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/companies/:companyId/strategies", async (req, res): Promise<void> => {
  const params = GetStrategiesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const items = await db.select().from(strategiesTable).where(eq(strategiesTable.companyId, params.data.companyId)).orderBy(strategiesTable.type, strategiesTable.createdAt);
  res.json(GetStrategiesResponse.parse(items));
});

// Auto-generate strategies from SWOT
router.post("/companies/:companyId/strategies", async (req, res): Promise<void> => {
  const params = GenerateStrategiesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const companyId = params.data.companyId;
  const swotItems = await db.select().from(swotItemsTable).where(eq(swotItemsTable.companyId, companyId));

  const strengths = swotItems.filter(i => i.type === "strength");
  const weaknesses = swotItems.filter(i => i.type === "weakness");
  const opportunities = swotItems.filter(i => i.type === "opportunity");
  const threats = swotItems.filter(i => i.type === "threat");

  const generatedStrategies: { companyId: number; type: string; title: string; description: string; status: string }[] = [];

  // FO: Strengths + Opportunities
  if (strengths.length > 0 && opportunities.length > 0) {
    for (let i = 0; i < Math.min(strengths.length, opportunities.length, 2); i++) {
      const s = strengths[i];
      const o = opportunities[i < opportunities.length ? i : 0];
      generatedStrategies.push({
        companyId,
        type: "FO",
        title: `Alavancar ${s.description.substring(0, 40)} para explorar ${o.description.substring(0, 40)}`,
        description: `Estratégia ofensiva: Utilize a força "${s.description}" para aproveitar a oportunidade "${o.description}". Esta estratégia busca maximizar o crescimento e expandir mercado.`,
        status: "proposed",
      });
    }
  }

  // FA: Strengths + Threats
  if (strengths.length > 0 && threats.length > 0) {
    for (let i = 0; i < Math.min(strengths.length, threats.length, 2); i++) {
      const s = strengths[i < strengths.length ? i : 0];
      const t = threats[i];
      generatedStrategies.push({
        companyId,
        type: "FA",
        title: `Usar ${s.description.substring(0, 40)} para neutralizar ${t.description.substring(0, 40)}`,
        description: `Estratégia defensiva: Use a força "${s.description}" para mitigar a ameaça "${t.description}". Esta estratégia busca proteger a posição competitiva da empresa.`,
        status: "proposed",
      });
    }
  }

  // DO: Weaknesses + Opportunities
  if (weaknesses.length > 0 && opportunities.length > 0) {
    for (let i = 0; i < Math.min(weaknesses.length, opportunities.length, 2); i++) {
      const w = weaknesses[i];
      const o = opportunities[i < opportunities.length ? i : 0];
      generatedStrategies.push({
        companyId,
        type: "DO",
        title: `Superar ${w.description.substring(0, 40)} aproveitando ${o.description.substring(0, 40)}`,
        description: `Estratégia de melhoria: Supere a fraqueza "${w.description}" para aproveitar a oportunidade "${o.description}". Invista em capacitação e recursos.`,
        status: "proposed",
      });
    }
  }

  // DA: Weaknesses + Threats
  if (weaknesses.length > 0 && threats.length > 0) {
    for (let i = 0; i < Math.min(weaknesses.length, threats.length, 2); i++) {
      const w = weaknesses[i];
      const t = threats[i < threats.length ? i : 0];
      generatedStrategies.push({
        companyId,
        type: "DA",
        title: `Minimizar impacto de ${w.description.substring(0, 40)} frente a ${t.description.substring(0, 40)}`,
        description: `Estratégia de sobrevivência: Minimize o efeito da fraqueza "${w.description}" diante da ameaça "${t.description}". Priorize a proteção e eficiência operacional.`,
        status: "proposed",
      });
    }
  }

  if (generatedStrategies.length === 0) {
    res.json([]);
    return;
  }

  const inserted = await db.insert(strategiesTable).values(generatedStrategies).returning();
  res.json(GenerateStrategiesResponse.parse(inserted));
});

router.patch("/companies/:companyId/strategies/:id", async (req, res): Promise<void> => {
  const params = UpdateStrategyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateStrategyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.update(strategiesTable).set(parsed.data).where(and(eq(strategiesTable.id, params.data.id), eq(strategiesTable.companyId, params.data.companyId))).returning();
  if (!item) {
    res.status(404).json({ error: "Strategy not found" });
    return;
  }
  res.json(UpdateStrategyResponse.parse(item));
});

router.delete("/companies/:companyId/strategies/:id", async (req, res): Promise<void> => {
  const params = DeleteStrategyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [item] = await db.delete(strategiesTable).where(and(eq(strategiesTable.id, params.data.id), eq(strategiesTable.companyId, params.data.companyId))).returning();
  if (!item) {
    res.status(404).json({ error: "Strategy not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
