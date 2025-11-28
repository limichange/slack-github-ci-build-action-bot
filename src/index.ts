import "dotenv/config";
import { App } from "@slack/bolt";
import { triggerWorkflow } from "./github";

const {
  SLACK_SIGNING_SECRET,
  SLACK_BOT_TOKEN,
  SLACK_APP_TOKEN,
  PORT = "3000",
  WORKFLOW_ID = "build.yml",
  GITHUB_REF = "main",
} = process.env;

if (!SLACK_SIGNING_SECRET || !SLACK_BOT_TOKEN) {
  throw new Error("Missing SLACK_SIGNING_SECRET or SLACK_BOT_TOKEN");
}

const appConfig = SLACK_APP_TOKEN
  ? {
      token: SLACK_BOT_TOKEN,
      signingSecret: SLACK_SIGNING_SECRET,
      socketMode: true,
      appToken: SLACK_APP_TOKEN,
    }
  : {
      token: SLACK_BOT_TOKEN,
      signingSecret: SLACK_SIGNING_SECRET,
    };

const app = new App(appConfig);

// Listen for @mentions
app.event("app_mention", async ({ event, say }) => {
  try {
    const rawText = event.text || "";
    // rawText: "<@BOTID> build"

    const withoutMention = rawText.replace(/<@[^>]+>\s*/, "").trim().toLowerCase();

    if (withoutMention !== "build") {
      await say({
        text: `Usage: \`@Bot build\``,
        thread_ts: event.ts,
      });
      return;
    }

    // Trigger GitHub Actions
    await triggerWorkflow(WORKFLOW_ID, GITHUB_REF);

    await say({
      text: `<@${event.user}> Build triggered!`,
      thread_ts: event.ts,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Error:", err);
    await say({
      text: `<@${event.user}> Build failed: \`${message}\``,
      thread_ts: event.ts,
    });
  }
});

(async () => {
  await app.start(Number(PORT));
  console.log(`Slack CI Bot running on port ${PORT}`);
})();
