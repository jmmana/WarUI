import { t as e } from "./warui-features.mjs";
// packages/components/dist/components/button/button-features-appearance.js
var t = {
	configProvider: {
		props: [],
		context: "war-config-provider,war-ui-config,[data-war-density]",
		load: () => import("./warui-dist.mjs").then((e) => e.tX)
	},
	state: {
		props: ["requestedState"],
		load: () => import("./warui-state.mjs")
	},
	stateChange: {
		props: [],
		events: ["war-before-state-change", "war-state-change"],
		load: () => import("./warui-state-change.mjs")
	},
	variant: {
		props: {
			variant: void 0,
			appearance: void 0
		},
		load: () => import("./warui-variant.mjs")
	},
	elevation: {
		props: { elevation: 1 },
		load: () => import("./warui-elevation.mjs")
	},
	underline: {
		props: { underline: "always" },
		load: () => import("./warui-underline.mjs")
	},
	intent: {
		props: {
			intent: void 0,
			tone: void 0
		},
		load: () => import("./warui-intent.mjs")
	},
	theme: {
		props: {
			theme: void 0,
			colorScheme: void 0,
			onThemeChange: void 0
		},
		events: ["war-theme-change"],
		context: "[data-war-theme],[data-theme],.dark",
		load: () => import("./warui-theme.mjs")
	},
	inverse: {
		props: { inverse: void 0 },
		context: "[data-war-inverse],[data-war-surface],war-card[inverse]",
		load: () => import("./warui-inverse.mjs")
	},
	color: {
		props: {
			customColor: void 0,
			labelColor: void 0,
			contrastMode: "auto",
			gradientFrom: void 0,
			gradientTo: void 0,
			gradientAngle: 135
		},
		load: () => import("./warui-color2.mjs")
	},
	dashed: {
		props: ["dashed"],
		load: () => import("./warui-dashed.mjs")
	},
	cta: {
		props: ["cta", "attention"],
		load: () => import("./warui-cta.mjs")
	},
	motion: {
		props: { motion: void 0 },
		load: () => import("./warui-motion2.mjs")
	},
	forcedColors: {
		props: ["forcedColors"],
		load: () => import("./warui-forced-colors.mjs")
	},
	unstyled: {
		props: ["unstyled", "keepFocusRing"],
		load: () => import("./warui-unstyled.mjs")
	},
	forcedState: {
		props: { forcedState: void 0 },
		load: () => import("./warui-forced-state.mjs")
	}
}, n = {
	size: {
		props: ["size"],
		load: () => import("./warui-size.mjs")
	},
	density: {
		props: ["density"],
		load: () => import("./warui-density.mjs")
	},
	shape: {
		props: ["shape"],
		load: () => import("./warui-shape.mjs")
	},
	fullWidth: {
		props: {
			fullWidth: void 0,
			block: !1
		},
		load: () => import("./warui-full-width.mjs")
	},
	contentAlign: {
		props: ["contentAlign"],
		load: () => import("./warui-content-align.mjs")
	},
	overflow: {
		props: [
			"overflow",
			"maxLines",
			"labelLines"
		],
		load: () => import("./warui-overflow.mjs")
	},
	responsive: {
		props: {
			responsive: "viewport",
			containerName: void 0
		},
		load: () => import("./warui-responsive.mjs")
	},
	iconSize: {
		props: ["iconSize"],
		load: () => import("./warui-icon-size.mjs")
	},
	iconGap: {
		props: ["iconGap"],
		load: () => import("./warui-icon-gap.mjs")
	},
	fluid: {
		props: ["fluid"],
		load: () => import("./warui-fluid.mjs")
	},
	selfAlign: {
		props: ["selfAlign"],
		load: () => import("./warui-self-align.mjs")
	},
	minWidth: {
		props: ["minWidth", "maxWidth"],
		load: () => import("./warui-min-width.mjs")
	},
	textAlign: {
		props: ["textAlign"],
		load: () => import("./warui-text-align.mjs")
	},
	iconAlign: {
		props: { iconAlign: "center" },
		load: () => import("./warui-icon-align.mjs")
	},
	mirrorIconsInRtl: {
		props: ["mirrorIconsInRtl"],
		load: () => import("./warui-mirror-icons-in-rtl.mjs")
	},
	hitArea: {
		props: ["hitArea", "hitAreaPointer"],
		load: () => import("./warui-hit-area.mjs")
	},
	stableWidth: {
		props: ["stableWidth"],
		load: () => import("./warui-stable-width.mjs")
	},
	truncateTooltip: {
		props: ["truncateTooltip"],
		load: () => import("./warui-truncate-tooltip.mjs")
	}
}, r = {
	loading: {
		props: {
			loading: !1,
			labelWhileLoading: void 0,
			loadingText: void 0,
			preserveWidth: !0,
			spinnerPlacement: void 0,
			spinnerDelay: 0,
			spinnerMinDuration: 0,
			isPending: !1
		},
		load: () => import("./warui-loading.mjs")
	},
	disabled: {
		props: {
			disabled: !1,
			softDisabled: !1,
			focusableWhenDisabled: !1,
			isDisabledByForm: !1
		},
		load: () => import("./warui-disabled.mjs")
	},
	disabledReason: {
		props: ["disabledReason"],
		load: () => import("./warui-disabled-reason.mjs")
	},
	readOnly: {
		props: ["readOnly"],
		load: () => import("./warui-read-only.mjs")
	},
	focusFallback: {
		props: ["focusFallback"],
		load: () => import("./warui-focus-fallback.mjs")
	},
	click: {
		props: {
			onActivate: void 0,
			doubleClickGuard: 0,
			throttleMs: 0
		},
		events: ["war-click", "war-activate"],
		load: () => import("./warui-click.mjs")
	},
	pressEvents: {
		props: [
			"onPressStart",
			"onPressUp",
			"onPressEnd",
			"onPressCancel",
			"onPressChange"
		],
		events: [
			"war-press-start",
			"war-press-up",
			"war-press-cancel",
			"war-press-end"
		],
		load: () => import("./warui-press-events.mjs")
	},
	longPressMs: {
		props: {
			longPressMs: 0,
			onLongPress: void 0
		},
		events: ["war-long-press"],
		load: () => import("./warui-long-press-ms.mjs")
	},
	holdToConfirmMs: {
		props: {
			holdToConfirmMs: 0,
			onHoldProgress: void 0,
			onHoldConfirm: void 0,
			onHoldCancel: void 0
		},
		events: ["war-hold-confirm"],
		load: () => import("./warui-hold-to-confirm-ms.mjs")
	},
	confirmMode: {
		props: ["confirmMode"],
		load: () => import("./warui-confirm-mode.mjs")
	},
	debounceMs: {
		props: { debounceMs: 0 },
		load: () => import("./warui-debounce-ms.mjs")
	},
	onBeforeActivate: {
		props: ["onBeforeActivate", "onActivateVetoed"],
		events: ["war-activate-vetoed"],
		load: () => import("./warui-on-before-activate.mjs")
	},
	haptic: {
		props: ["haptic"],
		load: () => import("./warui-haptic.mjs")
	},
	ripple: {
		props: ["ripple"],
		load: () => import("./warui-ripple.mjs")
	},
	rearmOnReenter: {
		props: ["rearmOnReenter"],
		load: () => import("./warui-rearm-on-reenter.mjs")
	},
	cooldownMs: {
		props: { cooldownMs: 0 },
		load: () => import("./warui-cooldown-ms.mjs")
	},
	feedback: {
		props: {
			successText: void 0,
			errorText: void 0,
			feedbackDuration: 2e3
		},
		load: () => import("./warui-feedback.mjs")
	},
	copyText: {
		props: ["copyText"],
		events: ["war-copy", "war-copyerror"],
		load: () => import("./warui-copy-text.mjs")
	},
	deferAction: {
		props: ["deferAction"],
		load: () => import("./warui-defer-action.mjs")
	},
	announceLoaded: {
		props: ["announceLoaded"],
		load: () => import("./warui-announce-loaded.mjs")
	},
	propagation: {
		props: { propagation: "bubble" },
		load: () => import("./warui-propagation.mjs")
	},
	type: {
		props: { type: "button" },
		context: "[form]",
		load: () => import("./warui-type.mjs")
	},
	submitGuard: {
		props: ["submitGuard"],
		load: () => import("./warui-submit-guard.mjs")
	},
	pendingOnSubmit: {
		props: ["pendingOnSubmit"],
		load: () => import("./warui-pending-on-submit.mjs")
	}
}, i = {
	pressed: {
		props: {
			pressed: void 0,
			toggleable: !1,
			selected: void 0,
			controlled: !1
		},
		load: () => import("./warui-pressed.mjs")
	},
	hasPopup: {
		props: {
			hasPopup: void 0,
			expanded: void 0
		},
		load: () => import("./warui-has-popup.mjs")
	},
	popupId: {
		props: ["popupId"],
		load: () => import("./warui-popup-id.mjs")
	},
	icon: {
		props: [
			"icon",
			"iconStart",
			"iconEnd",
			"startIcon"
		],
		load: () => import("./warui-icon.mjs")
	},
	intentIcon: {
		props: ["intentIcon"],
		load: () => import("./warui-intent-icon.mjs")
	},
	iconStates: {
		props: ["iconStates", "iconPressed"],
		load: () => import("./warui-icon-states.mjs")
	},
	iconLoader: {
		props: ["iconLoader"],
		load: () => import("./warui-icon-loader.mjs")
	},
	iconClass: {
		props: ["iconClass"],
		load: () => import("./warui-icon-class.mjs")
	},
	iconSprite: {
		props: ["iconSprite"],
		load: () => import("./warui-icon-sprite.mjs")
	},
	avatar: {
		props: ["avatarSrc", "avatarName"],
		load: () => import("./warui-avatar.mjs")
	},
	image: {
		props: ["imageSrc"],
		load: () => import("./warui-image.mjs")
	},
	description: {
		props: ["description", "descriptionPlacement"],
		load: () => import("./warui-description.mjs")
	},
	shortcut: {
		props: ["shortcut"],
		load: () => import("./warui-shortcut.mjs")
	},
	badge: {
		props: ["badge"],
		load: () => import("./warui-badge.mjs")
	},
	dot: {
		props: ["dot"],
		load: () => import("./warui-dot.mjs")
	},
	caret: {
		props: ["caret"],
		load: () => import("./warui-caret.mjs")
	},
	announceChanges: {
		props: ["announceChanges"],
		load: () => import("./warui-announce-changes.mjs")
	},
	iconOnly: {
		props: ["iconOnly"],
		load: () => import("./warui-icon-only.mjs")
	},
	newTabIndicator: {
		props: ["newTabIndicator"],
		load: () => import("./warui-new-tab-indicator.mjs")
	},
	label: {
		props: {
			label: "",
			labelWhileLoading: void 0
		},
		context: "[aria-label],[aria-labelledby]",
		load: () => import("./warui-label.mjs")
	},
	isolateLabel: {
		props: { isolateLabel: !0 },
		load: () => import("./warui-isolate-label.mjs")
	},
	sanitizeBidi: {
		props: { sanitizeBidi: "off" },
		load: () => import("./warui-sanitize-bidi.mjs")
	},
	renderContent: {
		props: ["renderContent"],
		load: () => import("./warui-render-content.mjs")
	},
	href: {
		props: ["href"],
		load: () => import("./warui-href.mjs")
	},
	navigate: {
		props: ["navigate"],
		load: () => import("./warui-navigate.mjs")
	},
	as: {
		props: ["as"],
		load: () => import("./warui-as.mjs")
	},
	asChild: {
		props: ["asChild"],
		load: () => import("./warui-as-child.mjs")
	},
	locale: {
		props: ["locale"],
		load: () => import("./warui-locale.mjs")
	},
	dir: {
		props: ["autoDirFromLocale", "hostDir"],
		context: "[dir]",
		load: () => import("./warui-dir.mjs")
	},
	testId: {
		props: ["testId"],
		load: () => import("./warui-test-id.mjs")
	},
	classes: {
		props: ["classes"],
		load: () => import("./warui-classes.mjs")
	},
	textOrientation: {
		props: ["textOrientation"],
		load: () => import("./warui-text-orientation.mjs")
	},
	perfMarks: {
		props: ["perfMarks"],
		load: () => import("./warui-perf-marks.mjs")
	},
	controlRef: {
		props: ["controlRef"],
		load: () => import("./warui-control-ref.mjs")
	},
	development: {
		props: [],
		development: !0,
		load: () => import("./warui-development.mjs")
	}
}, a = e({
	...t,
	...n,
	...r,
	...i
});
export { a as features };
