# Project Guidelines & Memory

## Git & GitHub Workflow Protocol
- **Trigger Keyphrases**: When the user requests "連上 git", "推送到 GitHub", "git push", "同步 git", "PUSH", or similar git commands:
  1. **Check Status**: Inspect `git status` and `git remote -v`. If the directory is not a Git repo yet, initialize `git init` and set main branch `git branch -M main`.
  2. **Remote Configuration**: Ensure remote `origin` is set. If not, prompt the user for their GitHub repository URL (e.g. `https://github.com/username/repo.git`).
  3. **Stage Changes**: Stage modified and untracked project files using `git add .` (ignoring unnecessary temporary files).
  4. **Commit**: Write clear, descriptive commit messages summarizing recent changes.
  5. **Push to Remote**: Push commits to the remote branch (`git push -u origin main`). Note that network push operations will request sandbox bypass permission if needed.
