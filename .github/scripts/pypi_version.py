"""Convert a ui-v SemVer release tag into a PEP 440 version and write it into python/pyproject.toml."""
import re
import sys
from pathlib import Path

PATTERN = re.compile(r"^ui-v(\d+\.\d+\.\d+)(?:-(alpha|beta|rc)\.(\d+))?$")
PRE = {"alpha": "a", "beta": "b", "rc": "rc"}


def to_pep440(tag: str) -> str:
    m = PATTERN.match(tag)
    if not m:
        raise ValueError(f"Expected a tag like ui-v1.2.3, ui-v1.2.3-alpha.1 or ui-v1.2.3-rc.1, got {tag!r}")
    base, kind, num = m.groups()
    return base if kind is None else f"{base}{PRE[kind]}{num}"


def main(tag: str, pyproject: str = "python/pyproject.toml") -> None:
    version = to_pep440(tag)
    path = Path(pyproject)
    text, n = re.subn(r'(?m)^version = "[^"]*"$', f'version = "{version}"', path.read_text(), count=1)
    if n != 1:
        raise SystemExit("version line not found in pyproject.toml")
    path.write_text(text)
    print(f"PyPI version {version}")


if __name__ == "__main__":
    main(*sys.argv[1:])
