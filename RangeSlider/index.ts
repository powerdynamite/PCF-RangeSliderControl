import * as React from "react";
import { webLightTheme } from "@fluentui/react-components";
import { IInputs, IOutputs } from "./generated/ManifestTypes";
import { RangeSlider as RangeSliderView, ShowValues } from "./RangeSlider";
import { DEFAULT_FORMAT, NumberFormat } from "./number";
import { normalizeConfig } from "./range";

export class RangeSlider implements ComponentFramework.ReactControl<IInputs, IOutputs> {
    private notifyOutputChanged: () => void;
    private lower: number | null = null;
    private upper: number | null = null;

    public init(context: ComponentFramework.Context<IInputs>, notifyOutputChanged: () => void): void {
        this.notifyOutputChanged = notifyOutputChanged;
    }

    public updateView(context: ComponentFramework.Context<IInputs>): React.ReactElement {
        const p = context.parameters;
        this.lower = p.LowerValue.raw ?? null;
        this.upper = p.UpperValue.raw ?? null;

        const nfi = context.userSettings?.numberFormattingInfo;
        const format: NumberFormat = nfi
            ? {
                  decimalSeparator: nfi.numberDecimalSeparator || ".",
                  groupSeparator: nfi.numberGroupSeparator ?? ",",
                  groupSizes: nfi.numberGroupSizes?.length ? nfi.numberGroupSizes : [3],
              }
            : DEFAULT_FORMAT;

        const readOnly =
            context.mode.isControlDisabled ||
            p.LowerValue.security?.editable === false ||
            p.UpperValue.security?.editable === false;

        return React.createElement(RangeSliderView, {
            lower: this.lower,
            upper: this.upper,
            config: normalizeConfig(p.MinValue.raw, p.MaxValue.raw, p.StepValue.raw),
            showValues: (p.ShowValues.raw as ShowValues) || "label",
            showScale: p.ShowScale.raw === "yes",
            prefix: p.Prefix.raw ?? "",
            suffix: p.Suffix.raw ?? "",
            disabled: readOnly,
            format,
            theme: context.fluentDesignLanguage?.tokenTheme ?? webLightTheme,
            getString: (key: string) => context.resources.getString(key),
            onChange: (lower: number, upper: number) => {
                this.lower = lower;
                this.upper = upper;
                this.notifyOutputChanged();
            },
        });
    }

    public getOutputs(): IOutputs {
        return { LowerValue: this.lower ?? undefined, UpperValue: this.upper ?? undefined };
    }

    public destroy(): void {
        // Nothing to clean up: the platform unmounts the React tree.
    }
}
