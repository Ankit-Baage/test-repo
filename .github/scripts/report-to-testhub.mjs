// Managed by TestHub. Local changes to this file may be replaced during setup.
const required = ["TESTHUB_URL", "TESTHUB_PROJECT_ID", "TESTHUB_WEBHOOK_SECRET"];
for (const name of required) {
  if (!process.env[name]?.trim()) throw new Error('TestHub repo setup is incomplete: missing ' + name + '.');
}

const outcomes = [process.env.TESTS_OUTCOME, process.env.BUILD_OUTCOME, process.env.LINT_OUTCOME];
const passed = outcomes.every((outcome) => outcome === "success");
const baseUrl = process.env.TESTHUB_URL.replace(/\/+$/, "");
const branch = process.env.GITHUB_REF_NAME ?? "";
const assignment = /^qa\/tests\/assignment-(\d+)$/.exec(branch);
const reportUrl = process.env.GITHUB_RUN_URL;

const payload = {
  projectId: Number(process.env.TESTHUB_PROJECT_ID),
  testingAssignmentId: assignment ? Number(assignment[1]) : null,
  assignmentId: null,
  source: "github-actions",
  event: passed ? "RUN_COMPLETED" : "RUN_FAILED",
  externalId: 'run-' + process.env.GITHUB_RUN_ID + '-' + process.env.GITHUB_RUN_ATTEMPT,
  runName: process.env.GITHUB_WORKFLOW + ' #' + process.env.GITHUB_RUN_NUMBER,
  actor: process.env.GITHUB_ACTOR ?? "github-actions",
  branch,
  commitSha: process.env.GITHUB_SHA ?? "",
  pullRequestUrl: "",
  reportUrl,
  minimumGateStatus: passed ? "PASSED" : "FAILED",
  testSuiteStatus: process.env.TESTS_OUTCOME === "success" ? "PASSED" : "FAILED",
};

const response = await fetch(baseUrl + '/api/webhooks/ci', {
  method: "POST",
  headers: {
    "content-type": "application/json",
    "x-testhub-webhook-secret": process.env.TESTHUB_WEBHOOK_SECRET,
  },
  body: JSON.stringify(payload),
});
const responseBody = await response.text();
if (!response.ok) throw new Error('TestHub webhook returned ' + response.status + ': ' + responseBody);
console.log('TestHub recorded run ' + responseBody);
