import { app as e } from "../../scripts/app.js";
// src/composer.js
function t(e, t) {
	return e.options.filter((e) => !e.requires || t.includes(e.requires));
}
function n(e, n, i) {
	let a = t(e, n).find((e) => e.id === i);
	if (!a) return n;
	let o = new Set(e.options.filter((e) => e.dimension === a.dimension).map((e) => e.id)), s = n.filter((e) => !o.has(e));
	return n.includes(i) || s.push(i), r(e, s);
}
function r(e, n) {
	let r = new Set(t(e, n).map((e) => e.id));
	return n.filter((e) => r.has(e));
}
// src/data/model.js
function i(e, t = []) {
	for (let n of e) n.options && t.push(n), n.dimensions && i(n.dimensions, t);
	return t;
}
function a(e) {
	return i(e.flatMap((e) => e.dimensions)).flatMap((e) => e.options.map(({ dimension: t, ...n }) => ({
		...n,
		dimension: e.id
	})));
}
// src/locales.js
var o = {
	avatar: {
		label: "Head",
		description: "Choose facial features, hair and other head details. Example images will be generated for each option."
	},
	body: {
		label: "Body",
		description: "Choose height, build and body contours. Example images will be generated for each option."
	},
	pose: {
		label: "Pose",
		description: "Start with a base pose, then add details for the head, limbs and movement. Directions follow the subject’s own perspective."
	},
	clothing: {
		label: "Clothing",
		description: "Choose garment styles, colors, fabrics and patterns, then add footwear and accessories."
	},
	style: {
		label: "Art Style",
		description: "Choose a medium to see its techniques. Changing the medium removes the previous technique."
	},
	scene: {
		label: "Scene",
		description: "Start with a location, then add time, weather, lighting and framing as needed."
	}
}, s = {
	"face-group": "Face Contours",
	"brows-group": "Eyebrows",
	"eyes-group": "Eyes",
	"nose-group": "Nose",
	"mouth-group": "Mouth",
	"hair-group": "Hair",
	"skin-group": "Skin Tone",
	"expression-group": "Expression & Gaze",
	"ears-group": "Ears",
	"facial-hair-group": "Facial Hair",
	"makeup-group": "Makeup",
	"face-detail-group": "Facial Details",
	"build-group": "Overall Build",
	"height-group": "Height & Proportions",
	"shoulder-group": "Shoulders & Neck",
	"torso-group": "Torso",
	"hip-group": "Hips & Glutes",
	"limbs-group": "Limbs",
	"pose-base-group": "Full-Body Pose",
	"pose-torso-group": "Torso & Head",
	"pose-arms-group": "Arms & Gestures",
	"pose-legs-group": "Legs, Feet & Balance",
	"pose-action-group": "Action & Contact",
	"clothing-top-group": "Tops",
	"clothing-bottom-group": "Bottoms",
	"clothing-one-piece-group": "One-Pieces",
	"clothing-outer-group": "Outerwear",
	"clothing-footwear-group": "Footwear & Socks",
	"clothing-accessory-group": "Accessories",
	"clothing-underwear-group": "Underwear & Lingerie",
	"clothing-cosplay-group": "COS",
	"clothing-nsfw-group": "NSFW",
	"clothing-adult-group": "Adult Lingerie & Apparel",
	"clothing-eccentric-group": "Fashion",
	"style-medium-group": "Medium & Movement",
	"style-form-group": "Form & Linework",
	"style-color-group": "Color",
	"style-tone-group": "Light & Dark",
	"style-texture-group": "Texture & Detail",
	"scene-location-group": "Location & Era",
	"scene-time-group": "Time & Season",
	"scene-weather-group": "Weather & Visibility",
	"scene-light-group": "Lighting",
	"scene-depth-group": "Space & Environment",
	"scene-framing-group": "Framing & Composition"
}, c = {
	face: "Face Shape",
	faceProportion: "Facial Proportions",
	forehead: "Forehead",
	brows: "Brow Shape",
	eyes: "Eye Shape",
	eyelid: "Eyelids",
	eyelashes: "Eyelashes",
	eyeSpacing: "Eye Spacing",
	eyeColor: "Iris Color",
	pupil: "Pupils",
	underEye: "Under-Eye Details",
	cheekbone: "Cheeks & Cheekbones",
	jawline: "Jawline",
	chin: "Chin",
	nose: "Nose Shape",
	noseTip: "Nose Tip",
	nostril: "Nostrils & Nose Wings",
	mouth: "Mouth Shape",
	lipDetail: "Lip Details",
	teeth: "Teeth",
	skinTone: "Skin Tone",
	ears: "Ears",
	hairline: "Hairline",
	hair: "Hairstyle",
	hairLength: "Hair Length",
	hairPart: "Hair Part",
	hairStyle: "Hair Structure",
	hairTexture: "Hair Texture",
	hairColor: "Hair Color",
	expression: "Expression",
	gaze: "Gaze",
	facialHair: "Facial Hair",
	makeup: "Makeup",
	detail: "Facial Details",
	build: "Build",
	height: "Height",
	shoulderWidth: "Shoulder Width",
	shoulderLine: "Shoulder Line",
	torsoLength: "Torso Length",
	torsoShape: "Torso Shape",
	waist: "Waistline",
	abdomen: "Abdomen",
	hips: "Hips",
	glutes: "Glutes",
	legLength: "Relative Leg Length",
	legLine: "Leg Contour",
	arms: "Arms",
	muscle: "Muscle Definition",
	neck: "Neck",
	clavicle: "Collarbone",
	chest: "Chest",
	frame: "Body Frame",
	distribution: "Body Volume Distribution",
	poseBase: "Base Pose",
	poseFacing: "Body Orientation",
	poseLean: "Torso Lean",
	poseSpine: "Spine Curve",
	poseTwist: "Shoulder & Hip Twist",
	poseHeadTurn: "Head Turn",
	poseHeadPitch: "Head Pitch",
	poseHeadTilt: "Head Tilt",
	poseArms: "Arm Position",
	poseHands: "Hand Gesture",
	poseLegs: "Leg Position",
	poseKnees: "Knee Bend",
	poseFeet: "Foot Contact",
	poseAnkles: "Toe Angle",
	poseWeight: "Weight Distribution",
	poseAction: "Main Action",
	poseContact: "Contact with Objects",
	clothingTop: "Top Style",
	clothingNeck: "Neckline",
	clothingSleeve: "Sleeve Length",
	clothingTopFit: "Top Fit",
	clothingTopHem: "Top Length",
	clothingTopColor: "Top Color",
	clothingTopFabric: "Top Fabric",
	clothingTopPattern: "Top Pattern",
	clothingBottom: "Bottom Style",
	clothingWaist: "Bottom Rise",
	clothingBottomHem: "Bottom Length",
	clothingBottomColor: "Bottom Color",
	clothingBottomFabric: "Bottom Fabric",
	clothingBottomPattern: "Bottom Pattern",
	clothingOnePiece: "One-Piece Style",
	clothingOnePieceFit: "One-Piece Fit",
	clothingOnePieceHem: "One-Piece Length",
	clothingOnePieceColor: "One-Piece Color",
	clothingOnePieceFabric: "One-Piece Fabric",
	clothingOnePiecePattern: "One-Piece Pattern",
	clothingOuter: "Outerwear Style",
	clothingClosure: "Outerwear Closure",
	clothingOuterColor: "Outerwear Color",
	clothingOuterFabric: "Outerwear Fabric",
	clothingOuterPattern: "Outerwear Pattern",
	clothingShoes: "Shoe Style",
	clothingShoeColor: "Shoe Color",
	clothingSocks: "Sock Length",
	clothingHat: "Hat",
	clothingEyewear: "Eyewear",
	clothingNeckwear: "Neckwear",
	clothingEarrings: "Earrings",
	clothingNecklace: "Necklace",
	clothingWristwear: "Wrist Accessories",
	clothingBag: "Bag Style",
	clothingBelt: "Belt Width",
	clothingBeltMaterial: "Belt Material",
	clothingUnderwear: "Underwear Style",
	clothingUnderwearSet: "Underwear Set",
	clothingUnderwearMaterial: "Underwear Material",
	clothingCosplayType: "Costume Type",
	clothingCosplayTheme: "Character Theme",
	clothingCosplayDetail: "Costume Details",
	clothingNsfwStyle: "Apparel Style",
	clothingNsfwMaterial: "Material",
	clothingNsfwAccessory: "Apparel Accessories",
	clothingEccentricSilhouette: "Eccentric Silhouette",
	clothingEccentricStructure: "Exaggerated Structure",
	clothingEccentricMix: "Unconventional Mix",
	clothingNsfwSilhouette: "Apparel Silhouette",
	clothingNsfwFastening: "Fastening Details",
	clothingNsfwFinish: "Surface Finish",
	clothingNsfwLayering: "Layering",
	clothingAdultCut: "Sensual Cut",
	clothingAdultSet: "Apparel Set",
	clothingAdultNeckline: "Apparel Neckline",
	clothingAdultTrim: "Apparel Trim",
	clothingAdultSilhouette: "Apparel Silhouette",
	styleMedium: "Medium",
	styleTechnique: "Techniques for This Medium",
	styleTradition: "Art Movement",
	styleStylization: "Level of Realism",
	styleShape: "Shape Language",
	styleLine: "Outline",
	styleEdge: "Edge Treatment",
	stylePalette: "Palette",
	styleTemperature: "Color Temperature",
	styleSaturation: "Saturation",
	styleContrast: "Value Contrast",
	styleValueKey: "Value Key",
	styleTexture: "Surface Texture",
	styleDetail: "Detail Density",
	sceneLocation: "Location",
	sceneEra: "Era",
	sceneTime: "Time of Day",
	sceneSeason: "Season",
	sceneWeather: "Weather",
	sceneVisibility: "Distance Visibility",
	sceneLightSource: "Key Light Source",
	sceneLightDirection: "Key Light Direction",
	sceneLightQuality: "Light Quality",
	sceneDepth: "Spatial Depth",
	sceneForeground: "Foreground",
	sceneBackground: "Background",
	sceneDensity: "Background Density",
	sceneShot: "Shot Size",
	sceneAngle: "Camera Angle",
	sceneComposition: "Composition"
}, l = {
	zh: {
		pageTitle: "Persona Atlas · 人物提示词组合器",
		interfaceLanguage: "界面语言",
		modules: "人物模块",
		libraryTitle: (e) => `${e}参考库`,
		previewTitle: (e) => `${e}提示词预览`,
		promptPreviewTitle: "提示词预览",
		allModules: "所有模块",
		emptyAllPrompts: "所有模块暂时都没有提示词。",
		draft: "词库待确认",
		examplePending: "示例图待生成",
		positive: "正向提示词",
		negative: "负面提示词",
		emptyPositive: "选择特征后，提示词会显示在这里。",
		emptyNegative: "当前没有可用的负面提示词。",
		copy: "复制",
		copyPrompt: (e) => `复制${e}`,
		copied: "已复制",
		copyError: "无法复制，请选中文本后手动复制。",
		selected: "已选特征",
		selectedCount: (e) => `已选 ${e} 项特征`,
		clear: "清空",
		remove: (e) => `移除${e}`,
		emptySelection: "还没有选择特征。"
	},
	en: {
		pageTitle: "Persona Atlas · Character Prompt Builder",
		interfaceLanguage: "Interface language",
		modules: "Character modules",
		libraryTitle: (e) => `${e} Library`,
		previewTitle: (e) => `${e} Prompt Preview`,
		promptPreviewTitle: "Prompt Preview",
		allModules: "All modules",
		emptyAllPrompts: "There are no prompts in any module yet.",
		draft: "Options under review",
		examplePending: "Example image pending",
		positive: "Positive prompt",
		negative: "Negative prompt",
		emptyPositive: "Select a feature to build your prompt.",
		emptyNegative: "No negative prompt is available for this selection.",
		copy: "Copy",
		copyPrompt: (e) => `Copy ${e.toLowerCase()}`,
		copied: "Copied",
		copyError: "Copy failed. Select the text and copy it manually.",
		selected: "Selected Features",
		selectedCount: (e) => `${e} selected ${e === 1 ? "feature" : "features"}`,
		clear: "Clear",
		remove: (e) => `Remove ${e}`,
		emptySelection: "No features selected yet."
	}
};
function u(e, t) {
	return t === "en" ? o[e.id] : e;
}
function d(e, t) {
	return t === "en" ? s[e.id] : e.title;
}
function f(e, t, n) {
	return n === "en" ? c[e] : t;
}
function p(e, t) {
	if (t === "zh") return e;
	let n = e.positive.en || e.label;
	return {
		label: n.charAt(0).toUpperCase() + n.slice(1),
		description: null
	};
}
// web/selector.js
var m = [
	"avatar",
	"body",
	"pose",
	"clothing",
	"scene",
	"style"
], h = "PersonaLexiconNode", g = {
	en: {
		title: "Choose Persona Features",
		groups: "Feature groups",
		language: "Prompt language",
		loading: "Loading the lexicon…",
		loadError: "Could not load the lexicon. Close the selector and try again.",
		cancel: "Cancel",
		apply: "Apply"
	},
	zh: {
		title: "选择人物特征",
		groups: "特征分组",
		language: "提示词语言",
		loading: "正在加载词库…",
		loadError: "无法加载词库。请关闭选择器后重试。",
		cancel: "取消",
		apply: "应用"
	}
};
function _(e) {
	let t = e.extensionManager.setting.get("Comfy.Locale"), n = typeof t == "string" ? t.toLowerCase().split(/[-_]/)[0] : "";
	return n === "zh" || n === "en" ? n : "other";
}
function v(e) {
	try {
		let t = JSON.parse(e);
		return Array.isArray(t) ? t.filter((e) => typeof e == "string") : [];
	} catch {
		return [];
	}
}
function y(e, t = j) {
	return {
		name: "persona-lexicon.Selector",
		beforeRegisterNodeDef(n, r) {
			if (r.name !== h) return;
			let { onNodeCreated: i } = n.prototype;
			n.prototype.onNodeCreated = function(...n) {
				let r = i?.apply(this, n), a = this.widgets?.find((e) => e.name === "option_ids"), o = this.widgets?.find((e) => e.name === "language");
				if (!a || !o) return r;
				let s = _(e) === "zh" ? "zh" : "en";
				a.hidden = !0, o.hidden = !0, o.value = s;
				let c = !1, l = this.addWidget("button", g[s].title, null, async () => {
					if (!c) {
						c = !0;
						try {
							let n = this.id, r = await t({
								optionIds: v(a.value),
								language: o.value === "zh" || o.value === "en" ? o.value : s,
								locale: _(e) === "zh" ? "zh" : "en"
							}), i = this.graph;
							if (!r || i?.getNodeById(n) !== this) return;
							let c = JSON.stringify(r.optionIds);
							if (a.value === c && o.value === r.language) return;
							i.canvasAction((e) => e.emitBeforeChange()), i.beforeChange(this);
							try {
								a.value = c, o.value = r.language;
							} finally {
								i.afterChange(this), i.canvasAction((e) => e.emitAfterChange());
							}
							this.setDirtyCanvas?.(!0, !0);
						} finally {
							c = !1;
						}
					}
				});
				return l.serialize = !1, r;
			};
		}
	};
}
function b(e, t) {
	let r = new Map(e.options.map((e) => [e.id, e])), i = [...new Set(t)].map((e) => r.get(e)).filter(Boolean), a = [];
	for (; i.length;) {
		let t = [];
		for (let r of i) r.requires && !a.includes(r.requires) ? t.push(r) : a = n(e, a, r.id);
		if (t.length === i.length) break;
		i = t;
	}
	return a;
}
function x(e, { optionIds: r, language: i }) {
	let o = new Map(e.map((e) => {
		let t = { options: a(e.groups) };
		return [e.id, {
			module: t,
			choices: b(t, r)
		}];
	}));
	return {
		language: i,
		get optionIds() {
			return Array.from(o.values()).flatMap((e) => e.choices);
		},
		available(e) {
			let { module: n, choices: r } = o.get(e);
			return t(n, r);
		},
		toggle(e, t) {
			let r = o.get(e);
			r.choices = n(r.module, r.choices, t);
		}
	};
}
function S(e) {
	return new URL(e, import.meta.url);
}
var C;
function w() {
	return C ??= Promise.all(m.map(async (e) => {
		let t = await fetch(S(`data/${e}.json`));
		if (!t.ok) throw Error(`Could not load ${e}: ${t.status}`);
		return t.json();
	})).catch((e) => {
		throw C = void 0, e;
	}), C;
}
function T(e, t, n) {
	let r = document.createElement(e);
	return t && (r.className = t), n && (r.textContent = n), r;
}
function E(e, t) {
	let n = T("button", null, e);
	return n.type = "button", n.addEventListener("click", t), n;
}
function D(e) {
	let t = T("nav", "persona-selector-navigation");
	return t.setAttribute("aria-label", e), t;
}
function O(e, t) {
	for (let [n, r] of e) r.setAttribute("aria-pressed", n === t);
}
function k(e, t, n, r) {
	let i = f(e.id, e.label, t) ?? e.label, a = !n && e.collapsible !== !1, o = T(a ? "details" : "section", "persona-selector-dimension");
	a && o.append(T("summary", null, i));
	let s = T("fieldset", "persona-selector-options");
	s.append(T("legend", a ? "persona-selector-sr-only" : null, i));
	let c = (e.options ?? []).map((e) => {
		let { label: n, description: i } = p(e, t), a = E(n, () => r(e.id));
		return i && a.append(T("small", null, i)), s.append(a), [e.id, a];
	});
	c.length ? o.append(s) : a || o.append(T("h4", null, i));
	let l = (e.dimensions ?? []).map((e) => k(e, t, !1, r));
	for (let e of l) o.append(e.section);
	return {
		section: o,
		update(e, t) {
			let n = !1;
			for (let [r, i] of c) i.hidden = !e.has(r), i.setAttribute("aria-pressed", t.has(r)), i.hidden || (n = !0);
			s.hidden = !n;
			for (let r of l) r.update(e, t), r.section.hidden || (n = !0);
			o.hidden = !n;
		}
	};
}
function A(e, t, n, r, i) {
	let a = D(l[n].modules), o = D(g[n].groups), s = T("div", "persona-selector-panel"), c = /* @__PURE__ */ new Map(), f, p, m = /* @__PURE__ */ new Map();
	function h(e) {
		m.set(p.id, e.id), O(f, e.id);
		let r = e.dimensions.map((e, r) => k(e, n, r === 0, (e) => {
			t.toggle(p.id, e), a();
		}));
		function a() {
			let e = new Set(t.available(p.id).map((e) => e.id)), a = new Set(t.optionIds);
			for (let t of r) t.update(e, a);
			i.textContent = l[n].selectedCount(a.size);
		}
		s.replaceChildren(...r.map((e) => e.section)), s.scrollTop = 0, a();
	}
	function _(e) {
		p = e, O(c, e.id), f = new Map(e.groups.map((e) => [e.id, E(d(e, n) ?? e.title, () => h(e))])), o.replaceChildren(...f.values()), h(e.groups.find((t) => t.id === m.get(e.id)) ?? e.groups[0]);
	}
	for (let t of e) {
		let e = E(u(t, n)?.label ?? t.label, () => _(t));
		c.set(t.id, e), a.append(e);
	}
	r.replaceChildren(a, o, s), _(e[0]);
}
function j(e) {
	let { locale: t } = e, n = g[t];
	if (!document.getElementById("persona-selector-styles")) {
		let e = T("link");
		e.id = "persona-selector-styles", e.rel = "stylesheet", e.href = S("selector.css"), document.head.append(e);
	}
	let r = T("dialog", "persona-selector");
	r.lang = t;
	let i = T("h2", null, n.title);
	i.id = "persona-selector-title", r.setAttribute("aria-labelledby", i.id);
	let a = T("div", "persona-selector-content"), o = T("p", "persona-selector-status", n.loading);
	o.setAttribute("role", "status"), a.append(o);
	let s = T("footer"), c = T("span", "persona-selector-count");
	c.setAttribute("aria-live", "polite");
	let l = T("label", "persona-selector-language", n.language), u = T("select");
	for (let [e, t] of [["zh", "中文"], ["en", "English"]]) {
		let n = T("option", null, t);
		n.value = e, n.lang = e, u.append(n);
	}
	u.value = e.language, u.disabled = !0, l.append(u);
	let d = E(n.cancel, () => r.close());
	d.autofocus = !0;
	let f = null, p, m = E(n.apply, () => {
		p.language = u.value, f = p, r.close();
	});
	return m.disabled = !0, s.append(c, l, d, m), r.append(i, a, s), new Promise((i) => {
		r.addEventListener("close", () => {
			r.remove(), i(f);
		}, { once: !0 }), document.body.append(r), r.showModal(), w().then((n) => {
			r.open && (p = x(n, e), A(n, p, t, a, c), u.disabled = !1, m.disabled = !1);
		}).catch(() => {
			r.open && a.replaceChildren(o), o.textContent = n.loadError;
		});
	});
}
// web/comfyui_extension.js
e.registerExtension(y(e));
