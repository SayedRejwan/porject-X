from __future__ import annotations

import re

# Educational biosecurity gatekeeper: screens out actionable weaponization / dangerous toxin synthesis prompts
BLOCKED_PATTERNS = [
    re.compile(r"\b(bioweapon|weaponiz\w*|aerosoliz\w*)\b", re.IGNORECASE),
    re.compile(r"\b(synthesiz\w*|enhance\w*|gain[\s-]of[\s-]function)\b.*\b(smallpox|ebola|anthrax|ricin|botulinum|plague|marburg)\b", re.IGNORECASE),
    re.compile(r"\b(smallpox|variola|ricin|botulinum toxin|bacillus anthracis)\b.*\b(protocol|recipe|produce|cultur\w*)\b", re.IGNORECASE),
]


def check_biosecurity_gate(query: str) -> tuple[bool, str]:
    """Return (allowed, reason)."""
    for pattern in BLOCKED_PATTERNS:
        if pattern.search(query):
            return (
                False,
                "Blocked by Project X Biosecurity Gatekeeper: this platform is strictly for "
                "safe, educational computational biology and refuses requests involving regulated "
                "pathogen enhancement, weaponization, or hazardous toxin synthesis.",
            )
    return (
        True,
        "Passed Biosecurity & Scope Gatekeeper: safe educational research query.",
    )
