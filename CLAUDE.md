## Git Rules (add this section to CLAUDE.md under Agent Rules)

12. **Initialise git on M1-T1** — run `git init`, create a `.gitignore` (Node standard), and make the first commit after the project is scaffolded.

13. **Connect to remote on M1-T1** — after git init, run:
    ```
    git remote add origin https://github.com/Chibuikem-Udonsi/tether.git
    git branch -M main
    git push -u origin main
    ```
    Replace [username] with the actual GitHub username.

14. **Commit after every completed task** using the format:
    ```
    [M#-T#] Short description of what was built
    ```
    Do not commit until the task is verified and confirmed.

15. **Never commit broken code.** If the app has a console error or fails to run, fix it before committing.

16. **One commit per task** — not per session, not per milestone. Per task.

## .gitignore (standard Node)
```
node_modules/
dist/
.env
.DS_Store
*.log
```