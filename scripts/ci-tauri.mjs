// Wrapper around the Tauri CLI. In GitHub Actions, if the build fails,
// post the tail of the output as a repository issue so the error is
// visible without opening the Actions log.
import { spawn } from "node:child_process";

const args = process.argv.slice(2);
const child = spawn("npx", ["tauri", ...args], { shell: true });
let output = "";
const collect = (chunk) => {
  const text = chunk.toString();
  output += text;
  if (output.length > 200_000) output = output.slice(-200_000);
};
child.stdout.on("data", (c) => { process.stdout.write(c); collect(c); });
child.stderr.on("data", (c) => { process.stderr.write(c); collect(c); });

child.on("close", async (code) => {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPOSITORY;
  if (code !== 0 && token && repo) {
    const tail = output.slice(-12_000).replace(/```/g, "``\\`");
    try {
      await fetch(`https://api.github.com/repos/${repo}/issues`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: `CI 构建失败: tauri ${args.join(" ")} (exit ${code})`,
          body: "```\n" + tail + "\n```",
        }),
      });
    } catch {}
  }
  process.exit(code ?? 1);
});
