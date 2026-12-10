import { stitch } from "@google/stitch-sdk";
import fs from "node:fs/promises";
import path from "node:path";

if (!process.env.STITCH_API_KEY) {
  throw new Error("Missing GitHub Actions secret STITCH_API_KEY.");
}

const stateDir = ".stitch";
const stateFile = path.join(stateDir, "openvoicelabs.json");
const finalOutput = "stitch-source/openvoicelabs-redesign";

const screensToGenerate = [
  {
    key: "landing",
    prompt: `Design an original, premium, responsive marketing website for OpenVoiceLabs, an AI voice and audio platform. Do not copy another brand's logo, exact layout, text, screenshots, or assets. Visual direction: editorial minimalism, generous whitespace, warm white backgrounds, charcoal typography, hairline neutral dividers, quiet lavender/violet accent, and abstract gradient audio artwork. Build a full landing page with compact nav (Creative, Agents, Developers, Resources, Pricing, Log in, Start creating), hero headline "Give every idea a voice.", a convincing audio creation preview with Text to Speech, Music, Transcription, Dubbing, and Voice Design tabs, voice selection, script area, Creative Studio, Conversational AI and Developer Platform sections, a grid of audio tools, AI agents, developer code example, responsible-use principles and complete footer. Use OpenVoiceLabs naming and original copy. Responsive and accessible.`
  },
  {
    key: "studio-overview",
    prompt: `Design an original desktop-first workspace overview for OpenVoiceLabs. Quiet warm-white canvas, charcoal typography, thin borders, restrained lavender accent, precise spacing. Include compact left sidebar with brand, workspace selector, search and links: Home, Projects, Text to Speech, Voice Design, Voice Library, Voice Cloning, Dubbing, Sound Effects, Audiobooks, AI Agents, API and Settings. Main workspace: greeting, Create something new tool cards, recent projects with artwork/status, account usage, recent activity and getting-started prompt. Top bar: command search, help, notifications and profile. Original abstract artwork and plausible sample project names. Do not copy any competitor interface. Responsive.`
  },
  {
    key: "text-to-speech",
    prompt: `Design an original professional Text to Speech editor for OpenVoiceLabs. Premium minimal creative SaaS interface with warm white surfaces, soft gray editor canvas, charcoal typography, fine dividers and restrained violet accent. Include compact left app navigation, top project bar with save status and export, large text/script editor with paragraph blocks and character count, right voice panel with original gradient orb avatars and voice descriptions, language/model selection, speed/stability/expressiveness controls, bottom audio player with waveform, play, regenerate and download actions. Include generation state and sample script. OpenVoiceLabs branding only; do not copy competitor interfaces or assets. Responsive desktop-first.`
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
  if (!projectId) throw new Error("Stitch created a project but returned no project ID.");
  await fs.writeFile(stateFile, JSON.stringify({ projectId, title: "OpenVoiceLabs — Product UI Redesign" }, null, 2) + "\n");
}

console.log("Using Stitch project:", projectId);
const project = stitch.project(projectId);
await fs.rm(finalOutput, { recursive: true, force: true });
await fs.mkdir(finalOutput, { recursive: true });

const manifest = {
  projectId,
  projectUrl: "https://stitch.withgoogle.com/projects/" + projectId,
  generatedAt: new Date().toISOString(),
  screens: []
};

for (const item of screensToGenerate) {
  console.log("Generating Stitch screen:", item.key);
  const raw = await stitch.callTool("generate_screen_from_text", {
    projectId,
    prompt: item.prompt
  });
  const screenData = (raw?.outputComponents || [])
    .flatMap(component => component?.design?.screens || [])
    .find(entry => entry?.screenId || entry?.name || entry?.id);
  if (!screenData) {
    throw new Error("Stitch API returned no screen data for " + item.key + ".");
  }
  const screenId = String(screenData.screenId || screenData.name || screenData.id).split("/").pop();
  const details = await stitch.callTool("get_screen", {
    name: "projects/" + projectId + "/screens/" + screenId,
    projectId,
    screenId
  });

  const targetDir = path.join(finalOutput, item.key);
  await fs.mkdir(targetDir, { recursive: true });

  const findDownloadUrl = (value) => {
    if (!value || typeof value !== "object") return "";
    if (typeof value.downloadUrl === "string") return value.downloadUrl;
    for (const child of Object.values(value)) {
      const found = findDownloadUrl(child);
      if (found) return found;
    }
    return "";
  };
  const htmlAsset = details?.htmlCode;
  let html = typeof htmlAsset === "string" ? htmlAsset : "";
  if (!html) {
    const htmlUrl = findDownloadUrl(htmlAsset) || findDownloadUrl(details);
    if (htmlUrl) {
      const response = await fetch(htmlUrl);
      if (!response.ok) throw new Error("HTML download failed: HTTP " + response.status);
      html = await response.text();
    }
  }
  if (!html.trim()) {
    console.error("Stitch get_screen response:", JSON.stringify(details).slice(0, 6000));
    throw new Error("Stitch returned no downloadable HTML for " + item.key);
  }
  await fs.writeFile(path.join(targetDir, "code.html"), html, "utf8");

  const imageUrl = findDownloadUrl(details?.screenshot);
  if (imageUrl) {
    try {
      const response = await fetch(imageUrl);
      if (response.ok) await fs.writeFile(path.join(targetDir, "screen.png"), Buffer.from(await response.arrayBuffer()));
    } catch (error) {
      console.warn("Screenshot unavailable for", item.key, error?.message || error);
    }
  }

  manifest.screens.push({
    key: item.key,
    screenId,
    html: finalOutput + "/" + item.key + "/code.html",
    screenshot: finalOutput + "/" + item.key + "/screen.png"
  });
  console.log("Exported", item.key, "=>", screenId);
}

if (manifest.screens.length !== screensToGenerate.length) {
  throw new Error("Not all generated Stitch screens were exported.");
}
await fs.writeFile(path.join(finalOutput, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log("All Stitch screens exported:", manifest.screens.length);
console.log("Stitch project:", manifest.projectUrl);
