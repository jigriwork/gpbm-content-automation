import { useCurrentFrame, useVideoConfig } from "remotion";
import { subtitleCues } from "../data/subtitles.generated";

export const SubtitleOverlay: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const second = frame / fps;

    const cue = subtitleCues.find((c) => second >= c.start && second < c.end);
    if (!cue) {
        return null;
    }

    return (
        <div
            style={{
                position: "absolute",
                left: "50%",
                bottom: "5.8vh",
                transform: "translateX(-50%)",
                width: "min(88vw, 1200px)",
                textAlign: "center",
                color: "#ffffff",
                fontSize: "clamp(30px, 2.9vw, 50px)",
                lineHeight: 1.26,
                fontWeight: 760,
                textShadow: "0 6px 20px rgba(0,0,0,0.92)",
                padding: "14px 18px",
                borderRadius: 14,
                background: "linear-gradient(180deg, rgba(2,6,23,0.56), rgba(2,6,23,0.74))",
                border: "1px solid rgba(255,255,255,0.14)",
                pointerEvents: "none",
            }}
        >
            {cue.text}
        </div>
    );
};
