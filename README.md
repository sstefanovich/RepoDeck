# RepoDeck

**A friendly Git desktop app for people who juggle several repos at once.**

RepoDeck puts every repo you're working on side by side, explains git in plain English, and shows you exactly which git commands it runs. Almost every action can be undone with one click. A built-in Claude panel can look at and change your branches, and you approve each change.

![Workspace overview: three repos with their branches, changes and conflicts at a glance, and a banner noting they're on different branches](docs/screenshots/workspace.png)

## Why RepoDeck?

Most git tools assume you already know git and that you work in one repo at a time. RepoDeck is built for the opposite case:

- **Projects that span several repos.** Group them into a *workspace*, then check, pull, push, branch, switch or tidy all of them at once. RepoDeck warns you when they're on different branches.
- **Plain English.** Buttons say *Get latest*, *Send* and *Put on Shelf* instead of `pull`, `push` and `stash`. Hover any button to see the real git command.
- **Nothing hidden.** Hold <kbd>Shift</kbd> while clicking any button to preview the exact commands before they run. The *Behind the scenes* drawer logs everything that ran.
- **Hard to lose work.** Commits, merges, pulls, cherry-picks, branch switches and deletes all offer **Undo**. Discarded changes go to the Shelf. Merges and cherry-picks can be aborted.
- **Works with your editor.** Keep coding in VS Code or Cursor. RepoDeck watches your folders and updates the moment files change.

## Features

### Workspaces and tabs

- **Open repo folder** (or drag folders onto the window), or clone one. Group related repos into **workspaces**.
- **New repo from a folder:** pick (or make) any folder, or open one that isn't a repo yet. One dialog sets it up: the main branch name, a starter `.gitignore` (guessed from the files, e.g. Node, .NET, Python), the first commit, and where it goes: paste the URL of an empty repo, or, with a token in Settings, have RepoDeck **create the repo on GitHub** (you or an organisation, private or public) **or in Azure DevOps** (organisation and project). The files are checked before the first commit (see *Check before committing*), then it's sent to the server. *Add server…* on an existing repo offers the same choices. If the server repo was created with a README or licence, RepoDeck offers to combine the two before sending.
- **Connect a downloaded copy to its repo.** Got a repo as a `.zip` (or copied the files from somewhere) and now want it hooked up? Open the folder and choose *Connect it to a repo on a server*, then paste the repo's URL. Nothing in the folder is changed: RepoDeck downloads the history, works out which commit (and branch) your files came from, and puts you there. Anything you edited shows as changes, and if the download was older, *Get latest* catches you up. Also in the command palette (<kbd>Ctrl</kbd>+<kbd>K</kbd>).
- The sidebar shows each repo's branch, uncommitted changes (●), commits to send (↑) and commits to get (↓).
- **Drag a repo** in the sidebar onto another workspace to move it there, or hold <kbd>Ctrl</kbd> while dropping to have it in both. The message that follows has an **Undo** button.
- **Workspace actions** run on every repo at once: check for updates, get latest, send, *New branch in all*, *Switch all to branch*, *Update all from…* (bring `dev` or any branch into every repo, with a per-repo preview of what's coming and one Undo for all of them), *Tidy up branches*, *Open all in VS Code*.
- **Commit in all…** makes the same commit (summary, description, work item) in every repo with changes, optionally sending each, with one Undo for all. **Pull requests for all…** opens a pull request from each repo's branch with the same title and description, each into its own main branch, mentioning the others.
- **Search every repo** from the workspace page: commits by message, author or hash (on any branch), and branches by name. Click a commit to open it in the History of the branch it's on.
- When branches were deleted on the server (their pull requests completed), the workspace page offers to **finish them all** in one go.
- If your repos are on different branches, a banner says so and offers **Line them up**.
- Each repo opens in its own **tab**, and tabs are remembered between launches. Drag tabs to reorder them. When they don't fit they wrap onto more rows, so none are hidden.
- **Right-click a tab** to close it, close the others, close the tabs to its right or left, close the tabs from other workspaces, or close all. Repo tabs also offer *Open in VS Code*, *Show in File Explorer* and *Copy folder path*. Middle-click closes a tab.

### Changes and commits

- Tick the files you want, write a summary, and click **Commit** or **Commit & Send**. There's no staging area to think about.
- **✦ Write message:** Claude writes the commit message from your ticked changes.
- **Type buttons** (`feat`, `fix`, `docs`…) and an optional message template.
- **Amend** the last commit, as long as it hasn't been sent.
- **Check before committing.** Before a commit goes in, RepoDeck looks for files that usually shouldn't: files of 50 MB or more (GitHub refuses over 100 MB), likely secrets (`.env`, key and certificate files, and tokens, private keys or passwords in the lines being added) and new build or package folders (`node_modules`, `bin`/`obj`, `__pycache__`…). Leave them out with one tick, which also adds them to `.gitignore`, or commit anyway.
- **Commit only some lines.** Untick single lines, or a whole block, in the diff to leave them out. They stay in your folder as uncommitted changes. A file with some lines left out shows a half-ticked box.
- **Discard a single block** (↺ on the block's header) instead of the whole file, with Undo. With only some files ticked, **Put ticked on Shelf** sets just those aside.
- **Azure Boards work items:** the commit box has an *AB#* field, filled in from the number in the branch name (`feature/1234-login` → 1234). The commit message gets `AB#1234`, which links it to the work item.
- Diffs have syntax colours and highlight the changed words, shown **inline** or **side by side**.

![Changes tab: ticked files, the commit box with type buttons and Write message, and a coloured diff](docs/screenshots/changes.png)

![The same change shown side by side](docs/screenshots/changes-side-by-side.png)

### Undo

After a commit, merge, get latest, update from another branch, reversed commit, cherry-pick, branch switch, branch delete or Shelf delete, a message with an **Undo** button appears. The action also goes into the **↶ Undo…** list in the repo header and on the workspace page (or press <kbd>Ctrl</kbd>+<kbd>Z</kbd>), so you can still undo it after the message has gone. Before undoing, RepoDeck checks that nothing has happened since (new commits, a branch switch) that undoing would throw away. If something was already sent to the server, it says so instead of quietly rewriting it.

![“Committed to feature/login.” with an Undo button](docs/screenshots/undo.png)

### Branches

- Click the branch name for a **quick switcher**: type to filter, then <kbd>Enter</kbd> to switch, or create a new branch.
- Switching with uncommitted changes asks whether to **bring them along** or **leave them on the Shelf**. If you leave them, RepoDeck offers to put them back when you return.
- **Work in the wrong place?** If you edit or commit on a shared branch (`main`, `dev`… set in Settings) or on a branch that's already finished (its pull request completed, deleted on the server, or already merged into `dev`/`main`), a banner and a ⚠ in the sidebar say so. **Move my work to a new branch** carries your changes over, and can take unsent commits off `main`/`dev` too (putting it back to match the server), with Undo. Committing or sending straight to a shared branch asks first. **New branch** starts from the server's latest `dev` when yours is behind, or when you're on a finished branch.
- **Falling behind?** When a branch is 20 or more commits behind the branch it started from (`dev`, say; worked out from the history, so a branch made from `dev` isn't compared with `main`), a banner says so and offers **Update from dev…**. The number is in Settings → Branches (0 turns it off).
- **Branch name advice** as you type in New branch, Move to a new branch, Rename and *New branch in all*: names that don't start with `feature/`, `fix/`… (your list, in Settings) get a one-click suggestion (`login-page` → `feature/login-page`, `feat/login` → `feature/login`), and you're told when a name is one of the shared branches, already exists here, or is already on the server.
- **Shelf items left behind.** When the Shelf holds changes set aside on a branch that has since been deleted or finished, a banner points them out and the Shelf tab marks them *branch deleted*. Finish branch and Delete branch also mention any Shelf items from that branch.
- **Finish branch.** When the server has deleted your branch (or its pull request is completed), a banner offers to switch to the main branch, get its latest and delete the branch here. It asks first if the branch's commits aren't in main as-is (normal after a squash merge), and Undo brings the branch back.
- **Tags:** a Tags list with Send and Delete (Undo puts a deleted tag back exactly). Add one from any commit in History, as a plain label or a release with a message.
- **Update from…** brings in the new commits from any branch you pick, such as `main`, `dev` or a teammate's branch, by **merge** or **rebase**. It shows how many commits you'll get and remembers your choice for each branch. Rebase is turned off once your commits are on the server, because it would rewrite them.
- **Compare** two branches: what one has that the other doesn't, either *since they split* (what a pull request would show) or the *exact difference*. You get the commits, the changed files with line counts, and each file's diff.
- **Tidy up** finds branches that are merged, or were deleted on the server after a pull request, and removes them in one go (with Undo).
- After you **Send** a feature branch, RepoDeck offers a **pull request**. With a GitHub or Azure DevOps token it's created right here: pick the target branch, and the title and description are drafted from your commits (or **✦ Write description** has Claude write them). Unsent commits are sent first, and Azure DevOps pull requests link the work item from the branch name. Without a token (or on GitLab or Bitbucket) the pull request page opens in your browser.
- **Recover lost work** (repo menu, or Ctrl+K) lists everywhere the repo has been, in plain English, from git's reflog, and highlights commits that are no longer on any branch, after a reset, a deleted branch or a rebase. *Make a branch here* brings one back. It also finds deleted Shelf items and puts them back.

![Branch switcher dropdown with a search box](docs/screenshots/branch-switcher.png)

### History and cherry-pick

- A **commit graph**, **search** by message, author or hash, and **history of a single file**.
- **Who changed each line** (blame) for a file, grouped by commit, with ✦ to ask Claude why those lines were changed. Also the *Blame* button in the Changes diff.
- **Tidy unsent commits:** combine, reword or drop commits you haven't sent yet, before opening a pull request. Undo puts the old ones back.
- **✦ Explain** asks Claude what a commit did and why.
- **Reverse this commit** (`git revert`) backs out any earlier commit by adding one that does the opposite. It's safe even after the commit was sent, unlike Undo. Uncommitted edits in the same files are set aside and put back.
- **Cherry-pick:** open any branch, tick commits, and copy them into your branch. Commits already there are hidden.
- **Copy to another branch** works without switching yourself: RepoDeck shelves your work, switches, cherry-picks, comes back and restores it.
- If a cherry-pick stops with a conflict, you can **Continue**, **Skip this commit** or **Abort**.

![History of main with a branch-and-merge graph, and a Cherry-pick button](docs/screenshots/history-graph.png)

### Merge conflicts, three ways

1. **Step by step:** each clash side by side. Pick *yours*, *theirs*, *both*, or edit by hand.
2. **Compare side by side:** the whole file lined up. You can also compare either side against the *original*, to see what each side actually changed.
3. **Edit the result:** edit the final file directly before saving.

There's also **✦ Explain** (Claude describes the clash), a one-click **Open in VS Code / Cursor merge editor**, and **Abort** always puts everything back.

| Step by step | Compare side by side |
|---|---|
| ![Conflict resolver with “Yours” and “Incoming” side by side](docs/screenshots/conflict-steps.png) | ![Whole-file comparison with differences highlighted](docs/screenshots/conflict-compare.png) |

### GitHub and Azure DevOps

- With a **personal access token** (Settings → GitHub or Azure DevOps), the repo header shows your branch's pull request: reviews (approved, changes asked, rejected) and build or check results. Hover to see each reviewer; click to open the PR. When the PR is completed (merged), RepoDeck offers to finish the branch.
- The same token lets RepoDeck **create pull requests** and **create new repos** for you (see above).
- **GitHub token:** a classic token with the `repo` and `read:org` scopes, or a fine-grained one with *Administration*, *Contents* and *Pull requests* (read & write) and *Commit statuses* (read).
- **Azure DevOps token:** *Code (Read)* is enough for pull request status. To create pull requests and repos, give it *Code (Read & write)* and *Project and Team (Read)*.
- Tokens are encrypted with Windows' data protection and only used by the app's main process to call GitHub or Azure DevOps.
- **Work items:** see *Azure Boards work items* above.

### The Shelf (git stash)

- A safe drawer for unfinished edits. Put changes aside to get a clean folder, then restore them later.
- Safety copies from **Discard** are kept in their own group, with a one-click clean-up of old ones.

### See every command before it runs

Hold <kbd>Shift</kbd> and click any button, or turn previews on for everything in Settings. Every step is listed with a plain-English note, and you can copy the commands.

![Preview dialog listing the git command for “Get latest” with an explanation](docs/screenshots/command-preview.png)

### Console

Prefer typing? Click **⌨ Console** at the bottom of the window (or press <kbd>Ctrl</kbd>+<kbd>`</kbd>) and type git commands the old-school way. They run in the repo you are looking at.

- Lines starting with `git` run git; anything else runs in PowerShell (`dir`, `npm test`…). Output streams in with git's colours.
- <kbd>↑</kbd>/<kbd>↓</kbd> for earlier commands, <kbd>Tab</kbd> to complete git commands and branch names, <kbd>Ctrl</kbd>+<kbd>C</kbd> to stop, <kbd>Ctrl</kbd>+<kbd>L</kbd> or `clear` to clear.
- Risky commands (`reset --hard`, `push --force`, `clean -f`, `branch -D`…) ask first. If a command moves your branch (a commit, reset, merge or rebase), **Undo** can put it back, like any button.
- RepoDeck updates as soon as a command finishes, and git commands are listed in *Behind the scenes* too.
- Commands that need a real terminal (an editor, `rebase -i`, `add -p`) are explained instead of hanging, with the RepoDeck feature that does the same and an **Open in Windows Terminal** button.

### Command palette

Press <kbd>Ctrl</kbd>+<kbd>K</kbd> to jump to any repo or workspace, switch branch, or run any action by typing a few letters.

![Command palette filtering commands as you type](docs/screenshots/command-palette.png)

### Claude panel

Ask Claude about your repos in plain English, for example *"Which commits on main aren't in my branch?"*, *"Make a branch called fix/users-auth from main"* or *"Why can't I push?"*.

- It runs the **[Claude Code](https://claude.com/claude-code) app you already have installed**, signed in as you. No API key needed.
- Claude works in the repo you're viewing and can see the other repos in the same workspace.
- It can **read files and run read-only git commands freely**.
- **Anything that changes something** waits on an approval card showing the exact command or edit. Risky commands such as force-push or `reset --hard` are flagged.
- **Always allow …** lets a kind of command (say, `git switch`) through for the rest of a chat. Risky commands always ask.
- Each workspace keeps its **own chats**. They're saved between launches, and earlier ones are under **History**.
- ✦ buttons around the app (**Write message**, **Explain** a commit or conflict, **Ask Claude why** on errors) send Claude the right question for you.
- Open it with <kbd>Ctrl</kbd>+<kbd>J</kbd>.

![Claude panel asking for approval to run “git -C api branch fix/users-auth main”](docs/screenshots/claude-approval.png)

### More

- **Progress and Cancel** for clone, fetch, pull and push.
- **Light, dark, or follow Windows.**
- **Friendly errors**, with the raw git output and **✦ Ask Claude why** one click away.
- **Sign in again:** when sending, getting latest, checking or cloning fails because the server refused the login, RepoDeck offers to forget the old login and open the sign-in window (Git Credential Manager), then tries again. If an SSH key isn't accepted, it offers to switch the repo to HTTPS sign-in.
- **Keyboard friendly:** visible focus, dialogs keep keyboard focus inside them, and screen-reader labels.
- **Git explained:** a built-in plain-English glossary.

![The workspace overview in the light theme](docs/screenshots/workspace-light.png)

## Getting started

**Requirements**

- Windows 10 or 11 (other platforms are untested)
- [Git](https://git-scm.com/) on your `PATH`
- Optional: [Claude Code](https://claude.com/claude-code) (`claude`), for the Claude features

**Install:** run `RepoDeck-Setup-<version>.exe` (one installer for both x64 and ARM64 Windows). It installs for the current user, without needing admin rights, and adds Start menu and desktop shortcuts. Uninstalling keeps your settings.

**Or run from source** (needs [Node.js](https://nodejs.org/) 22.12 or newer):

```bash
git clone <this repo>
cd repodeck
npm install
npm start
```

Then click **📂 Open repo folder…** (or drag a folder onto the window). On first launch RepoDeck asks for your name and email if git doesn't have them yet.

### Settings

| Setting | What it does |
|---|---|
| Theme | Follow Windows, Light or Dark |
| Editor | Which editor *Open in…* uses: VS Code, Cursor, or any command |
| Commits | A summary template (e.g. `ABC-123: `), the quick type buttons, and the Azure Boards work item box |
| GitHub | A personal access token for pull request status, creating pull requests and repos (stored encrypted) |
| Azure DevOps | The same for Azure DevOps (stored encrypted) |
| Preview commands | Always show git commands before running an action |
| Cherry-pick note | Add “(cherry picked from commit …)” to cherry-picked commits |
| AI assistant | Claude, or Off to hide the Claude panel and every ✦ button (for people without Claude) |
| Claude | Path to `claude.exe` (found automatically if empty) and model |
| Automatic checking | How often to check servers for new commits |

Settings and workspaces are stored in `%APPDATA%\repodeck\config.json`, Claude chats in `chats.json` next to it, and the encrypted GitHub and Azure DevOps tokens in `secrets.json`.

## Keyboard shortcuts

| Keys | Action |
|---|---|
| <kbd>Ctrl</kbd>+<kbd>K</kbd> | Command palette |
| <kbd>Ctrl</kbd>+<kbd>J</kbd> | Open or close the Claude panel |
| <kbd>Ctrl</kbd>+<kbd>`</kbd> | Open or close the console |
| <kbd>Ctrl</kbd>+<kbd>Enter</kbd> | Commit (in the commit box) |
| <kbd>Shift</kbd>+click | Preview a button's git commands |
| <kbd>Ctrl</kbd>+<kbd>Tab</kbd> / <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Tab</kbd> | Next / previous tab |
| <kbd>Ctrl</kbd>+<kbd>1</kbd>…<kbd>9</kbd> | Jump to a tab |
| <kbd>Ctrl</kbd>+<kbd>W</kbd> or middle-click | Close tab |
| <kbd>F5</kbd> | Refresh everything |

## Development

```bash
npm start      # run the app
npm test       # run the tests (git operations run against throwaway repos)
npm run test:ui  # screen tests: opens the app on a throwaway repo, clicks through every tab
                 # at two window sizes and checks nothing spills out or gets cut off
                 # (SHOTS=1 also saves pictures of the newer screens to test/ui/output)
npm run check  # syntax-check every source file
npm run setup      # build the installer: dist/RepoDeck-Setup-<version>.exe (x64 + ARM64, ~225 MB)
npm run setup:x64  # smaller x64-only installer: dist/RepoDeck-Setup-<version>-x64.exe (~115 MB)
```

To test the built app rather than the source, point the screen tests at it:
`REPODECK_EXE=dist/win-unpacked/RepoDeck.exe npm run test:ui`.

### Building a setup file for distribution

1. Set the version in `package.json` (`npm version 0.2.0` does this and makes a git tag).
2. Run `npm run setup`. The installer and its `.blockmap` (used by auto-update) are written to `dist/`.
3. Hand out `RepoDeck-Setup-<version>.exe`.

**Code signing.** Unsigned installers make Windows SmartScreen show "Windows protected your PC", and people have to click *More info → Run anyway*. To sign, get a code signing certificate and set these before `npm run setup`. electron-builder then signs the app and the installer automatically:

```bash
CSC_LINK=path/to/certificate.pfx        # or the certificate as base64
CSC_KEY_PASSWORD=<certificate password>
```

Azure Trusted Signing works too, through `win.azureSignOptions` in the `build` section ([electron-builder docs](https://www.electron.build/code-signing-win)).

**Dependencies.** `package.json` has `overrides` that keep electron-builder's dependencies on current, non-deprecated versions (`npm install` reports no deprecations and `npm audit` no vulnerabilities). electron-builder's Squirrel.Windows and macOS DMG targets point at a placeholder (`build/unused-target`), because only the NSIS installer is built.

**Auto-update:** installed copies check for updates when a `publish` target is set in the `build` section of `package.json` (for example `"publish": { "provider": "github", "owner": "you", "repo": "repodeck" }`). Without one, update checks are skipped.

### How it works

RepoDeck is an [Electron](https://www.electronjs.org/) app with no build step and no git library. Every action runs the real `git` command line, so what happens is exactly what you'd get in a terminal.

| Path | What's there |
|---|---|
| `main.js` | Electron main process: window, settings, folder watching, editor and terminal launching, updates |
| `src/git.js` | Every git operation, with progress, cancel and plain-English previews |
| `src/ado.js` | Azure DevOps: pull request status, creating pull requests and repos (runs in the main process, which holds the token) |
| `src/github.js` | GitHub: the same, through GitHub's API |
| `src/console.js` | The console: runs typed git and PowerShell commands, and spots interactive or risky ones |
| `src/claude.js` | Runs Claude Code headless and routes its permission prompts to RepoDeck's approval cards |
| `preload.js` | The bridge between the UI and the main process |
| `renderer/*.js` | The UI, as plain scripts sharing one global scope and loaded in order by `index.html`: `core.js` (state, dialogs, undo) first, then one file per area (`sidebar`, `repo`, `branches`, `history`, `pull-requests`, `repo-tabs`, `workspace`, `setup`, `menus`, `claude-panel`, `console`), and `app.js` (event handling, start-up) last |
| `renderer/lib.js` | Pure helpers (diff, conflict parsing, syntax colours, graph, search), unit tested |
| `test/` | Tests (`node --test`) |

Commands that could hang, such as editor or password prompts, are disabled. File names are passed to git literally, so names like `app [1].txt` work.
