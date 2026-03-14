import { Router, type IRouter } from "express";
import { db, kpiLibraryTable } from "@workspace/db";
import { ListKpiLibraryQueryParams, ListKpiLibraryResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/kpi-library", async (req, res): Promise<void> => {
  const query = ListKpiLibraryQueryParams.safeParse(req.query);

  let items = await db.select().from(kpiLibraryTable).orderBy(kpiLibraryTable.sector, kpiLibraryTable.area, kpiLibraryTable.name);

  if (query.success) {
    if (query.data.sector) {
      items = items.filter(i => i.sector === query.data.sector);
    }
    if (query.data.area) {
      items = items.filter(i => i.area === query.data.area);
    }
  }

  res.json(ListKpiLibraryResponse.parse(items));
});

export default router;
