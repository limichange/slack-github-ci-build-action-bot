import { Octokit } from "@octokit/rest";

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

const OWNER = process.env.GITHUB_OWNER!;
const REPO = process.env.GITHUB_REPO!;

export async function triggerWorkflow(
  workflowId: string,
  ref: string
): Promise<void> {
  await octokit.request(
    "POST /repos/{owner}/{repo}/actions/workflows/{workflow_id}/dispatches",
    {
      owner: OWNER,
      repo: REPO,
      workflow_id: workflowId,
      ref,
    }
  );
}
