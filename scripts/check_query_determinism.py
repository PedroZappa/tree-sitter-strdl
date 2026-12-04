#!/usr/bin/env python3
"""Fail when a highlight query emits ambiguous captures for one source range.

The check is deliberately narrow: it does not judge whether a capture name is
semantically correct. It verifies the Phase 5 determinism rule: a source range
must resolve to a single highlight. An overlap is accepted only when the query
assigns the competing patterns distinct priorities and the highest priority is
unique. Overlaps without an explicit priority override remain failures.
"""

from __future__ import annotations

import os
import re
import subprocess
import sys
from pathlib import Path

from terminal_report import print_terminal_status

ANSI_RE = re.compile(r"\x1b\[[0-9;]*m")
CAPTURE_RE = re.compile(
    r"capture: \d+ - (?P<name>[^,]+), "
    r"start: \((?P<start_row>\d+), (?P<start_column>\d+)\), "
    r"end: \((?P<end_row>\d+), (?P<end_column>\d+)\), "
    r"text: `(?P<text>.*)`$"
)
PATTERN_RE = re.compile(r"^\s*pattern: (?P<index>\d+)\s*$")
PRIORITY_RE = re.compile(
    r"#set!\s+(?:(?P<capture>@[A-Za-z0-9_.\-]+)\s+)?[\"']?priority[\"']?\s+(?P<value>-?\d+)"
)
DEFAULT_PRIORITY = 100
PATTERN_PRIORITY = "*"
Location = tuple[str, int, int, int, int]
CaptureEntry = tuple[str, int]


def grammar_args() -> list[str]:
    lib_path = os.environ.get("TREE_SITTER_LIB_PATH")
    if lib_path:
        return ["--lib-path", lib_path, "--lang-name", "strudel"]
    return ["--grammar-path", "."]


def split_query_patterns(source: str) -> list[str]:
    """Return top-level query patterns in source order, ignoring comments."""
    patterns: list[str] = []
    stack: list[str] = []
    start: int | None = None
    index = 0

    while index < len(source):
        char = source[index]

        if char == ";":
            newline = source.find("\n", index)
            index = len(source) if newline == -1 else newline + 1
            continue

        if char == '"':
            index += 1
            while index < len(source):
                if source[index] == "\\":
                    index += 2
                    continue
                if source[index] == '"':
                    break
                index += 1
            index += 1
            continue

        if char in "([":
            if not stack:
                start = index
            stack.append(char)
        elif char in ")]" and stack:
            stack.pop()
            if not stack and start is not None:
                patterns.append(source[start : index + 1])
                start = None

        index += 1

    return patterns


def query_priorities(patterns: list[str]) -> list[dict[str, int]]:
    """Map each top-level pattern to its priority settings.

    A key of ``PATTERN_PRIORITY`` is a pattern-level priority that applies to
    every capture in the pattern. Other keys name a single capture.
    """
    priorities: list[dict[str, int]] = []
    for pattern in patterns:
        settings: dict[str, int] = {}
        for match in PRIORITY_RE.finditer(pattern):
            capture = match["capture"]
            key = capture[1:] if capture else PATTERN_PRIORITY
            settings[key] = int(match["value"])
        priorities.append(settings)
    return priorities


def capture_priority(name: str, pattern_index: int, priorities: list[dict[str, int]]) -> int:
    if not 0 <= pattern_index < len(priorities):
        return DEFAULT_PRIORITY
    settings = priorities[pattern_index]
    if name in settings:
        return settings[name]
    return settings.get(PATTERN_PRIORITY, DEFAULT_PRIORITY)


def main(argv: list[str]) -> int:
    if len(argv) < 3:
        print(
            "usage: check_query_determinism.py <tree-sitter> <query.scm> <fixture>...",
            file=sys.stderr,
        )
        return 2

    tree_sitter, query, *fixtures = argv
    fixture_names = {Path(fixture).name for fixture in fixtures}

    try:
        priorities = query_priorities(split_query_patterns(Path(query).read_text(encoding="utf-8")))
    except (OSError, UnicodeError) as error:
        print(f"query determinism check failed: {error}", file=sys.stderr)
        print_terminal_status("query determinism", None, ["query could not be read"])
        return 1

    result = subprocess.run(
        [tree_sitter, "query", *grammar_args(), query, *fixtures],
        capture_output=True,
        text=True,
        check=False,
    )
    if result.returncode != 0:
        sys.stderr.write(result.stderr)
        sys.stdout.write(result.stdout)
        print_terminal_status("query determinism", None, ["CLI error; raw output above"])
        return result.returncode

    current_file: str | None = None
    current_pattern = -1
    captures: dict[Location, list[CaptureEntry]] = {}

    for raw_line in result.stdout.splitlines():
        line = ANSI_RE.sub("", raw_line)
        stripped = line.strip()
        if stripped in fixture_names or Path(stripped).name in fixture_names:
            current_file = Path(stripped).name
            current_pattern = -1
            continue

        pattern_match = PATTERN_RE.match(line)
        if pattern_match is not None:
            current_pattern = int(pattern_match["index"])
            continue

        match = CAPTURE_RE.search(line)
        if match is None or current_file is None:
            continue

        location = (
            current_file,
            int(match["start_row"]),
            int(match["start_column"]),
            int(match["end_row"]),
            int(match["end_column"]),
        )
        captures.setdefault(location, []).append((match["name"], current_pattern))

    if not captures:
        print("query determinism check failed: no captures were produced", file=sys.stderr)
        print_terminal_status("query determinism", False, ["no captures"])
        return 1

    duplicates = {location: entries for location, entries in captures.items() if len(entries) > 1}
    unresolved: dict[Location, list[tuple[int, str, int]]] = {}
    resolved = 0

    for location, entries in duplicates.items():
        scored = [
            (capture_priority(name, pattern_index, priorities), name, pattern_index)
            for name, pattern_index in entries
        ]
        highest = max(priority for priority, _, _ in scored)
        if sum(1 for priority, _, _ in scored if priority == highest) == 1:
            resolved += 1
        else:
            unresolved[location] = scored

    if unresolved:
        print(
            "query determinism check failed: ambiguous duplicate captures found",
            file=sys.stderr,
        )
        for (filename, start_row, start_column, end_row, end_column), scored in sorted(
            unresolved.items()
        ):
            details = ", ".join(
                f"{name} (pattern {pattern_index}, priority {priority})"
                for priority, name, pattern_index in scored
            )
            print(
                f"  {filename}:{start_row}:{start_column}-{end_row}:{end_column} -> {details}",
                file=sys.stderr,
            )
        print_terminal_status(
            "query determinism",
            False,
            [f"{len(unresolved)} ambiguous range(s)"],
        )
        return 1

    capture_count = sum(len(entries) for entries in captures.values())
    print(
        f"deterministic captures: {capture_count} captures across {len(captures)} ranges "
        f"({resolved} priority-resolved overlap(s))"
    )
    print_terminal_status(
        "query determinism",
        True,
        [f"{capture_count} captures", f"{len(captures)} ranges", f"{resolved} overrides"],
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
