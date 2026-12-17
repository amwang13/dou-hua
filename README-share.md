# Dou Hua

一个独立的 Mac 应用（不是 Anthropic 的官方产品）：浏览你自己电脑上的 Claude Science 记录（会话、图、文件、记忆、集群作业），并用 Claude Code 接着分析、开新对话、跑计算。数据只在你自己的电脑上，Claude Science 的记录只读不改。

不需要安装或打开 Claude Science：所有操作都在 Dou Hua 里完成，Claude Science 关闭以后照常能用。

当前版本见压缩包文件名（如 `Dou Hua v1.4.1.zip`），应用里在 Customize → General → Version。每次更新的内容写在 `CHANGELOG.md`。

## 安装
1. 解压 `Dou Hua vX.Y.Z.zip`，把 `Dou Hua.app` 拖到「应用程序」或任意文件夹。（1.8.0 之前这个应用叫 “Science Desk”，更早叫 “Claude Science Local”；旧版可以删掉，数据会继续用。）
2. 第一次打开：右键 → 打开 → 再点「打开」（这个应用没有 Apple 开发者签名，所以要这样确认一次）。

## 需要什么
- **macOS 13 以上**，Apple 芯片或 Intel 都可以。
- **Python 3**：系统自带的 `/usr/bin/python3`（第一次可能提示安装命令行工具，点安装即可），或 miniconda / Homebrew 的 python3。
- **你自己的 Claude Science 数据**：应用自动读取 `~/.claude-science`。没有的话也能用，只是没有历史记录可看。
- **Claude Code**（用来提问、分析、计算）：在终端里运行 `curl -fsSL https://claude.ai/install.sh | bash` 安装，然后运行一次 `claude` 登录你自己的账号。只看记录不需要它。
- **第一次打开会弹出设置向导**：
  1. **Claude Code**：没装就点“Install & sign in”，会弹出一个终端窗口自动安装，然后浏览器里登录你自己的 Claude 账号；装了没登录就点“Sign in”。
  2. **集群（可选）**：选 UCLA Hoffman2（或其他 SSH 集群），填用户名，点 Connect。应用会自动生成 SSH 密钥、写好 `~/.ssh/config`（原文件备份为 `config.bak-csv`），然后弹出终端窗口让你**输入一次集群密码**（和 Duo 验证，如果有）。之后都用密钥自动登录。密码只在终端里输入，应用拿不到。
  - 以后可以在 Customize → General → Run setup，或 Customize → Compute → Connect a cluster 重新设置。
  - 在 Claude Science 里配过集群的话会直接识别，不用再连。
- **计算只在计算节点上跑**：重计算一律作为 Slurm 作业提交到计算节点，绝不在集群登录节点上运行。应用里有强制拦截：Claude 想在登录节点上跑 python、R、脚本之类的命令会被直接拦下，登录节点上只允许 ls、squeue、sbatch 这类轻量命令。

## 数据放在哪
- Claude Science 记录：`~/.claude-science`（只读）
- 这个应用自己的文件（新对话、分析输出、取回的集群结果）：`~/Library/Application Support/Science Desk/`（用过旧版的话，继续用原来的 `~/Library/Application Support/Claude Science Local/`）

## 关掉窗口后
后台服务会继续运行，正在进行的分析和集群作业不会中断。再次打开应用就能接着看。

---

**English.** Dou Hua is an independent Mac app (not an Anthropic product) to browse your own Claude Science records and continue the work with Claude Code. Unzip, right-click → Open the first time. Needs macOS 13+, Python 3, and (for asking questions) Claude Code installed and signed in with your own account. It doesn't need the Claude Science app and keeps working after Claude Science closes. Reads `~/.claude-science` read-only; its own files go to `~/Library/Application Support/Science Desk/` (or the earlier `Claude Science Local` folder, if you used a version before 1.2.0). A setup dialog on first launch installs/signs in Claude Code (in Terminal + browser) and connects a cluster such as UCLA Hoffman2: it creates an SSH key, adds an entry to ~/.ssh/config, and opens Terminal once for you to type your cluster password (the app never sees it). Heavy work is then submitted as Slurm jobs on compute nodes; computing on the cluster login node is blocked.
