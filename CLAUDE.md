@AGENTS.md

## Claude Code

- 新增或重畫一棟建築時，用專案技能 `/add-landmark`（`.claude/skills/add-landmark/SKILL.md`），它會帶你走完找位置、看照片、寫模組、檢查和更新文件的流程。
- 檢查截圖用 `python tools/build.py --check <x>,<y>`，它會把六個方向加正上方拼成一張（`shots/check.png`）。
