# Range Slider

> **Credits:** This control is a revamp of the [Range Slider Control](https://github.com/OOlashyn/PCF-RangeSliderControl) by **[Oleksandr Olashyn](https://github.com/OOlashyn)** (DancingWithCrm). The original idea and first version are Oleksandr's. This version rebuilds it on Fluent UI v9 and makes it simpler to set up. See [ORIGIN.md](ORIGIN.md).

A two-handle slider that sets a **From** and a **To** number field, such as a budget, an age range or a discount band.

![Preview](docs/preview.png)

## Works with
- [x] Model-driven apps
- [x] Canvas apps (the original was model-driven only)
- [ ] Power Pages (not tested)

## What's new compared with the original

| | Original (v1.0.0) | Revamp (v2.0.0) |
|---|---|---|
| Look | noUiSlider with its own CSS | Fluent UI v9 slider style; follows the app's theme |
| Library | noUiSlider bundled in | None: native range inputs, React and Fluent from the platform (28 KB) |
| Keyboard and screen readers | Partial | Arrow keys, Page Up/Down, Home/End; each handle announced as "From" / "To" with its value |
| Show the values | Tooltips | Text label, number boxes you can type in, or hidden |
| Prefix / suffix | No | ✅ e.g. `$20 – $80`, `18 – 65 years` |
| Number format | Raw numbers | The user's own separators |
| Min / max / step | Min and max required | All optional (defaults 0, 100, 1) |
| Scale | Set ShowScale to 1, and StepValue required | Yes / No dropdown |
| Step snapping | Separate RequireStep setting | Always snaps to Step |
| Holder field | Needed an extra HolderValue field | Not needed |
| Read-only and field security | Not handled | Handles stay put when the form or the fields are read-only |
| Saving | On every change | Once you let go of the handle, so form events don't fire on every pixel |

## Install
1. Download `RangeSlider_managed.zip` from the latest release.
2. In [make.powerapps.com](https://make.powerapps.com): **Solutions → Import solution**, then pick the zip.

## Set up

### Model-driven app
1. Make two number columns for the range, for example **Budget from** and **Budget to**.
2. In the form designer, select the **From** field: **Components → + Component → Range Slider**.
3. Set **To field** to the second column.
4. Optionally set **Minimum**, **Maximum** and **Step**. You can type numbers, or bind them to other fields.
5. Save and publish. You can hide the To field on the form, because the slider sets it.

### Canvas app
1. **Insert → Get more components → Code → Range Slider**.
2. Set the properties in the right-hand pane, then read `RangeSlider1.LowerValue` and `RangeSlider1.UpperValue`.

## Properties

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| From field | Whole number, Decimal, Float, Currency | Yes | | Lower end of the range. Add the control to this field |
| To field | Whole number, Decimal, Float, Currency | Yes | | Upper end of the range |
| Minimum | Number (typed or bound) | No | 0 | Lowest value on the slider |
| Maximum | Number (typed or bound) | No | 100 | Highest value on the slider |
| Step | Number (typed or bound) | No | 1 | Handles move in steps of this size, e.g. 5 or 0.5 |
| Show values | Text label / Number boxes / Hidden | No | Text label | How the selected range is shown |
| Show scale | Yes / No | No | No | Tick marks plus the minimum and maximum under the slider |
| Prefix | Text | No | (none) | Shown before each value, e.g. `$` |
| Suffix | Text | No | (none) | Shown after each value, e.g. `kg`, `years` |

### Behaviour
- Empty fields show the handles at the ends of the range. Nothing is saved until the user moves a handle.
- The handles can't cross: dragging **From** past **To** stops at **To**.
- Values snap to the step, counted from the minimum (minimum 3, step 5 gives 3, 8, 13 …).
- With 20 or fewer steps there's a tick at every step; otherwise there are 10 even ticks.

## Upgrading from the original
This is a **separate control** (namespace `PcfRevamp`), so it can be installed next to the original. On each form, add **Range Slider** to the field that had the old control and set the same To field, Minimum, Maximum and Step. Then remove the old control. *HolderValue*, *RequireStep* and *ShowScale = 1* are no longer needed.

## Build
```bash
npm install
npm run build      # build the control
npm start          # test harness at http://localhost:8181
npm test           # unit tests
```
To package a solution:
```bash
pac solution init --publisher-name PcfRevamp --publisher-prefix pcfr --outputDirectory solution
cd solution
pac solution add-reference --path ..
dotnet build -c Release
```

## Changelog
- **2.0.0**: Fluent UI v9 revamp: no third-party library, number boxes, prefix and suffix, simpler settings, canvas support, accessibility, read-only handling.
- 1.0.0: original control by Oleksandr Olashyn.

## License
MIT. Original © 2019 Oleksandr Olashyn. Revamp © 2026 PCF Revamp contributors. See [LICENSE](LICENSE).
