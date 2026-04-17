import { AbsoluteFill } from "remotion";

type SafeAreaProps = {
    children: React.ReactNode;
    paddingHorizontal?: string;
    paddingTop?: string;
    paddingBottom?: string;
};

export const SafeArea: React.FC<SafeAreaProps> = ({
    children,
    paddingHorizontal = "7vw",
    paddingTop = "7vh",
    paddingBottom = "9vh",
}) => {
    return (
        <AbsoluteFill
            style={{
                paddingLeft: paddingHorizontal,
                paddingRight: paddingHorizontal,
                paddingTop,
                paddingBottom,
            }}
        >
            {children}
        </AbsoluteFill>
    );
};
