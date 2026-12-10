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
        self.assertEqual(inputs["language"][0], ["en", "zh"])

    def test_composes_valid_selection(self):
        node = PersonaLexiconNode()
        option_ids = json.dumps(["face-oval", "body-build-slim"])

        positive, negative = node.compose(option_ids, "zh")

        self.assertEqual(positive, "椭圆脸，比例均衡，轮廓柔和\n全身人物，纤细，整体围度较小，线条轻盈")
        self.assertEqual(
            negative,
            "方形脸、心形脸、圆脸、长形脸、菱形脸、长方脸、倒三角脸\n"
            "匀称偏瘦、标准匀称、运动型、曲线明显、柔软丰润、敦实、丰满体形",
        )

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
