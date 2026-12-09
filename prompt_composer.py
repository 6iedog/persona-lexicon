import json
from pathlib import Path


MODULE_FILES = ("avatar", "body", "pose", "clothing", "scene", "style")


def _walk_dimensions(nodes):
    for node in nodes:
        if "options" in node:
            yield node
        yield from _walk_dimensions(node.get("dimensions", []))


def load_libraries(root: Path) -> list[dict]:
    libraries = []
    for module_id in MODULE_FILES:
        with (root / "src" / "data" / f"{module_id}.json").open(encoding="utf-8") as source:
            module = json.load(source)
        options = []
        for dimension in _walk_dimensions(
            [dimension for group in module.get("groups", []) for dimension in group.get("dimensions", [])]
        ):
            for option in dimension.get("options", []):
                options.append({**option, "dimension": dimension["id"]})
        libraries.append({"id": module["id"], "prefix": module.get("prefix", {}), "options": options})
    return libraries


def _available(option, choices):
    return not option.get("requires") or option["requires"] in choices


def normalize_selection(libraries: list[dict], option_ids: list[str]) -> list[str]:
    selected = []
    for library in libraries:
        options = library.get("options", [])
        valid = {option["id"]: option for option in options}
        pending = list(dict.fromkeys(option_id for option_id in option_ids if option_id in valid))
        while pending:
            deferred = []
            changed = False
            for option_id in pending:
                option = valid[option_id]
                if option_id in selected:
                    continue
                if not _available(option, selected):
                    deferred.append(option_id)
                    continue
                selected = [
                    chosen_id for chosen_id in selected
                    if valid.get(chosen_id, {}).get("dimension") != option.get("dimension")
                ]
                selected.append(option_id)
                selected = [
                    chosen_id for chosen_id in selected
                    if chosen_id not in valid or _available(valid[chosen_id], selected)
                ]
                changed = True
            if not changed:
                break
            pending = deferred
    return selected


def compose_prompts(libraries: list[dict], option_ids: list[str], language: str) -> tuple[str, str]:
    language = language if language in ("zh", "en") else "en"
    normalized = set(normalize_selection(libraries, option_ids))
    separator = "，" if language == "zh" else ", "
    module_positive_parts = []
    module_negative_parts = []
    seen_negative = set()
    for library in libraries:
        options = library.get("options", [])
        selected = [option for option in options if option.get("id") in normalized and _available(option, normalized)]
        module_positive = [
            (option.get("positive") or {}).get(language) or (option.get("label") if language == "zh" else None)
            for option in selected
        ]
        module_positive = [text for text in module_positive if text]
        prefix = (library.get("prefix") or {}).get(language)
        if library.get("id") != "avatar" and module_positive and prefix:
            module_positive.insert(0, prefix)
        if module_positive:
            module_positive_parts.append(separator.join(module_positive))
        module_negative = []
        for option in selected:
            text = (option.get("negative") or {}).get(language)
            if text and text not in seen_negative:
                module_negative.append(text)
                seen_negative.add(text)
        if module_negative:
            module_negative_parts.append(separator.join(module_negative))
    return "\n".join(module_positive_parts), "\n".join(module_negative_parts)
