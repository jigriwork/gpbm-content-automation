const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const inputPath = path.join(rootDir, "config", "input.json");
const outputPath = path.join(rootDir, "src", "data", "storyInput.generated.ts");

const allowedEmotion = new Set(["normal", "sad", "tense", "hopeful"]);
const allowedBackground = new Set(["midnight", "ember", "ocean", "violet", "warm-shadow"]);
const allowedTextStyle = new Set(["cinematic", "glow", "minimal", "premium"]);
const allowedLayout = new Set(["cinematic-center", "subtitle-bottom", "split-emphasis"]);
const warnings = [];

const fail = (message) => {
    console.error(`\n[Story Input Error] ${message}`);
    console.error("File expected: config/input.json\n");
    process.exit(1);
};

if (!fs.existsSync(inputPath)) {
    fail("Missing config/input.json");
}

let json;
try {
    const raw = fs.readFileSync(inputPath, "utf-8");
    json = JSON.parse(raw);
} catch (err) {
    fail(`Invalid JSON format. ${err.message}`);
}

const errors = [];

if (!json || typeof json !== "object") {
    errors.push("Root must be an object.");
}

if (typeof json.title !== "string" || json.title.trim().length === 0) {
    errors.push("`title` must be a non-empty string.");
}

if (!Array.isArray(json.scenes) || json.scenes.length === 0) {
    errors.push("`scenes` must be a non-empty array.");
}

const normalizedAudio = {
    enabled: false,
    narrationFile: "audio/narration.mp3",
};

if (json.audio && typeof json.audio === "object") {
    if (typeof json.audio.enabled === "boolean") {
        normalizedAudio.enabled = json.audio.enabled;
    }
    if (typeof json.audio.narrationFile === "string" && json.audio.narrationFile.trim().length > 0) {
        normalizedAudio.narrationFile = json.audio.narrationFile.trim().replace(/\\/g, "/");
    }
}

if (normalizedAudio.enabled && !normalizedAudio.narrationFile) {
    errors.push("audio.narrationFile is required when audio.enabled is true.");
}

if (normalizedAudio.enabled) {
    const narrationPath = path.join(rootDir, "public", normalizedAudio.narrationFile);
    if (!fs.existsSync(narrationPath)) {
        errors.push(
            `Narration file not found: public/${normalizedAudio.narrationFile}. Add the file or set audio.enabled to false.`,
        );
    }
}

const normalizedScenes = [];

if (Array.isArray(json.scenes)) {
    json.scenes.forEach((scene, index) => {
        const prefix = `scenes[${index}]`;
        const sceneErrorsBefore = errors.length;

        if (!scene || typeof scene !== "object") {
            errors.push(`${prefix} must be an object.`);
            return;
        }

        const headlineSource =
            typeof scene.headline === "string" && scene.headline.trim().length > 0
                ? scene.headline
                : typeof scene.text === "string" && scene.text.trim().length > 0
                    ? scene.text
                    : "";

        if (!headlineSource) {
            errors.push(`${prefix}.headline is required (or provide legacy field ${prefix}.text).`);
        }

        if (!allowedEmotion.has(scene.emotion)) {
            errors.push(`${prefix}.emotion must be one of: normal, sad, tense, hopeful.`);
        }

        if (!Number.isFinite(scene.duration) || scene.duration < 1) {
            errors.push(`${prefix}.duration must be a number >= 1 (frames).`);
        }

        if (scene.backgroundStyle != null && !allowedBackground.has(scene.backgroundStyle)) {
            errors.push(`${prefix}.backgroundStyle must be one of: midnight, ember, ocean, violet, warm-shadow.`);
        }

        if (scene.textStyle != null && !allowedTextStyle.has(scene.textStyle)) {
            errors.push(`${prefix}.textStyle must be one of: cinematic, glow, minimal, premium.`);
        }

        if (scene.layout != null && !allowedLayout.has(scene.layout)) {
            errors.push(`${prefix}.layout must be one of: cinematic-center, subtitle-bottom, split-emphasis.`);
        }

        if (scene.imageFile != null && (typeof scene.imageFile !== "string" || scene.imageFile.trim().length === 0)) {
            errors.push(`${prefix}.imageFile must be a non-empty string when provided.`);
        }

        if (typeof scene.imageFile === "string" && scene.imageFile.trim().length > 0) {
            const normalizedImageFile = scene.imageFile.trim().replace(/\\/g, "/").replace(/^\/+/, "");
            const imagePath = path.join(rootDir, "public", normalizedImageFile);
            if (!fs.existsSync(imagePath)) {
                warnings.push(
                    `${prefix}.imageFile not found at public/${normalizedImageFile}. Falling back to gradient background.`,
                );
            }
        }

        if (scene.imagePrompt != null && typeof scene.imagePrompt !== "string") {
            errors.push(`${prefix}.imagePrompt must be a string when provided.`);
        }

        if (errors.length === sceneErrorsBefore) {
            normalizedScenes.push({
                topLabel: typeof scene.topLabel === "string" ? scene.topLabel : undefined,
                headline: headlineSource,
                body: typeof scene.body === "string" ? scene.body : undefined,
                emphasis: typeof scene.emphasis === "string" ? scene.emphasis : undefined,
                imagePrompt: typeof scene.imagePrompt === "string" ? scene.imagePrompt : undefined,
                imageFile:
                    typeof scene.imageFile === "string" && scene.imageFile.trim().length > 0
                        ? (() => {
                            const normalizedImageFile = scene.imageFile.trim().replace(/\\/g, "/").replace(/^\/+/, "");
                            const imagePath = path.join(rootDir, "public", normalizedImageFile);
                            return fs.existsSync(imagePath) ? normalizedImageFile : undefined;
                        })()
                        : undefined,
                emotion: scene.emotion,
                layout: scene.layout ?? "cinematic-center",
                duration: Math.round(scene.duration),
                backgroundStyle: scene.backgroundStyle ?? "midnight",
                textStyle: scene.textStyle ?? "cinematic",
            });
        }
    });
}

if (errors.length > 0) {
    console.error("\n[Story Input Validation Failed]");
    errors.forEach((err, i) => console.error(`${i + 1}. ${err}`));
    console.error("\nPlease fix config/input.json and run the command again.\n");
    process.exit(1);
}

const normalized = {
    title: json.title,
    audio: normalizedAudio,
    scenes: normalizedScenes,
};

const output = `/* AUTO-GENERATED FILE. DO NOT EDIT MANUALLY.\n * Source: config/input.json\n * Regenerate by running: npm run prepare:story-input\n */\n\nimport type { StoryScene } from "../components/Scene";\n\nexport type StoryInput = {\n  title: string;\n  audio: {\n    enabled: boolean;\n    narrationFile: string;\n  };\n  scenes: StoryScene[];\n};\n\nexport const storyInput: StoryInput = ${JSON.stringify(normalized, null, 2)};\n`;

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, output, "utf-8");

if (warnings.length > 0) {
    console.warn("\n[Story Input Warnings]");
    warnings.forEach((warn, i) => console.warn(`${i + 1}. ${warn}`));
    console.warn("");
}

console.log("[Story Input] Loaded and generated src/data/storyInput.generated.ts");
