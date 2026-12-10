#!/usr/bin/env python3
"""Discord Bot REST API helper for Muse.

The bot token never enters this process. The stored credential value is
``Bot <token>`` and the helper sends its hsurr: surrogate as the complete
Authorization header value. Muse replaces the surrogate with the stored
value only on an approved request to discord.com.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request, read_json_response

API_BASE = "https://discord.com/api/v10"
ALLOWED_HOSTS = ["discord.com"]
CREDENTIAL_NAME = "custom.discord-bot"
SNOWFLAKE_RE = re.compile(r"^[0-9]{5,30}$")


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        raise RuntimeError("redirect refused, verify the endpoint")


def snowflake(value: str) -> str:
    if not SNOWFLAKE_RE.fullmatch(value):
        raise argparse.ArgumentTypeError(f"invalid Discord ID: {value!r}")
    return value


def request(method: str, path: str, body: dict | None = None):
    url = API_BASE + path
    host = (urllib.parse.urlparse(url).hostname or "").lower()
    if host not in ALLOWED_HOSTS:
        raise RuntimeError(f"refusing request to unregistered host: {host}")

    data = None
    headers = {
        "User-Agent": "DiscordBot (https://github.com/MeiTokuta/muse-dev, 1.0)",
        "Accept": "application/json",
    }
    if body is not None:
        data = json.dumps(body, ensure_ascii=False).encode("utf-8")
        headers["Content-Type"] = "application/json"

    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    add_surrogate_to_request(req, CREDENTIAL_NAME, allowed_hosts=ALLOWED_HOSTS)
    opener = urllib.request.build_opener(NoRedirect())
    try:
        with opener.open(req, timeout=30) as response:
            if response.status == 204:
                return {"ok": True, "status": 204}
            return read_json_response(response)
    except urllib.error.HTTPError as exc:
        raw = exc.read().decode("utf-8", errors="replace")
        try:
            detail = json.loads(raw) if raw else {}
        except json.JSONDecodeError:
            detail = {"message": raw[:500]}
        print(
            json.dumps(
                {"ok": False, "status": exc.code, "error": detail},
                ensure_ascii=False,
            ),
            file=sys.stderr,
        )
        raise SystemExit(1) from exc


def print_json(value) -> None:
    print(json.dumps(value, ensure_ascii=False, indent=2))


def main() -> int:
    parser = argparse.ArgumentParser(description="Discord Bot REST API helper")
    sub = parser.add_subparsers(dest="command", required=True)

    sub.add_parser("me", help="Get the bot user")
    sub.add_parser("guilds", help="List guilds the bot belongs to")

    p = sub.add_parser("channels", help="List channels in a guild")
    p.add_argument("--guild-id", required=True, type=snowflake)

    p = sub.add_parser("messages", help="Read messages from a channel")
    p.add_argument("--channel-id", required=True, type=snowflake)
    p.add_argument("--limit", type=int, default=10)
    p.add_argument("--after", type=snowflake)
    p.add_argument("--before", type=snowflake)

    p = sub.add_parser("post", help="Post a message read from stdin")
    p.add_argument("--channel-id", required=True, type=snowflake)
    p.add_argument("--reply-to", type=snowflake)

    p = sub.add_parser("react", help="Add a reaction to a message")
    p.add_argument("--channel-id", required=True, type=snowflake)
    p.add_argument("--message-id", required=True, type=snowflake)
    p.add_argument("--emoji", default="🌹")

    args = parser.parse_args()

    if args.command == "me":
        print_json(request("GET", "/users/@me"))
    elif args.command == "guilds":
        print_json(request("GET", "/users/@me/guilds"))
    elif args.command == "channels":
        print_json(request("GET", f"/guilds/{args.guild_id}/channels"))
    elif args.command == "messages":
        if not 1 <= args.limit <= 100:
            parser.error("--limit must be between 1 and 100")
        query = {"limit": str(args.limit)}
        if args.after:
            query["after"] = args.after
        if args.before:
            query["before"] = args.before
        path = f"/channels/{args.channel_id}/messages?" + urllib.parse.urlencode(query)
        print_json(request("GET", path))
    elif args.command == "post":
        content = sys.stdin.read().strip()
        if not content:
            parser.error("message content from stdin is empty")
        if len(content) > 2000:
            parser.error("message content exceeds Discord's 2000 character limit")
        body = {"content": content, "allowed_mentions": {"parse": []}}
        if args.reply_to:
            body["message_reference"] = {"message_id": args.reply_to}
        print_json(request("POST", f"/channels/{args.channel_id}/messages", body))
    elif args.command == "react":
        emoji = urllib.parse.quote(args.emoji, safe="")
        path = (
            f"/channels/{args.channel_id}/messages/{args.message_id}"
            f"/reactions/{emoji}/@me"
        )
        print_json(request("PUT", path))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
