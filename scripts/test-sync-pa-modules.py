#!/usr/bin/env python3
"""sync-pa-modules.py 的最小回归测试。"""
from __future__ import annotations

import os
import stat
import subprocess
import sys
import tempfile
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
SCRIPT = REPO / "scripts" / "sync-pa-modules.py"


def run_sync(target: Path, check: bool = False) -> subprocess.CompletedProcess[str]:
    cmd = [sys.executable, str(SCRIPT), "--repo", str(target)]
    if check:
        cmd.append("--check")
    return subprocess.run(cmd, text=True, capture_output=True)


def main() -> int:
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        arena_mod = root / "skills" / "pa" / "modules" / "pa-arena"
        log_mod = root / "skills" / "pa" / "modules" / "pa-show-me-your-work"
        (arena_mod / "references").mkdir(parents=True)
        (log_mod / "scripts").mkdir(parents=True)
        (log_mod / "references").mkdir(parents=True)
        (root / "skills" / "pa-arena").mkdir(parents=True)
        (root / "skills" / "pa-show-me-your-work").mkdir(parents=True)

        (arena_mod / "MODULE.md").write_text("# Arena\n\nBody v1.\n", encoding="utf-8")
        (arena_mod / "references" / "rubric.md").write_text("# Rubric\n", encoding="utf-8")
        (log_mod / "MODULE.md").write_text("# Log\n\nBody v1.\n", encoding="utf-8")
        log_sh = log_mod / "scripts" / "log.sh"
        log_sh.write_text("#!/usr/bin/env bash\necho ok\n", encoding="utf-8")
        log_sh.chmod(0o755)
        (log_mod / "references" / "decision-log-template.tsv").write_text("ts\tphase\n", encoding="utf-8")

        (root / "skills" / "pa-arena" / "SKILL.md").write_text(
            "---\nname: pa-arena\ndescription: test\ndisable-model-invocation: true\n---\n\nold\n",
            encoding="utf-8",
        )
        (root / "skills" / "pa-show-me-your-work" / "SKILL.md").write_text(
            "---\nname: pa-show-me-your-work\ndescription: test\ndisable-model-invocation: true\n---\n\nold\n",
            encoding="utf-8",
        )

        # 未同步前 --check 必须失败
        res = run_sync(root, check=True)
        assert res.returncode != 0, "expected drift before sync"

        # 同步后 --check 必须通过，且附带 references 与可执行 scripts 均已同步
        res = run_sync(root, check=False)
        assert res.returncode == 0, res.stderr
        res = run_sync(root, check=True)
        assert res.returncode == 0, res.stderr
        synced_sh = root / "skills" / "pa-show-me-your-work" / "scripts" / "log.sh"
        assert synced_sh.is_file() and bool(synced_sh.stat().st_mode & stat.S_IXUSR), "log.sh should be executable"
        assert (root / "skills" / "pa-arena" / "references" / "rubric.md").is_file()

        # 手动改脏独立 Skill 正文后 --check 必须报漂移
        arena_skill = root / "skills" / "pa-arena" / "SKILL.md"
        arena_skill.write_text(arena_skill.read_text(encoding="utf-8") + "extra\n", encoding="utf-8")
        res = run_sync(root, check=True)
        assert res.returncode != 0, "expected drift after manual body edit"

        # 权限漂移也能被检测
        run_sync(root, check=False)
        os.chmod(synced_sh, 0o644)
        res = run_sync(root, check=True)
        assert res.returncode != 0, "expected drift after chmod mismatch"

        # 目标目录存在多余孤儿同步文件时 --check 必须报错，同步后自动清理
        run_sync(root, check=False)
        orphan = root / "skills" / "pa-arena" / "references" / "stale.md"
        orphan.write_text("stale\n", encoding="utf-8")
        res = run_sync(root, check=True)
        assert res.returncode != 0, "expected drift on orphan synced file"
        run_sync(root, check=False)
        assert not orphan.exists(), "orphan file should be pruned on sync"
        assert run_sync(root, check=True).returncode == 0

    print("OK: sync-pa-modules regressions covered.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
