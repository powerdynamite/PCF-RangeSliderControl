import * as React from "react";
import { FluentProvider, makeStyles, mergeClasses, shorthands, SpinButton, Text, Theme, tokens } from "@fluentui/react-components";
import { formatNumber, NumberFormat, parseNumber } from "./number";
import { decimalsFor, initialRange, moveHandle, percentOf, RangeConfig, snap, tickPositions } from "./range";

export type ShowValues = "label" | "inputs" | "none";

export interface RangeSliderProps {
    lower: number | null;
    upper: number | null;
    config: RangeConfig;
    showValues: ShowValues;
    showScale: boolean;
    prefix: string;
    suffix: string;
    disabled: boolean;
    format: NumberFormat;
    theme: Theme;
    getString: (key: string) => string;
    onChange: (lower: number, upper: number) => void;
}

const THUMB = "20px";

// Thumb look of the Fluent v9 Slider: brand dot with a ring in the background colour.
const thumb = {
    appearance: "none",
    pointerEvents: "auto",
    cursor: "pointer",
    width: THUMB,
    height: THUMB,
    ...shorthands.borderRadius(tokens.borderRadiusCircular),
    ...shorthands.border("1px", "solid", tokens.colorNeutralStroke1),
    backgroundColor: tokens.colorCompoundBrandBackground,
    boxShadow: `0 0 0 4px ${tokens.colorNeutralBackground1} inset`,
} as const;

const disabledThumb = {
    cursor: "default",
    backgroundColor: tokens.colorNeutralForegroundDisabled,
    ...shorthands.borderColor(tokens.colorNeutralStrokeDisabled),
} as const;

const useStyles = makeStyles({
    root: { width: "100%", backgroundColor: "transparent", ...shorthands.padding(tokens.spacingVerticalXS, 0) },
    header: { display: "flex", alignItems: "center", ...shorthands.gap(tokens.spacingHorizontalS), marginBottom: tokens.spacingVerticalXS },
    spin: { width: "9em" },
    dash: { color: tokens.colorNeutralForeground3 },
    slider: { position: "relative", height: "32px", marginLeft: "10px", marginRight: "10px" },
    rail: {
        position: "absolute",
        left: 0,
        right: 0,
        top: "14px",
        height: "4px",
        ...shorthands.borderRadius(tokens.borderRadiusXLarge),
        backgroundColor: tokens.colorNeutralStrokeAccessible,
    },
    fill: { position: "absolute", top: 0, bottom: 0, ...shorthands.borderRadius(tokens.borderRadiusXLarge), backgroundColor: tokens.colorCompoundBrandBackground },
    fillDisabled: { backgroundColor: tokens.colorNeutralForegroundDisabled },
    input: {
        position: "absolute",
        left: "-10px",
        width: "calc(100% + 20px)",
        top: "6px", // rail centre (16px) minus half the thumb
        height: THUMB,
        // Reset anything the host page sets on inputs (the harness and some forms add padding).
        margin: 0,
        ...shorthands.padding(0),
        ...shorthands.borderStyle("none"),
        boxSizing: "border-box",
        appearance: "none",
        backgroundColor: "transparent",
        pointerEvents: "none",
        "::-webkit-slider-thumb": thumb,
        "::-moz-range-thumb": thumb,
        "::-webkit-slider-runnable-track": { height: THUMB, backgroundColor: "transparent" },
        "::-moz-range-track": { height: THUMB, backgroundColor: "transparent" },
        ":focus-visible": { outlineStyle: "none" },
        ":focus-visible::-webkit-slider-thumb": { ...shorthands.outline("2px", "solid", tokens.colorStrokeFocus2) },
        ":focus-visible::-moz-range-thumb": { ...shorthands.outline("2px", "solid", tokens.colorStrokeFocus2) },
        ":disabled::-webkit-slider-thumb": disabledThumb,
        ":disabled::-moz-range-thumb": disabledThumb,
    },
    scale: { position: "relative", height: "6px", marginLeft: "10px", marginRight: "10px" },
    tick: { position: "absolute", top: 0, width: "1px", height: "6px", backgroundColor: tokens.colorNeutralStroke1 },
    scaleLabels: { display: "flex", justifyContent: "space-between", color: tokens.colorNeutralForeground3 },
});

export const RangeSlider: React.FC<RangeSliderProps> = (p) => {
    const styles = useStyles();
    const cfg = p.config;
    const decimals = decimalsFor(cfg);
    const fromProps = initialRange(p.lower, p.upper, cfg);
    const [range, setRange] = React.useState<[number, number]>(fromProps);
    const dragging = React.useRef(false);

    // Follow outside changes (another script or a form refresh) unless the user is dragging.
    const key = `${fromProps[0]}|${fromProps[1]}|${cfg.min}|${cfg.max}|${cfg.step}`;
    React.useEffect(() => {
        if (!dragging.current) setRange(fromProps);
    }, [key]);

    const fmt = (v: number) => `${p.prefix}${formatNumber(v, decimals, p.format, true)}${p.suffix ? " " + p.suffix : ""}`;

    const commit = (r: [number, number]) => {
        dragging.current = false;
        if (p.lower === null || p.upper === null || r[0] !== snap(p.lower, cfg) || r[1] !== snap(p.upper, cfg)) {
            p.onChange(r[0], r[1]);
        }
    };

    const update = (which: 0 | 1, value: number, save: boolean) => {
        const r = moveHandle(range, which, value, cfg);
        setRange(r);
        if (save) commit(r);
    };

    const l = percentOf(range[0], cfg);
    const u = percentOf(range[1], cfg);
    // When both handles sit at the top end, the lower one must be on top or it can't be dragged back.
    const lowerOnTop = range[0] > cfg.min + (cfg.max - cfg.min) / 2;

    const handle = (which: 0 | 1) => (
        <input
            type="range"
            className={styles.input}
            style={{ zIndex: which === 0 ? (lowerOnTop ? 3 : 2) : lowerOnTop ? 2 : 3 }}
            min={cfg.min}
            max={cfg.max}
            step={cfg.step}
            value={range[which]}
            disabled={p.disabled}
            aria-label={p.getString(which === 0 ? "Aria_From" : "Aria_To")}
            aria-valuetext={fmt(range[which])}
            onPointerDown={() => (dragging.current = true)}
            onChange={(e) => update(which, Number(e.currentTarget.value), false)}
            onPointerUp={() => commit(range)}
            onKeyUp={() => commit(range)}
            onBlur={() => dragging.current && commit(range)}
        />
    );

    const spin = (which: 0 | 1) => (
        <SpinButton
            className={styles.spin}
            appearance="filled-darker"
            value={range[which]}
            min={cfg.min}
            max={cfg.max}
            step={cfg.step}
            precision={decimals}
            disabled={p.disabled}
            aria-label={p.getString(which === 0 ? "Aria_From" : "Aria_To")}
            displayValue={fmt(range[which])}
            onChange={(_, d) => {
                // Arrow buttons give a value; typed text arrives as displayValue (may still contain the prefix/suffix).
                let v = d.value;
                if (v === undefined && d.displayValue !== undefined) {
                    const typed = d.displayValue.split(p.prefix || "\u0000").join("").split(p.suffix || "\u0000").join("");
                    const r = parseNumber(typed, p.format);
                    v = r.ok ? r.value : null;
                }
                if (typeof v === "number" && Number.isFinite(v)) update(which, v, true);
            }}
        />
    );

    return (
        <FluentProvider theme={p.theme} className={styles.root}>
            {p.showValues === "label" && (
                <div className={styles.header}>
                    <Text weight="semibold">
                        {fmt(range[0])} – {fmt(range[1])}
                    </Text>
                </div>
            )}
            {p.showValues === "inputs" && (
                <div className={styles.header}>
                    {spin(0)}
                    <span className={styles.dash}>–</span>
                    {spin(1)}
                </div>
            )}
            <div className={styles.slider}>
                <div className={styles.rail}>
                    <div className={mergeClasses(styles.fill, p.disabled && styles.fillDisabled)} style={{ left: `${l}%`, width: `${u - l}%` }} />
                </div>
                {handle(0)}
                {handle(1)}
            </div>
            {p.showScale && (
                <>
                    <div className={styles.scale} aria-hidden>
                        {tickPositions(cfg).map((pos) => (
                            <div key={pos} className={styles.tick} style={{ left: `${pos}%` }} />
                        ))}
                    </div>
                    <div className={styles.scaleLabels}>
                        <Text size={200}>{fmt(cfg.min)}</Text>
                        <Text size={200}>{fmt(cfg.max)}</Text>
                    </div>
                </>
            )}
        </FluentProvider>
    );
};
