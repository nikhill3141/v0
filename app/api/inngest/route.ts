import { serve } from "inngest/next";
import { inngest } from "../../../components/inngest/client"
import { processTask } from "@/components/inngest/functions";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [processTask],
});