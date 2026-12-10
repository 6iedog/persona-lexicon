import json
from pathlib import Path

if __package__:
    from .prompt_composer import compose_prompts, load_libraries
else:
    from prompt_composer import compose_prompts, load_libraries


class PersonaLexiconNode:
    CATEGORY = "Persona Lexicon"
    RETURN_TYPES = ("STRING", "STRING")
    RETURN_NAMES = ("positive", "negative")
    FUNCTION = "compose"

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "option_ids": ("STRING", {"default": "[]", "multiline": True}),
                "language": (["en", "zh"],),
            }
        }

    def compose(self, option_ids, language):
        try:
            parsed_option_ids = json.loads(option_ids)
        except (TypeError, json.JSONDecodeError) as error:
            raise ValueError("option_ids must be a JSON array of strings") from error
        if not isinstance(parsed_option_ids, list) or not all(
            isinstance(option_id, str) for option_id in parsed_option_ids
        ):
            raise ValueError("option_ids must be a JSON array of strings")
        if language not in ("zh", "en"):
            raise ValueError("language must be 'zh' or 'en'")

        libraries = load_libraries(Path(__file__).resolve().parent)
        return compose_prompts(libraries, parsed_option_ids, language)
