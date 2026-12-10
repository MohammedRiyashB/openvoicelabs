import { stitch } from "@google/stitch-sdk";
import fs from "node:fs/promises";
import path from "node:path";

if (!process.env.STITCH_API_KEY) {
  throw new Error("Missing GitHub Actions secret STITCH_API_KEY. Add it under Settings > Secrets and variables > Actions.");
}

const stateDir = ".stitch";
const stateFile = path.join(stateDir, "openvoicelabs.json");
const tempOutput = "stitch-generated";
const finalOutput = "stitch-source/openvoicelabs-redesign";

const screensToGenerate = [
  {
    key: "landing",
    prompt: `Design an original, premium, responsive marketing website for OpenVoiceLabs, an AI voice and audio platform. Do not copy or reference another brand's logo, exact layout, text, screenshots, or assets. Visual direction: editorial minimalism, generous whitespace, warm white backgrounds, charcoal typography, hairline neutral dividers, quiet lavender/violet accent, and abstract gradient audio artwork. Build a full landing page with compact nav (Creative, Agents, Developers, Resources, Pricing, Log in, Start creating), hero headline "Give every idea a voice.", a convincing interactive-looking audio creation preview with Text to Speech, Music, Transcription, Dubbing, and Voice Design tabs, voice selection, a script area, product sections for Creative Studio, Conversational AI and Developer Platform, a grid of tools (Text to Speech, Voice Library, Voice Cloning, Dubbing, Sound Effects, Voice Isolation, Audiobooks, Voiceover Studio), an AI agents section, a developer code example, responsible-use principles and a complete footer. Use only OpenVoiceLabs naming and original copy. Make layouts responsive and accessible.`
  },
  {
    key: "studio-overview",
    prompt: `Design an original desktop-first workspace overview for OpenVoiceLabs, a premium AI voice and audio creation platform. Use a quiet warm-white and light neutral canvas, charcoal typography, thin borders, restrained lavender accent, precise spacing and subtle depth. Include a compact left sidebar with brand, workspace selector, search and links: Home, Projects, Text to Speech, Voice Design, Voice Library, Voice Cloning, Dubbing, Sound Effects, Audiobooks, AI Agents, API and Settings. Main workspace should have a greeting, "Create something new" tool cards, recent projects with thumbnail artwork/status, an account usage summary, recent activity and a getting-started prompt. Top bar: command search, help, notifications and profile. Use original abstract artwork and plausible sample project names. No other brand's logo, copy or exact screen design. Responsive.`
  },
  {
    key: "text-to-speech",
    prompt: `Design an original professional Text to Speech editor for OpenVoiceLabs. Aim for a premium, minimal creative SaaS interface with warm white surfaces, soft gray editor canvas, charcoal typography, fine dividers and a restrained violet accent. Include a compact left app navigation, top project bar with save status and export, large text/script editor with paragraph blocks and character count, a right voice panel with original gradient orb avatars and voice descriptions, language/model selection, speed/stability/expressiveness controls, and a bottom audio player with waveform, play, regenerate and download actions. Include a clear generation state and a sample script. Use OpenVoiceLabs branding only; do not copy any existing competitor interface or assets. Responsive desktop-first layout.`
  }
];

await fs.mkdir(stateDir, { recursive: true });
let projectId = "";
try {
  const saved = JSON.parse(await fs.readFile(stateFile, "utf8"));
  projectId = typeof saved.projectId === "string" ? saved.projectId : "";
} catch {}

if (!projectId) {
  const created = await stitch.callTool("create_project", {
    title: "OpenVoiceLabs — Product UI Redesign"
  });
  const resourceName = created?.name || created?.project?.name || "";
  projectId = String(created?.projectId || created?.project?.projectId || resourceName).split("/").pop();
  if (!projectId) {
    throw new Error("Google Stitch created a project but did not return a project ID.");
  }
  await fs.writeFile(
    stateFile,
    JSON.stringify({ projectId, title: "OpenVoiceLabs — Product UI Redesign" }, null, 2) + "\n"
  );
  console.log("Created Stitch project:", projectId);
} else {
  console.log("Reusing Stitch project:", projectId);
}

const project = stitch.project(projectId);
const generated = [];
for (const item of screensToGenerate) {
  console.log("Generating Stitch screen:", item.key);
  const raw = await stitch.callTool("generate_screen_from_text", {
    projectId,
    prompt: item.prompt
  });
  const screens = (raw?.outputComponents || []).flatMap(component =>
    component?.design?.screens || []
  );
  const screen = screens[0];
  if (!screen) {
    throw new Error("Stitch returned no screen for " + item.key);
  }
  const resourceName = screen.name || screen.screenId || screen.id || "";
  const screenId = String(resourceName).split("/").pop();
  if (!screenId) {
    throw new Error("Stitch returned a screen without an ID for " + item.key);
  }
  generated.push({ key: item.key, screenId });
  console.log("Generated", item.key, "=>", screenId);
}

console.log("Downloading Stitch HTML, screenshots and referenced assets...");
const download = await project.downloadAssets(tempOutput, {
  fileMode: 0o644,
  assetsSubdir: "assets"
});
if (!download?.success) {
  throw new Error(download?.error?.message || "Stitch export failed.");
}
if (download.warnings?.length) {
  for (const warning of download.warnings) {
    console.warn("Stitch export warning:", warning);
  }
}

await fs.mkdir(finalOutput, { recursive: true });
const manifest = {
  projectId,
  projectUrl: "https://stitch.withgoogle.com/projects/" + projectId,
  generatedAt: new Date().toISOString(),
  screens: []
};

for (const item of generated) {
  const trace = download.screens.find(entry =>
    entry.screenId === item.screenId || item.screenId.endsWith(entry.screenId)
  );
  if (!trace) {
    console.warn("No exported files found for", item.key, item.screenId);
    continue;
  }
  const sourceDir = path.join(tempOutput, trace.screenSlug);
  const targetDir = path.join(finalOutput, item.key);
  await fs.rm(targetDir, { recursive: true, force: true });
  await fs.cp(sourceDir, targetDir, { recursive: true });
  manifest.screens.push({
    key: item.key,
    screenId: item.screenId,
    html: "stitch-source/openvoicelabs-redesign/" + item.key + "/code.html",
    screenshot: "stitch-source/openvoicelabs-redesign/" + item.key + "/screen.png"
  });
}

if (manifest.screens.length !== generated.length) {
  throw new Error(
    "Stitch generated " + generated.length + " screens, but only " +
    manifest.screens.length + " screen exports were found. Check the workflow logs."
  );
}

await fs.writeFile(
  path.join(finalOutput, "manifest.json"),
  JSON.stringify(manifest, null, 2) + "\n"
);
await fs.rm(tempOutput, { recursive: true, force: true });
console.log("Exported", manifest.screens.length, "Stitch screens and public assets.");
console.log("Stitch project:", manifest.projectUrl);
