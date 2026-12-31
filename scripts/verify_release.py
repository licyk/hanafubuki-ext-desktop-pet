"""Check the exact v2 ZIP and update feed before publication."""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import zipfile

from jsonschema import Draft202012Validator

ROOT = Path(__file__).resolve().parents[1]
SCHEMA = ROOT / "web/node_modules/@hanafubuki/extension-sdk/schemas/extension.schema.json"


def verify(directory: Path, tag: str | None = None) -> None:
    manifest = json.loads((ROOT / "extension.json").read_text(encoding="utf-8"))
    schema = json.loads(SCHEMA.read_text(encoding="utf-8"))
    Draft202012Validator(schema).validate(manifest)
    if tag is not None and tag != "v" + manifest["version"]:
        raise ValueError(f"{tag} does not match extension.json version {manifest['version']}")
    archive = directory / f"{manifest['id']}-{manifest['version']}.zip"
    with zipfile.ZipFile(archive) as package:
        members = set(package.namelist())
        assert len(members) == len(package.namelist())
        assert json.loads(package.read("extension.json")) == manifest
        required = {manifest["frontend"]["entry"], manifest["frontend"]["style"],
                    "runtime/purismcore.js", "runtime/LICENSE", "model/Hana.model3.json",
                    "model/Hana.moc3", "LICENSE"}
        assert required <= members
        for path in members:
            assert path in {"extension.json", "LICENSE", "README.md", "README.zh-CN.md",
                            "dist/index.js", "dist/style.css"} or path.startswith(
                                ("runtime/", "model/", "dist/assets/")
                            ), path
            assert ".." not in Path(path).parts and not Path(path).is_absolute(), path
        assert package.testzip() is None
    feed = json.loads((directory / "latest.json").read_text(encoding="utf-8"))
    assert len(feed) == 1
    entry = feed[0]
    assert entry["version"] == manifest["version"]
    assert entry["platform"] == entry["architecture"] == "any"
    assert entry["download_url"] == (
        manifest["update"]["url"].removesuffix("/releases/latest/download/latest.json")
        + f"/releases/download/v{manifest['version']}/{archive.name}"
    )
    assert entry["sha256"] == hashlib.sha256(archive.read_bytes()).hexdigest()
    print(f"Verified {archive.name} ({len(members)} files), SDK schema, and latest.json")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--directory", type=Path, default=ROOT / "release")
    parser.add_argument("--tag")
    args = parser.parse_args()
    verify(args.directory, args.tag)
