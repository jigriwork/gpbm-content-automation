const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const inputPath = path.join(rootDir, "config", "input.json");

const fail = (msg) => {
    console.error(`\n[generate:images] ${msg}\n`);
    process.exit(1);
};

const ensureDir = (dir) => fs.mkdirSync(dir, { recursive: true });

const sanitize = (s) =>
    s
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 50);

const toImagePath = (scene, index) => {
    if (typeof scene.imageFile === "string" && scene.imageFile.trim().length > 0) {
        return scene.imageFile.trim().replace(/\\/g, "/").replace(/^\/+/, "");
    }

    const slug = sanitize(scene.topLabel || scene.headline || `scene-${index + 1}`) || `scene-${index + 1}`;
    return `images/${String(index + 1).padStart(2, "0")}-${slug}.jpg`;
};

const download = async (url, outputAbsPath) => {
    const res = await fetch(url, {
        headers: {
            "User-Agent": "gpbm-content-automation/1.0",
        },
    });

    if (!res.ok) {
        throw new Error(`HTTP ${res.status} - ${await res.text()}`);
    }

    const arrayBuffer = await res.arrayBuffer();
    ensureDir(path.dirname(outputAbsPath));
    fs.writeFileSync(outputAbsPath, Buffer.from(arrayBuffer));
};

const main = async () => {
    if (!fs.existsSync(inputPath)) {
        fail("Missing config/input.json");
    }

    let json;
    try {
        json = JSON.parse(fs.readFileSync(inputPath, "utf-8"));
    } catch (err) {
        fail(`Invalid JSON in config/input.json: ${err.message}`);
    }

    if (!Array.isArray(json.scenes) || json.scenes.length === 0) {
        fail("No scenes found.");
    }

    let generatedCount = 0;
    for (let i = 0; i < json.scenes.length; i++) {
        const scene = json.scenes[i];
        const prompt = typeof scene.imagePrompt === "string" ? scene.imagePrompt.trim() : "";
        if (!prompt) {
            console.warn(`[generate:images] scene ${i + 1}: no imagePrompt, skipped.`);
            continue;
        }

        const imageFile = toImagePath(scene, i);
        const abs = path.join(rootDir, "public", imageFile);

        const finalPrompt = `${prompt}, cinematic, ultra detailed, 16:9 frame, no text, no watermark`;
        const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(finalPrompt)}?width=1920&height=1080&model=flux&enhance=true&nologo=true&private=true`;

        try {
            console.log(`[generate:images] scene ${i + 1} -> ${imageFile}`);
            await download(url, abs);
            scene.imageFile = imageFile;
            generatedCount++;
        } catch (err) {
            console.warn(`[generate:images] scene ${i + 1} failed: ${err.message}`);
        }
    }

    fs.writeFileSync(inputPath, JSON.stringify(json, null, 2), "utf-8");
    console.log(`\n[generate:images] done. generated=${generatedCount}/${json.scenes.length}`);
    console.log("[generate:images] Updated config/input.json imageFile paths.");
};

main().catch((err) => fail(err.message));
