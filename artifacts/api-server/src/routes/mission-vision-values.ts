import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, missionVisionValuesTable } from "@workspace/db";
import {
  GetMissionVisionValuesParams,
  UpsertMissionVisionValuesParams,
  UpsertMissionVisionValuesBody,
  GetMissionVisionValuesResponse,
  UpsertMissionVisionValuesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/companies/:companyId/mission-vision-values", async (req, res): Promise<void> => {
  const params = GetMissionVisionValuesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [record] = await db.select().from(missionVisionValuesTable).where(eq(missionVisionValuesTable.companyId, params.data.companyId));
  if (!record) {
    // Return empty record
    const empty = { id: 0, companyId: params.data.companyId, mission: null, vision: null, values: null, createdAt: new Date(), updatedAt: new Date() };
    res.json(GetMissionVisionValuesResponse.parse(empty));
    return;
  }
  res.json(GetMissionVisionValuesResponse.parse(record));
});

router.put("/companies/:companyId/mission-vision-values", async (req, res): Promise<void> => {
  const params = UpsertMissionVisionValuesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpsertMissionVisionValuesBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db.select().from(missionVisionValuesTable).where(eq(missionVisionValuesTable.companyId, params.data.companyId));

  let record;
  if (existing.length === 0) {
    [record] = await db.insert(missionVisionValuesTable).values({ companyId: params.data.companyId, ...parsed.data }).returning();
  } else {
    [record] = await db.update(missionVisionValuesTable).set(parsed.data).where(eq(missionVisionValuesTable.companyId, params.data.companyId)).returning();
  }

  res.json(UpsertMissionVisionValuesResponse.parse(record));
});

export default router;
