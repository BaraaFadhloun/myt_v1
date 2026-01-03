import argparse
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path


OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"


def load_env(env_path: Path) -> dict:
    """Minimal .env reader that returns key/value pairs."""
    env = {}
    if not env_path.exists():
        return env
    for line in env_path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#") or "=" not in stripped:
            continue
        key, value = stripped.split("=", 1)
        env[key.strip()] = value.strip()
    return env


def fetch_prompt(prompt_path: Path) -> str:
    try:
        return prompt_path.read_text(encoding="utf-8")
    except FileNotFoundError:
        sys.exit(f"Missing prompt file: {prompt_path}")


def build_messages(system_prompt: str, topic: str) -> list[dict]:
    return [
        {"role": "system", "content": system_prompt},
        {
            "role": "user",
            "content": f"Lesson topic variable: {topic}. Generate the full audio script following S1 → S7 exactly.",
        },
    ]


def call_openrouter(api_key: str, model: str, messages: list[dict], temperature: float) -> str:
    payload = {
        "model": model,
        "messages": messages,
        "temperature": temperature,
    }
    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        OPENROUTER_URL,
        data=body,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
            "HTTP-Referer": "http://localhost",
            "X-Title": "MyTeacherAcademy Script Generator",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=90) as resp:
            data = json.load(resp)
    except urllib.error.HTTPError as exc:
        sys.exit(f"OpenRouter HTTP error: {exc.code} {exc.reason}")
    except urllib.error.URLError as exc:
        sys.exit(f"OpenRouter network error: {exc.reason}")
    except Exception as exc:  # pragma: no cover - unexpected failures
        sys.exit(f"OpenRouter request failed: {exc}")

    try:
        content = data["choices"][0]["message"]["content"].strip()
    except Exception:
        sys.exit("Failed to parse response content from OpenRouter.")
    return content


def write_output(output_path: Path, content: str) -> None:
    output_path.write_text(content, encoding="utf-8")
    print(f"Wrote audio script to {output_path}")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate audio script using OpenRouter and prompt.yaml.")
    parser.add_argument("--topic", default="Convergence and Monotony", help="Lesson topic to inject into the prompt.")
    parser.add_argument("--model", default="openai/gpt-5.1", help="OpenRouter model identifier.")
    parser.add_argument("--prompt", default="prompt.yaml", help="Path to the system prompt file.")
    parser.add_argument("--output", default="audio_script.txt", help="Path for the generated audio script.")
    parser.add_argument("--env", default=".env", help="Path to the .env file containing OPENROUTER_API_KEY.")
    parser.add_argument("--temperature", type=float, default=0.6, help="Sampling temperature for the model.")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    base_dir = Path(__file__).resolve().parent
    prompt_path = (base_dir / args.prompt).resolve()
    output_path = (base_dir / args.output).resolve()
    env_vars = load_env((base_dir / args.env).resolve())
    api_key = env_vars.get("OPENROUTER_API_KEY") or os.getenv("OPENROUTER_API_KEY")
    if not api_key:
        sys.exit("OPENROUTER_API_KEY is missing in .env or environment.")

    system_prompt = fetch_prompt(prompt_path)
    messages = build_messages(system_prompt, args.topic)
    content = call_openrouter(api_key, args.model, messages, args.temperature)
    write_output(output_path, content)


if __name__ == "__main__":
    main()
