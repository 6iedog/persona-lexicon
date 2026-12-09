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
        for option_id in option_ids:
            option = valid.get(option_id)
            if option is None or option_id in selected or not _available(option, selected):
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
    return selected


def compose_prompts(libraries: list[dict], option_ids: list[str], language: str) -> tuple[str, str]:
    language = language if language in ("zh", "en") else "en"
    normalized = set(normalize_selection(libraries, option_ids))
    separator = "，" if language == "zh" else ", "
    positive_parts = []
    negative_parts = []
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
        positive_parts.extend(module_positive)
        for option in selected:
            text = (option.get("negative") or {}).get(language)
            if text and text not in negative_parts:
                negative_parts.append(text)
    return separator.join(positive_parts), separator.join(negative_parts)
