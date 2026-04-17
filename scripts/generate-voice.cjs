const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const rootDir = path.resolve(__dirname, "..");
const voicePath = path.join(rootDir, "config", "voice.txt");
const narrationMp3Path = path.join(rootDir, "public", "audio", "narration.mp3");
const narrationWavPath = path.join(rootDir, "public", "audio", "narration.wav");
const subtitlesSrtPath = path.join(rootDir, "public", "subtitles.srt");
const subtitlesTsPath = path.join(rootDir, "src", "data", "subtitles.generated.ts");
const inputJsonPath = path.join(rootDir, "config", "input.json");

const fail = (msg) => {
    console.error(`\n[generate:voice] ${msg}\n`);
    process.exit(1);
};

const ensureDir = (filePath) => fs.mkdirSync(path.dirname(filePath), { recursive: true });

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

const toSrtTime = (seconds) => {
    const ms = Math.floor(seconds * 1000);
    const hh = String(Math.floor(ms / 3600000)).padStart(2, "0");
    const mm = String(Math.floor((ms % 3600000) / 60000)).padStart(2, "0");
    const ss = String(Math.floor((ms % 60000) / 1000)).padStart(2, "0");
    const mss = String(ms % 1000).padStart(3, "0");
    return `${hh}:${mm}:${ss},${mss}`;
};

const splitToSubtitleLines = (text) => {
    const normalized = text.replace(/\s+/g, " ").trim();
    if (!normalized) return [];

    const sentenceParts = normalized.split(/(?<=[.!?])\s+/g);
    const chunks = [];
    for (const sentence of sentenceParts) {
        const words = sentence.trim().split(/\s+/).filter(Boolean);
        if (words.length <= 12) {
            chunks.push(sentence.trim());
            continue;
        }

        let current = [];
        for (const word of words) {
            current.push(word);
            if (current.length >= 10) {
                chunks.push(current.join(" "));
                current = [];
            }
        }
        if (current.length) chunks.push(current.join(" "));
    }

    return chunks;
};

const buildSubtitleCues = (scriptText) => {
    const lines = splitToSubtitleLines(scriptText);
    let cursor = 0;
    return lines.map((line) => {
        const words = line.split(/\s+/).length;
        const duration = clamp(words / 2.4, 2, 5);
        const cue = { start: Number(cursor.toFixed(2)), end: Number((cursor + duration).toFixed(2)), text: line };
        cursor += duration;
        return cue;
    });
};

const hasFfmpeg = () => {
    const check = spawnSync("cmd", ["/c", "where ffmpeg"], { encoding: "utf-8" });
    return check.status === 0;
};

const writeSubtitles = (scriptText) => {
    try {
        const cues = buildSubtitleCues(scriptText);
        if (!cues.length) throw new Error("No subtitle cues generated.");

        const srt = cues
            .map((cue, i) => `${i + 1}\n${toSrtTime(cue.start)} --> ${toSrtTime(cue.end)}\n${cue.text}\n`)
            .join("\n");

        const tsContent = `/* AUTO-GENERATED FILE. DO NOT EDIT MANUALLY.\n * Source: scripts/generate-voice.cjs\n */\n\nexport type SubtitleCue = {\n  start: number;\n  end: number;\n  text: string;\n};\n\nexport const subtitleCues: SubtitleCue[] = ${JSON.stringify(cues, null, 2)};\n`;

        ensureDir(subtitlesSrtPath);
        ensureDir(subtitlesTsPath);
        fs.writeFileSync(subtitlesSrtPath, srt, "utf-8");
        fs.writeFileSync(subtitlesTsPath, tsContent, "utf-8");
        console.log("[generate:voice] Subtitles generated: public/subtitles.srt");
    } catch (err) {
        const fallbackSrt = `1\n00:00:00,000 --> 00:00:03,000\n${scriptText.slice(0, 80) || "Subtitle unavailable."}\n`;
        const fallbackTs = `/* AUTO-GENERATED FILE. DO NOT EDIT MANUALLY.\n * Source: scripts/generate-voice.cjs (fallback)\n */\n\nexport type SubtitleCue = {\n  start: number;\n  end: number;\n  text: string;\n};\n\nexport const subtitleCues: SubtitleCue[] = [{"start":0,"end":3,"text":"${(scriptText.slice(0, 80) || "Subtitle unavailable.").replace(/"/g, '\\"')}"}];\n`;

        ensureDir(subtitlesSrtPath);
        ensureDir(subtitlesTsPath);
        fs.writeFileSync(subtitlesSrtPath, fallbackSrt, "utf-8");
        fs.writeFileSync(subtitlesTsPath, fallbackTs, "utf-8");
        console.warn(`[generate:voice] Subtitle generation failed, fallback applied. Reason: ${err.message}`);
    }
};

const generateWithElevenLabs = async (text) => {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    const voiceId = process.env.ELEVENLABS_VOICE_ID || "EXAVITQu4vr4xnSDxMaL";

    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
        method: "POST",
        headers: {
            "xi-api-key": apiKey,
            "Content-Type": "application/json",
            Accept: "audio/mpeg",
        },
        body: JSON.stringify({
            text,
            model_id: "eleven_multilingual_v2",
            voice_settings: {
                stability: 0.45,
                similarity_boost: 0.8,
            },
        }),
    });

    if (!res.ok) {
        throw new Error(`ElevenLabs API failed (${res.status}): ${await res.text()}`);
    }

    const arrayBuffer = await res.arrayBuffer();
    ensureDir(narrationMp3Path);
    fs.writeFileSync(narrationMp3Path, Buffer.from(arrayBuffer));
    console.log("[generate:voice] Narration generated via ElevenLabs.");
    return "audio/narration.mp3";
};

const generateWithPlaceholderTts = (text) => {
    ensureDir(narrationWavPath);

    const psScript = [
        "Add-Type -AssemblyName System.Speech",
        `$txt = Get-Content -Raw -Path '${voicePath.replace(/\\/g, "\\\\")}'`,
        "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer",
        "$s.Rate = 0",
        `$s.SetOutputToWaveFile('${narrationWavPath.replace(/\\/g, "\\\\")}')`,
        "$s.Speak($txt)",
        "$s.Dispose()",
    ].join("; ");

    const ps = spawnSync("powershell", ["-NoProfile", "-Command", psScript], {
        encoding: "utf-8",
    });

    if (ps.status !== 0) {
        throw new Error(`Windows TTS failed: ${ps.stderr || ps.stdout}`);
    }

    if (!fs.existsSync(narrationWavPath)) {
        throw new Error("Narration WAV file was not created.");
    }

    if (hasFfmpeg()) {
        const ff = spawnSync(
            "ffmpeg",
            ["-y", "-i", narrationWavPath, "-codec:a", "libmp3lame", "-q:a", "3", narrationMp3Path],
            {
                encoding: "utf-8",
            },
        );

        if (ff.status === 0 && fs.existsSync(narrationMp3Path)) {
            try {
                fs.unlinkSync(narrationWavPath);
            } catch {
                // ignore cleanup failure
            }
            console.log("[generate:voice] Narration converted to MP3 via FFmpeg.");
            return "audio/narration.mp3";
        }

        console.warn("[generate:voice] FFmpeg conversion failed, using WAV fallback.");
    }

    console.log("[generate:voice] Narration generated via placeholder Windows TTS (WAV fallback).");
    return "audio/narration.wav";
};

const syncInputAudioConfig = (narrationFile) => {
    if (!fs.existsSync(inputJsonPath)) return;
    try {
        const parsed = JSON.parse(fs.readFileSync(inputJsonPath, "utf-8"));
        parsed.audio = parsed.audio || {};
        parsed.audio.enabled = true;
        parsed.audio.narrationFile = narrationFile;
        fs.writeFileSync(inputJsonPath, JSON.stringify(parsed, null, 2), "utf-8");
        console.log(`[generate:voice] Updated config/input.json -> audio.enabled=true, narrationFile=${narrationFile}`);
    } catch (err) {
        console.warn(`[generate:voice] Could not auto-update config/input.json: ${err.message}`);
    }
};

const main = async () => {
    if (!fs.existsSync(voicePath)) {
        fail("Missing config/voice.txt");
    }

    const text = fs.readFileSync(voicePath, "utf-8").trim();
    if (!text) {
        fail("config/voice.txt is empty.");
    }

    let narrationFile = "audio/narration.mp3";
    try {
        if (process.env.ELEVENLABS_API_KEY) {
            narrationFile = await generateWithElevenLabs(text);
        } else {
            narrationFile = generateWithPlaceholderTts(text);
        }
    } catch (err) {
        fail(`Audio generation failed. ${err.message}`);
    }

    writeSubtitles(text);
    syncInputAudioConfig(narrationFile);
    console.log(`[generate:voice] Done. Files generated:\n - public/${narrationFile}\n - public/subtitles.srt`);
};

main();
