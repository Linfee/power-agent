#!/usr/bin/env python3
"""将 skills/pa/modules/<name>/（MODULE.md 及附带 references/、scripts/）同步到对应独立手动 Skill。

单一真源位于 skills/pa/modules/<name>/MODULE.md 及其同目录的 references/、scripts/；
独立手动 Skill 保留各自的 YAML frontmatter 与 Codex agents/openai.yaml，
正文与附带资产由本脚本全量同步并校验一致性，消除跨目录读取与双份维护漂移。

用法：
  python3 scripts/sync-pa-modules.py [--repo PATH]         # 执行同步
  python3 scripts/sync-pa-modules.py --check [--repo PATH] # 仅校验无漂移，有漂移退出 1
"""
from __future__ import annotations

import argparse
import os
import re
import shutil
import stat
import sys
from pathlib import Path

FRONTMATTER_RE = re.compile(r"\A(---[ \t]*\n.*?\n---[ \t]*\n)", re.S)
ASSET_SUBDIRS: tuple[str, ...] = ("references", "scripts")


def split_frontmatter(text: str, path: Path) -> tuple[str, str]:
    match = FRONTMATTER_RE.match(text)
    if not match:
        raise ValueError(f"{path} 缺少合法的 YAML frontmatter。")
    return match.group(1), text[match.end():]


def expected_skill_content(skill_path: Path, module_path: Path) -> str:
    frontmatter, _ = split_frontmatter(skill_path.read_text(encoding="utf-8"), skill_path)
    module_body = module_path.read_text(encoding="utf-8").lstrip("\n")
    if not module_body.endswith("\n"):
        module_body += "\n"
    return f"{frontmatter}\n{module_body}"


def list_files(root: Path) -> dict[Path, Path]:
    if not root.is_dir():
        return {}
    return {
        p.relative_to(root): p
        for p in sorted(root.rglob("*"))
        if p.is_file() and not any(part.startswith(".") for part in p.relative_to(root).parts)
    }


def sync_subdir(
    src_dir: Path, dst_dir: Path, repo: Path, check_only: bool, issues: list[str]
) -> None:
    src_files = list_files(src_dir)
    dst_files = list_files(dst_dir)

    for rel, src in src_files.items():
        dst = dst_dir / rel
        src_bytes = src.read_bytes()
        src_exec = bool(src.stat().st_mode & stat.S_IXUSR)
        if rel not in dst_files:
            if check_only:
                issues.append(
                    f"DRIFT: 缺少同步资产 {dst.relative_to(repo)}；请运行 python3 scripts/sync-pa-modules.py。"
                )
            else:
                dst.parent.mkdir(parents=True, exist_ok=True)
                dst.write_bytes(src_bytes)
                if src_exec:
                    dst.chmod(dst.stat().st_mode | 0o755)
            continue
        dst_bytes = dst.read_bytes()
        dst_exec = bool(dst.stat().st_mode & stat.S_IXUSR)
        if dst_bytes != src_bytes or dst_exec != src_exec:
            if check_only:
                issues.append(
                    f"DRIFT: 同步资产 {dst.relative_to(repo)} 与 {src.relative_to(repo)} 内容或可执行权限不一致。"
                )
            else:
                dst.write_bytes(src_bytes)
                if src_exec:
                    dst.chmod(dst.stat().st_mode | 0o755)
                else:
                    os.chmod(dst, dst.stat().st_mode & ~0o111)

    for rel, dst in dst_files.items():
        if rel not in src_files:
            if check_only:
                issues.append(
                    f"DRIFT: 存在源目录已删除的残留同步资产 {dst.relative_to(repo)}。"
                )
            else:
                dst.unlink()

    if not check_only and not src_files and dst_dir.is_dir():
        shutil.rmtree(dst_dir)


def sync_or_check(repo: Path, check_only: bool) -> list[str]:
    modules_dir = repo / "skills" / "pa" / "modules"
    if not modules_dir.is_dir():
        return [f"DRIFT: 缺少模块真源目录 {modules_dir.relative_to(repo)}。"]

    issues: list[str] = []
    module_dirs = sorted(
        p for p in modules_dir.iterdir() if p.is_dir() and not p.name.startswith(".")
    )
    if not module_dirs:
        return [f"DRIFT: {modules_dir.relative_to(repo)} 下未找到模块子目录。"]

    for module_dir in module_dirs:
        name = module_dir.name
        module_path = module_dir / "MODULE.md"
        if not module_path.is_file():
            issues.append(f"DRIFT: 模块目录 {module_dir.relative_to(repo)} 缺少 MODULE.md。")
            continue
        skill_dir = repo / "skills" / name
        skill_path = skill_dir / "SKILL.md"
        if not skill_path.is_file():
            issues.append(f"DRIFT: 模块 {name} 缺少独立 Skill 文件 {skill_path.relative_to(repo)}。")
            continue
        try:
            expected = expected_skill_content(skill_path, module_path)
        except ValueError as exc:
            issues.append(f"DRIFT: {exc}")
            continue
        current = skill_path.read_text(encoding="utf-8")
        if current != expected:
            if check_only:
                issues.append(
                    f"DRIFT: {skill_path.relative_to(repo)} 正文与 "
                    f"{module_path.relative_to(repo)} 不一致；请运行 python3 scripts/sync-pa-modules.py。"
                )
            else:
                skill_path.write_text(expected, encoding="utf-8")

        for sub in ASSET_SUBDIRS:
            sync_subdir(module_dir / sub, skill_dir / sub, repo, check_only, issues)

    return issues


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="仅检查是否同步，不写入文件")
    parser.add_argument("--repo", type=Path, default=Path(__file__).resolve().parent.parent)
    args = parser.parse_args(argv)

    issues = sync_or_check(args.repo.resolve(), args.check)
    for issue in issues:
        print(issue, file=sys.stderr)
    if issues:
        return 1
    mode = "校验通过" if args.check else "同步完成"
    print(f"OK: skills/pa/modules 与独立手动快捷 Skill {mode}。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
