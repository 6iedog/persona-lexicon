import json
import unittest

from nodes import PersonaLexiconNode


class PersonaLexiconNodeTests(unittest.TestCase):
    def test_exposes_comfyui_metadata_and_two_string_outputs(self):
        self.assertEqual(PersonaLexiconNode.RETURN_TYPES, ("STRING", "STRING"))
        self.assertEqual(PersonaLexiconNode.RETURN_NAMES, ("positive", "negative"))
        self.assertEqual(PersonaLexiconNode.FUNCTION, "compose")
        self.assertTrue(PersonaLexiconNode.CATEGORY)
        inputs = PersonaLexiconNode.INPUT_TYPES()["required"]
        self.assertIn("option_ids", inputs)
        self.assertIn("language", inputs)
        self.assertEqual(inputs["language"][0], ["zh", "en"])

    def test_composes_valid_selection(self):
        node = PersonaLexiconNode()
        option_ids = json.dumps(["face-oval", "body-slim"])

        positive, negative = node.compose(option_ids, "en")

        self.assertTrue(positive)
        self.assertIsInstance(negative, str)

    def test_empty_selection_returns_empty_prompts(self):
        self.assertEqual(PersonaLexiconNode().compose("[]", "en"), ("", ""))

    def test_rejects_malformed_json_and_non_string_id_lists(self):
        node = PersonaLexiconNode()
        for option_ids in ("{", "{}", '["valid", 3]'):
            with self.subTest(option_ids=option_ids):
                with self.assertRaises(ValueError):
                    node.compose(option_ids, "en")

    def test_rejects_invalid_language(self):
        with self.assertRaises(ValueError):
            PersonaLexiconNode().compose("[]", "fr")


if __name__ == "__main__":
    unittest.main()
