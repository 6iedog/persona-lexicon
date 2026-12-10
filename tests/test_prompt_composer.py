import json
import tempfile
import unittest
from pathlib import Path

from prompt_composer import compose_prompts, load_libraries, normalize_selection


def option(identifier, dimension, positive=None, negative=None, requires=None):
    value = {
        "id": identifier,
        "dimension": dimension,
        "positive": {"en": positive or identifier, "zh": f"中{identifier}"},
        "negative": {"en": negative, "zh": f"负{negative}" if negative else None},
    }
    if requires:
        value["requires"] = requires
    return value


def library(module_id, options, prefix=None):
    return {"id": module_id, "options": options, "prefix": prefix or {}}


class PromptComposerTests(unittest.TestCase):
    def test_loads_nested_options_recursively_in_fixed_module_order(self):
        libraries = load_libraries(Path(__file__).resolve().parents[1])
        self.assertEqual([item["id"] for item in libraries], ["avatar", "body", "pose", "clothing", "scene", "style"])
        nested_ids = {item["id"] for item in libraries[0]["options"]}
        self.assertIn("face-oval", nested_ids)

    def test_normalizes_one_option_per_dimension_and_removes_unavailable_options(self):
        items = [option("parent-a", "parent"), option("parent-b", "parent"), option("child-a", "child", requires="parent-a")]
        self.assertEqual(normalize_selection([library("x", items)], ["parent-a", "parent-b", "child-a"]), ["parent-b"])
        self.assertEqual(normalize_selection([library("x", items)], ["parent-a", "child-a"]), ["parent-a", "child-a"])
        self.assertEqual(normalize_selection([library("x", items)], ["child-a", "parent-a"]), ["parent-a", "child-a"])

    def test_ignores_unknown_ids(self):
        self.assertEqual(normalize_selection([library("x", [option("known", "d")])], ["missing", "known"]), ["known"])

    def test_composes_language_prefix_and_separators_in_module_order(self):
        libs = [
            library("avatar", [option("a", "a", "first", "bad")]),
            library("body", [option("b", "b", "second", "bad")], {"en": "body prefix", "zh": "身体"}),
        ]
        self.assertEqual(compose_prompts(libs, ["b", "a"], "en"), ("first\nbody prefix, second", "bad"))
        self.assertEqual(compose_prompts(libs, ["a", "b"], "zh"), ("中a\n身体，中b", "负bad"))

    def test_empty_selection_returns_empty_prompts(self):
        self.assertEqual(compose_prompts([library("avatar", [option("a", "a")])], [], "en"), ("", ""))


if __name__ == "__main__":
    unittest.main()
