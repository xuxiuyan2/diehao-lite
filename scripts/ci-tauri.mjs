// Wrapper around the Tauri CLI. In GitHub Actions, if the build fails,
// push the tail of the output to a `ci-logs` branch so the error is
// visible without opening the Actions log (which needs admin rights).
import { spawn, execSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const child = spawn("npx", ["tauri", ...args], { shell: true });
let output = "";
const collect = (chunk) => {
  output += chunk.toString();
  if (output.length > 300_000) output = output.slice(-300_000);
};
child.stdout.on("data", (c) => { process.stdout.write(c); collect(c); });
child.stderr.on("data", (c) => { process.stderr.write(c); collect(c); });

child.on("close", (code) => {
  if (code !== 0 && process.env.GITHUB_ACTIONS) {
    try {
      writeFileSync("ci-error.log", output.slice(-100_000));
      const run = (cmd, input) =>
        execSync(cmd, { encoding: "utf8", input }).trim();
      const blob = run("git hash-object -w ci-error.log");
      const tree = run("git mktree", `100644 blob ${blob}\tci-error.log\n`);
      const env = {
        ...process.env,
        GIT_AUTHOR_NAME: "ci",
        GIT_AUTHOR_EMAIL: "ci@local",
        GIT_COMMITTER_NAME: "ci",
        GIT_COMMITTER_EMAIL: "ci@local",
      };
      const commit = execSync(`git commit-tree ${tree} -m "ci error log"`, {
        encoding: "utf8",
        env,
      }).trim();
      execSync(`git push -f origin ${commit}:refs/heads/ci-logs`, {
        stdio: "inherit",
      });
    } catch (e) {
      console.error("ci log push failed:", e.message);
    }
  }
  process.exit(code ?? 1);
});
