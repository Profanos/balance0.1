import os
import urllib.request
import urllib.error
import json
import sys
from datetime import datetime, timezone
from pathlib import Path


def load_discord_env() -> None:
    """
    Load ~/.env.discord into os.environ.
    Lives outside the project so it never gets committed.
    Covers all projects from one place.
    """
    env_path = Path.home() / ".env.discord"
    if not env_path.exists():
        return

    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            if "=" not in line:
                continue
            key, _, value = line.partition("=")
            key = key.strip()
            value = value.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = value


def resolve_webhook(project: str) -> str:
    """
    Resolve the webhook URL for a given project name.
    First checks environment for DISCORD_WEBHOOK_<PROJECT>.
    Falls back to the hardcoded Balance! webhook if project is BALANCE.
    Fails loudly if nothing is found — no silent fallback to a wrong channel.
    """
    key = f"DISCORD_WEBHOOK_{project.upper().replace(' ', '_').replace('-', '_')}"
    url = os.environ.get(key)

    # Hardcoded fallback for BALANCE — avoids requiring ~/.env.discord setup to get started
    if not url and project.upper() == "BALANCE":
        url = "https://discord.com/api/webhooks/1494956328584744970/5jNN4jkxyphWcU1jZlXTSInyPpDtiHz_NL6hz1zzMQvy5jBWC_RWywEJfWXGctbEilV7"

    if not url:
        print(f"[discord_notify] No webhook found for project '{project}'.")
        print(f"[discord_notify] Expected env var: {key}")
        print(f"[discord_notify] Add it to ~/.env.discord and try again.")
        sys.exit(1)

    return url


def send(webhook_url: str, payload: dict) -> bool:
    """Send a JSON payload to the Discord webhook."""
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        webhook_url,
        data=data,
        headers={
            "Content-Type": "application/json",
            "User-Agent": "discord_notify/1.0"
        },
        method="POST"
    )
    try:
        with urllib.request.urlopen(req) as response:
            if response.status not in (200, 204):
                body = response.read().decode("utf-8", errors="replace")
                print(f"[discord_notify] Unexpected status: {response.status}, body: {body}")
                return False
            return True
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        print(f"[discord_notify] HTTP error: {e.code} {e.reason}, body: {body}")
        return False
    except urllib.error.URLError as e:
        print(f"[discord_notify] Connection error: {e.reason}")
        return False


def build_message(
    project: str,
    done: str,
    next_task: str,
    note: str,
    confidence: str  # "high" | "med" | "low" — drives embed color
) -> dict:
    """Build a standup-style Discord embed."""
    timestamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")

    color_map = {"high": 0x2ECC71, "med": 0xF1C40F, "low": 0xE74C3C}
    color = color_map.get(confidence.lower(), 0x95A5A6)

    embed = {
        "title": f"📋 {project} — Session Wrap",
        "color": color,
        "fields": [
            {"name": "✅  Done", "value": done, "inline": False},
            {"name": "⏭  Next", "value": next_task, "inline": False},
            {"name": "💬  Note", "value": note or "—", "inline": False},
        ],
        "footer": {"text": timestamp}
    }

    return {"embeds": [embed]}


if __name__ == "__main__":
    # Called by Claude Code /wrap:
    # python .claude/discord_notify.py "BALANCE" "<done>" "<next_task>" "<note>" "<confidence>"
    if len(sys.argv) != 6:
        print("Usage: discord_notify.py <project> <done> <next_task> <note> <confidence>")
        sys.exit(1)

    _, project, done, next_task, note, confidence = sys.argv

    load_discord_env()
    webhook_url = resolve_webhook(project)
    payload = build_message(project, done, next_task, note, confidence)
    success = send(webhook_url, payload)

    if success:
        print(f"[discord_notify] Sent wrap for {project}.")
        sys.exit(0)
    else:
        print(f"[discord_notify] Failed to send wrap for {project}.")
        sys.exit(1)
