import { handle } from "@/lib/api";
import { connect, getSettings, SettingsModel } from "@/lib/db";
import { settingsSchema } from "@/lib/types";

export const dynamic = "force-dynamic";

export const GET = () => handle(async () => Response.json(await getSettings()));

export const PUT = (req: Request) =>
  handle(async () => {
    const data = settingsSchema.parse(await req.json());
    await connect();
    await SettingsModel.updateOne({ _id: "main" }, { data }, { upsert: true });
    return Response.json(data);
  });
