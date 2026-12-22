# 更新记录 / Changelog

版本号规则：`主版本.功能版本.修复版本`。修 bug 加最后一位（1.0.0 → 1.0.1），加功能加中间一位（1.0.x → 1.1.0）。
Version format `major.feature.fix`: bug fixes bump the last number, new features the middle one.

## 1.10.0 — 2026-12-21
- 模型菜单加上 Opus 5.6 和 Sonnet 5.6（Opus 5.5、Sonnet 5.5 挪到 “More models” 里，照样能选）。新对话没选过模型时默认用 Opus 5.6。
- 以后有新模型不用等 Dou Hua 更新：只要电脑上的 Claude Code 更新后认识更新的模型，菜单里会自动换成最新版本。

## 1.9.2 — 2026-12-21
- 拖动调整栏宽时不再显示蓝线：鼠标移到栏边缘只会变成左右箭头，照样按住拖、双击恢复默认宽度。

## 1.9.1 — 2026-12-21
- 左侧会话栏现在可以拖动调整宽度了（之前拖动条被栏的边缘挡住，基本拖不动，而且只能变窄）。
- 左右两边的拖动位置都改到了栏的实际边缘上：鼠标移到边缘会出现一条蓝线，按住左右拖即可；双击蓝线恢复默认宽度。

## 1.9.0 — 2026-12-21
- 左侧会话列表的状态标记更清楚了：
  - Claude 正在运行的对话：名字左边转圈。
  - 已经停下的对话：实心灰点；等你回复的：蓝点；出错停下的：红点。
  - 在你没看的时候跑完的对话：绿点，点开看过后变回灰点。
  - 鼠标停在标记上会显示文字说明（Running / Stopped / Needs you…）。
- 列表每 3 秒自动刷新运行状态，别的对话开始或结束都会马上反映出来，不用手动刷新。

## 1.8.7 — 2026-12-17
- 首页的 Recent sessions 现在也列出在 Dou Hua 里做的对话。之前没装 Claude Science 的电脑上，首页显示 “No projects / No finished sessions yet”，好像记录丢了（其实都还在）。
- 工作文件夹换过位置（比如旧版本用的是别的文件夹）时，旧对话的历史也能找到并接着聊。

## 1.8.6 — 2026-12-17
- Claude 工作时也能发消息了（和 Claude Code 一样），发送键不再变灰，箭头样式不变：
  - 回车 / 点箭头 = Send：停下当前这一步，马上发出新消息；之前做的都保留，Claude 接着往下做。
  - ⌘↩ = Queue for later：等这轮回复结束后自动发出。排队的消息显示在输入框上方，可以点 × 取消（文字会放回输入框）。
  - ⌥⌘↩ = Fork with this prompt：开一个接着这次对话的新会话，用这条消息开头。
  - 鼠标停在发送键上，会弹出这三个选项。
- 被打断的那一步显示为 “Stopped”，不再显示红色的 exit 143。

## 1.8.5 — 2026-12-17
- 修复：电脑上装了 Claude Science，但版本不同（或字体在窗口里没加载成功）时，设置等处的图标仍然是白框。现在会实际试画几个图标，画不出来就自动换成 Dou Hua 自带的图标。

## 1.8.4 — 2026-12-17
- 修复：在没有装 Claude Science 的电脑上（比如新的 Mac），设置、侧栏、菜单里的图标都变成白框。原来图标借用的是 Claude Science 自带的图标字体，现在找不到这个字体时，改用 Dou Hua 自己画的一套图标。
- 修复：电脑上没有 Claude Science 旧记录时，打开应用会跳过首页，直接进新对话。现在一样先显示首页（有豆豆顶金币的那页）。

## 1.8.3 — 2026-12-17
- 首页 “Dou Hua” 标题旁边加了豆豆的小动画：豆豆蹦起来用头顶砖块，砖块一弹，跳出一枚金币，旁边的金币数 +1（会一直累计）。点一下豆豆，它会加速顶几秒。
- 系统设置了“减少动态效果”时，动画会停下来。

## 1.8.2 — 2026-12-17
- 图标换成真照片：豆豆本人（从照片里抠出来，只留狗，背景和旁边的人都去掉了），白色贴纸描边。
- 背景改成蓝天白云：白云、绿色小山、草地和砖块地面，像横版闯关游戏。
- 程序坞里的动态图标：豆豆原地蹦跳、左右歪头，白云轻轻飘，砖块地面往后滚。

## 1.8.1 — 2026-12-17
- 名字改成 **Dou Hua**（中间有空格），app 叫 Dou Hua.app，安装包叫 Dou Hua vX.Y.Z.zip。
- 比熊换成卡通脸：头更大并转向你，大眼睛带高光、腮红、张嘴吐舌头，耷拉的大耳朵跟着跑步上下甩，护目镜推到额头上；全身加了卡通描边。
- 程序坞里的动态图标更顺滑（16 帧），跑步时偶尔会眯眼笑一下。

## 1.8.0 — 2026-12-17
- 改名：Science Desk → **DouHua**（豆花）。app 叫 DouHua.app，窗口、菜单、首页标题、设置页和安装包名也都改了。
- 新图标：一只在霓虹网格上奔跑的比熊（赛博朋克风：合成波落日、霓虹描边、发光护目镜、速度光线）。打开 app 时，程序坞里的比熊会一直跑。
- 你的数据不受影响：对话、记忆、分析输出、钥匙串里存的令牌都还在原来的位置，新版直接接着用。
- 检查更新时，旧名字（Science Desk vX.Y.Z.zip）和新名字（DouHua vX.Y.Z.zip）的安装包都能找到。

## 1.7.11 — 2026-12-16
- Settings → Storage → Disk usage：以前要等三个文件夹全部量完才显示数字。~/.claude-science 有几百 GB，量一次要一两分钟，中途离开页面就一直看不到数字。现在：
  - 磁盘剩余空间马上显示；
  - 每个文件夹量完一个就显示一个，还在量的显示 “Calculating…”；
  - 量好的结果会保存下来，下次打开立刻显示（并注明是多久前量的），同时在后台更新。

## 1.7.10 — 2026-12-16
- 在 Settings → Credentials → GitHub 存了令牌后，Claude 在 Science Desk 里直接 `git push` / `git pull` / `git clone` GitHub 仓库就能成功，不用再给它令牌，也不用回 Claude Science。令牌由 git 在需要时从钥匙串里取，不会出现在对话里，也不会给 GitHub 以外的网站。
- 远程地址是 SSH 格式（git@github.com:…）时，Claude 会改用 https 地址推送。
- 没存令牌时，Claude 会让你去 Settings → Credentials 添加，不会再去翻文件找令牌，也不会去读 Claude Science 加密存放的密钥。
- Claude 不会再叫你“回 Claude Science 会话里去做”，Claude Science 已经停用，所有事情都在 Science Desk 里做完。

## 1.7.9 — 2026-12-16
- 右边 Files 面板：卡片列数跟着面板宽度变（宽时 5 列，窄时 2–4 列）。以前窄面板也硬塞 5 列，文件名只剩几个字，“4w ago · Claude Science”这类小字折成好几行、压在一起。
- 卡片下面的时间和来源只占一行，放不下时末尾显示 “…”。
- 右上角标签栏：标签名太长时末尾淡出，不再被硬切断；左右还有更多标签时，两端也会淡出。
- 搜索框太窄时，提示文字末尾显示 “…”。

## 1.7.8 — 2026-12-16
- 输入框右下角的发送键改成和原版一样：橙色的 “↑ | ⌄” 连体按钮（中间一条细线），鼠标放上去变浅。
- 点 ⌄ 有两个选项，和原版一样：
  - Plan first：Claude 先写出分步计划，等你同意再动手；
  - Continue as a new session：把这条消息发到一个新对话里，新对话会先读一遍当前对话，接着往下做。还没有对话时这一项是灰的。
- 打字时麦克风不再消失；Claude 工作时左边单独出现 Stop 按钮。工作中按回车不会再把正在跑的任务停掉。

## 1.7.7 — 2026-12-16
- 设置 → Credentials 改成和原版一样：GitHub、AWS、Google Cloud、Microsoft Azure、Modal、NVIDIA、OpenAlex、文献访问，点 Connect 都会打开各自的表单页（不再只弹一个“去终端登录”的提示），可以直接粘贴 token / key 并保存，加密存在 Mac 的钥匙串里（Windows 上是凭据管理器），不写进任何文件。
- GitHub：如果这台电脑上已经用 gh 或 git 登录过，会显示“Detected on this machine”和打码后的 token，点 “Use this credential” 一键用上；也可以粘贴自己的 personal access token。
- AWS、Google Cloud、Azure 可以存多个账号（profile），列表里显示 “1 profile”。已保存的显示 Disconnect，点整行可以修改；已存的 key 打码显示，改了可以点 Reset 恢复，旁边的眼睛按钮可以显示 / 隐藏。
- 自定义 key 的名字按环境变量的格式保存（大写字母、数字、下划线）。Claude 只知道存了哪些、叫什么，真正用到时才去读，不会把值打印出来。

## 1.7.6 — 2026-12-16
- 左上角的 Files、Compute 等导航，以及其他做成链接的按钮和行，鼠标放上去不再出现下划线，和原版一样只有浅灰色背景。正文里的普通链接不变。

## 1.7.5 — 2026-12-16
- Claude 告诉你文件在哪时，会写完整路径（比如 /Users/你/…/workspace/outputs/…），不再只写 “outputs/…” 这后半截。
- 回复里出现的文件路径都可以点：点一下就在访达里打开并选中这个文件（Windows 上是文件资源管理器）。只写了 “outputs/…” 的旧回复，也会显示成完整路径。先写文件夹、下面再列文件名的写法，点文件名也能找到对应的文件。命令和代码不受影响。

## 1.7.4 — 2026-12-15
- 问图里的内容（比如两张图里重叠的基因）时，Claude 会先找到画这张图的数据表或脚本，直接用数据回答，不再把图片裁剪、放大，一点点去认上面的字。这样更快，也不会漏掉标签。只有找不到原始数据时，才看图回答，并会说明结果是从图上读的。
- 粘贴或拖进来的图如果就是这个工作区里生成过的图（像素尺寸完全一样），会告诉 Claude 它对应哪个文件。
- 从对话里直接把图拖到输入框，附上的是原文件本身，不再是一份副本。
- 启动更稳：1.7.1 起每次启动会把后台程序复制一份，个别情况下这一步会卡住，停在 “Starting…”。现在改为逐个文件复制，15 秒内没完成就直接从 app 内部启动。

## 1.7.3 — 2026-12-15
- 修好：Claude 查看图片时，对话里会冒出灰色气泡，写着 “[Image: original … Multiply coordinates by …]”，看起来像是你发的消息。其实那是 Claude Code 给模型的内部备注，告诉它图片缩小了多少。现在不再显示；重新打开对话时本来就不显示。

## 1.7.2 — 2026-12-15
- 补上 1.7.1 的漏洞：在用系统自带 Python 的 Mac 上（没装 conda 的电脑大多是这样），1.7.1 认不出那个找不到文件的旧后台程序，所以没关掉它，仍会显示 “No such file or directory … AppTranslocation …”。现在能认出并关掉了。万一还是关不掉，会显示一页说明，告诉你在终端里运行哪条命令。

## 1.7.1 — 2026-12-15
- 修好别人电脑上打不开（Dock 里一直跳，或显示 “No such file or directory … AppTranslocation …”）的问题。原因是：直接在下载文件夹或微信文件夹里打开 app 时，macOS 会把 app 放到一个临时位置运行，过后再删掉；而 app 的后台程序关窗后还在运行，文件却已经没了。现在每次启动前，会先把后台程序复制到 ~/Library/Application Support/Science Desk/server，从那里运行。另外，打开时如果发现还在运行的后台程序已经找不到自己的文件，会先关掉它再重新启动。app 放在哪里都能用了，不过仍建议拖进“应用程序”文件夹。

## 1.7.0 — 2026-12-15
- Settings → Usage：Plan limits 和原版一样显示两条进度条：“Current session”（每 5 小时的额度）和 “Weekly — all models”（每周额度），写出用了百分之几、还有多久重置；右上角有刷新按钮，底部显示 “Updated … ago”。上面加了 “Usage credits” 一行（显示 On / Off）。各行的位置、字号、颜色都和原版对齐。
- 左下角齿轮旁边新加了一个用量条（这一项是 Science Desk 自己加的，原版没有）：显示 5 小时额度、每周额度，在对话里时还显示这个对话的上下文已经用了多少。鼠标停上去可以看到重置时间和具体 token 数，点一下打开 Settings → Usage。快到上限时会变成橙色，再往上变成红色。
- 这些数字直接取自 Claude Code 每次回答时附带的额度信息，不读取任何账号密码。每次 Claude 回答完都会自动更新；超过 10 分钟没更新时，会用 Haiku 发一条极短的消息查询一次。这条消息不调用任何工具，不加载你的设置，也不保存成对话记录，约三千 token，一两秒就完成。
- 上下文：Claude Code 在上下文快满时会自动压缩对话，所以对话可以一直继续下去。

## 1.6.0 — 2026-12-15
- 新增 Windows 版：`Science Desk v1.6.0 Windows.zip`。解压后双击 “Science Desk.cmd” 打开，用 Edge（或 Chrome）显示成独立窗口，界面和功能都和 Mac 版一样。第一次打开会在桌面和开始菜单放一个快捷方式；没有 Python 时会提示一键安装。
- Windows 上的对应做法：快捷键用 Ctrl（界面上的 ⌘ 都显示成 Ctrl）；密钥存在 Windows 凭据管理器；删除的文件进回收站；登录 Claude Code、连接集群时弹出的是 PowerShell 窗口；conda 环境按 Windows 的目录结构识别；数据存在 %APPDATA%\Science Desk。
- 连接集群在 Windows 上同样只用 SSH 密钥登录，计算同样只在计算节点上跑；只是 Windows 自带的 SSH 不能共用连接，每条命令会单独登录一次。
- Mac 版没有功能变化，只是内部把 Mac 专用的部分集中到了一个模块里。

## 1.5.4 — 2026-12-15
- 中文输入法：打字时按回车只交给输入法确认（和备忘录等其他 Mac 应用一样），不会再把消息发出去；选好字、输入法收起后再按回车才发送。回车确认的是汉字还是拼音字母，由输入法自己的设置决定。
- 左下角齿轮菜单：和原版一样列出你账号下的全部组织（加上了 “Personal / Free plan”），勾选标记粗细一致，Documentation 右边加了 ↗。
- Settings → General：About 一栏和原版一样，有 “Check for updates” 按钮、“Last checked …” 时间、“Trouble updating?”。新版本放在下载、桌面或文稿文件夹里就能检测到；使用说明里加了 “Updating” 一节。Contact email 一行的字色和行宽也和原版一致。
- Settings → Permissions：按原版重新做。有 “All (N)” 筛选，按 Files、Connector tools、Registry writes、Local compute、Compute、Remote files、Credentials 分组；每组有 “Revoke all”，每行右边有 Global / Project / Session 标签。在这里收回的权限只记在本 app 里，Claude Science 自己的记录不会改动；收回的文件夹，Claude Code 也不能再往里写。
- Settings → Network：加上了原版那样的域名分类（Package management 等 6 类，可展开、可开关）和 “Allowed domains” 列表（可添加、删除、Clear all）。这个列表会告诉 Claude Code 哪些网站可以直接下载数据，其他网站要先问你。它是给 Claude 的指示，不是防火墙。
- Settings → Credentials：和原版一样列出 Services（AWS、GitHub、Google Cloud、文献访问、Azure、Modal、NVIDIA、OpenAlex），每个有 Connect / Disconnect；可以添加自定义密钥。密钥存在 macOS 钥匙串里，不写进任何文件；命令行登录类的服务，点 Connect 会告诉你在终端里运行哪条登录命令。
- Settings → Storage：改成原版的布局（数据位置、Disk usage、Cloud storage）。
- Settings → Usage：By session 一栏和原版一样，每行显示模型、时间、工具调用占比和彩色比例条，点开看明细；app 自己在后台跑的整理记忆、审阅这类任务不再算成单独的对话。底部加了说明框。

## 1.5.3 — 2026-12-15
把上次没对照到的地方补查完：⌘K 搜索、Files、Notebook、深色模式、docx / csv / svg / md 预览。
- 深色模式：之前很多地方把浅色写死了，深色下边框看不见、文字太暗（快捷键小框、CSV/MD 标签、Example 标签、菜单分隔线、Delete 的红色等）。现在统一换成和原版一样的深色配色；卡片和菜单的底色也和原版一致。
- ⌘K 搜索：除了标题，也会搜对话的摘要，所以 “lymph” 能找到 “Hoffman2 淋巴管内皮数据查找” 这类中文标题的对话，结果和原版一样。文件名按词匹配（“cover-letter.md” 会拆成 cover / letter / md）；完全匹配不到时，像原版一样给出 “Close matches” 和 “Browse all artifacts”。去掉了原版没有的 “Search all conversations” 一行；未命名的项目不再在输入框右边显示项目名。
- ⌘K 里打开文件：和原版一样在当前页面上弹出全屏预览，不再跳到别的对话。
- ⌘K 能搜到当前项目的全部文件（以前只搜最新的 2000 个，旧文件会漏掉）。
- 全屏预览里 docx 和 md 正文用 16px 字号、26.4px 行高、最宽 768px，和原版一样（右侧栏里仍是 14px）。
- 记忆页侧栏：About you、New category 的图标改为 20px，深色下 Add 按钮没有描边，和原版一致。
- 已对照、本来就一致的：Files 页（网格和列表）、Notebook 面板、svg 和 csv 预览、会话 ⋮ 菜单、Compute 页深色模式。

## 1.5.2 — 2026-12-15
趁 Claude Science 还能打开，又逐页对照了一遍。
- 记忆页（Customize → Memory）重做，和原版一样：左边是 About you、分类、各项目（展开后是对话和文件）；右边是笔记列表，悬停可复制、编辑、删除；顶上有搜索（结果顺序和原版一致、命中词高亮）、开关和 Clear all。可以新建分类（最多 10 个），分类可设 “Auto-recall”，打开时这类笔记会自动带进每个新对话；Claude 也能把笔记直接存进某个分类。删掉的笔记不会再冒出来。Claude Science 的原始记录一律不改。
- Specialists 页：和原版一样的筛选（All / Personal / Built-in）、搜索、“Add specialist” 菜单、图标和开关；开关表示是否在 Auto 菜单里出现；点一行可查看它的说明和指令。
- Connectors 页：现在列出你 Claude 账号里的连接器（PubMed、bioRxiv、ChEMBL、Clinical Trials 等），显示是否已连上；也列出这台 Mac 上给 Claude Code 配的连接器。
- Compute 页：字号、间距按原版重新量过；只保留一个 “Add SSH host” 按钮，表单和原版一样（选主机或手填、给 Claude 的说明、公钥/密码、高级覆盖项）；首次连学校集群可从表单里进入引导设置。
- 首页：显示 “N 个在等你 · M 个在运行” 和计算用量；运行中的项目有原版那样的三个跳动小点和计数。
- 预览：PDF 默认整页适配，和原版一样；版本切换条宽度和原版一致；右侧面板默认宽度 30%。
- 新建分类、Add SSH host 等表单的输入框聚焦效果、按钮样式和原版一致。

## 1.5.1 — 2026-12-15
继续对照 Claude Science 原版，这次主要是图片预览、批准卡片、技能和记忆。
- 图片查看器：放大超过原图尺寸时像素清晰显示，拖动不会把图拖出边界，滚轮缩放步长和原版一样；菜单里加了 “View in context”（跳回生成这张图的对话），图片打不开时显示原版的提示。
- 批准卡片：和原版逐像素一致，包括 Allow 旁边的范围选择（This call only / This conversation / This project / Global）、确认对话框、ⓘ 说明、带行号和换行标记的代码、Deny 按钮。卡片里不再提 Claude Science；你批准后，Claude Code 就能运行这一步。
- 记忆：新对话里 Claude 用和原版同名的工具保存和查找记忆（write_memory、read_memory、search_memory），范围同样分个人、项目、本对话。保存时对话里显示一行步骤，和原版一样；Claude 自己没存的，回答结束后后台照旧补存，不再在回答下面多显示一行 “Updating memory…”。
- 技能：Claude 用 search_skills 找技能、用 Skill 加载技能，步骤显示成原版的 “Load skill · 名字  loaded”、“N skills”。加载这些工具的内部步骤不再显示。
- Customize 设置对话框：尺寸、左侧导航、顶栏按钮、筛选框、搜索框、Add skill 按钮、分组标题、列表行和开关都按原版重新量过，图标改用原版的图标字体。
- 其他：步骤分组箭头不再带边框；“Your last message” 提示条、需要你处理的会话加粗、Compute 数字对齐等细节和原版一致。

## 1.5.0 — 2026-12-15
再次逐行对照 Claude Science 原版的对话显示，把找到的差别都改掉了。我拿 5 个会话（Hoffman2 淋巴管内皮数据查找、美国3D地理学习地图App、15 PIPseq、Virom、Bxy）和原版逐行比较，每一行的类型、文字和上下间距都一致。
- 正文排版：改用和原版相同的 Markdown 规则。正文里提到的项目文件名可以直接点开，提示框和表格的样式和原版一样，正文里的 HTML 按原样显示成文字。
- 后台任务的完成卡片：Claude 等后台计算、子代理或集群作业的结果时，原版会显示 “Background cell · finished”、“background cells · 2 finished” 这样的卡片，现在 Science Desk 也会显示，点开能看每一项。子代理发来的消息显示成一行。
- 步骤分组：在 Claude 等后台结果的地方断开，和原版一样。之前会把前后两组合并成一组。
- 步骤右侧的说明（如 “9 lines of output”）和失败的判断照原版规则。后台运行中的步骤显示蓝色圆环，不再写 “running in background”。
- 进度说明：Claude 工作中途写给你的进度说明（你的记录里约 7,900 条，分布在 36 个会话）现在和原版一样显示成正文，之前显示成 “Thinking” 步骤。原版不显示的普通 thinking 也不再显示。
- 间距：卡片之间的上下间距按原版规则计算，每段回复开始的地方多留 24px，进度说明和发给你的消息前后也一样。
- 颜色：灰色文字（步骤标题、右侧说明、卡片标题）换成原版的颜色值。
- 输入框：设置按钮上的蓝点和原版一样，只在会话用了远程计算（如 Hoffman2）这类非默认设置时出现；“Auto” 字样只在 Auto 打开时显示。
- 左侧栏 Compute 后面的内存数字，和原版一样超过 0.1 GB 才显示。

## 1.4.1 — 2026-12-14
修复：同一个会话在两个应用里同时进行时，Claude Science 的一轮回复被 Science Desk 的消息从中间拆开。例如 15 PIPseq 里那组 “Ran 10 commands, saved artifacts · 11 steps” 被拆成 8 步和 3 步，最后回答上面只剩后 3 步，那 8 张预览图被挤到了 Science Desk 那段回复的上面，看起来像不见了。
- 现在 Claude Science 的每一轮都完整显示，和原版一样。在它还没做完时从 Science Desk 发出的消息，放在那一轮之后，分隔线上注明 “sent while Claude Science was still working”。
- 失败步骤右侧的摘要只显示错误信息本身（例如 “This action was not run: …”），不再显示 {"error": …} 这样的原始代码，和原版一致。
- 更新后打开 App，会自动换用新版的后台服务。之前关掉窗口后旧版服务一直在后台运行，更新后看到的还是旧版，要重启电脑才生效。如果当时有分析正在进行，就先不换，下次打开 App 时再换。

## 1.4.0 — 2026-12-14
Science Desk 和 Claude Science 完全分开：所有操作都在 Science Desk 里完成，不再跳转到 Claude Science；Claude Science 关闭以后照常能用。
- 不再出现 “Open in Claude Science”。会话在 Claude Science 里停下等你处理的请求（要运行的命令、问题、用量提醒），现在直接在 Science Desk 里回答；允许后由本机的 Claude Code 接着做，在副本上做，Claude Science 的文件夹不会被改动。
- 同一个会话在两个应用里都接着做过时，回复按时间顺序交错显示，每段前面标明 “Continued in Science Desk” 或 “Continued in Claude Science”。之前 Science Desk 的回复全部排在最后，看起来像把原来的结尾换掉了。
- Claude Science 还在运行某个会话时，输入框上方会提示，避免两边同时改同一份工作。
- 右侧文件标签：原来停在最新版本的，会跟到更新的版本（之前会停在旧的 v1）；你特意切到旧版本的保持不动。
- 项目：置顶 / 取消置顶、归档 / 取消归档、删除 / 恢复都能用了（只在本应用里生效，Claude Science 的记录不变）。首页多了 “Archived” 和 “Deleted in this app” 两组。
- 文件：可以置顶 / 取消置顶；删除时，本应用生成的文件移到废纸篓，Claude Science 的文件只在本应用里隐藏。
- 文件夹：Files → This computer → Add folder… 可以添加文件夹，并设成可读写或只读。只读文件夹 Claude 改不了，相关命令会被拦下。
- Compute：可以停止正在运行的 kernel（会先确认）。作业历史同时列出本应用提交的作业和 Claude Science 的旧作业。在 New 页点左侧的 Compute，也会在右侧打开 Compute 面板。
- Specialists：可以在本应用里新建、编辑、删除自己的 specialist（Auto 菜单 → Specialist → Create new…）。
- 使用说明：齿轮菜单 → Documentation 打开应用内的使用说明，不再链接到 Claude Science 的网站。
- 不依赖 Claude Science 的安装：界面字体、图标和技能库在本机保留一份副本（不随分享包发出）；也会用你自己装的 conda 环境。
- Claude 不能改 Claude Science 的文件夹（包括会话工作文件夹和里面的 git 仓库），相关命令会被拦下。
- 会话的 Download artifacts 现在也包含本应用为这个会话生成的文件。

## 1.3.1 — 2026-12-14
修复：在 Science Desk 窗口里点 “Open in Claude Science” 没有在浏览器里打开 Claude Science，而是在应用里弹出一个没有登录的小窗口。现在会用你的默认浏览器打开那个会话，在那里批准或拒绝。

## 1.3.0 — 2026-12-14
再次逐项对照 Claude Science 原版，补齐账号、设置、项目、通知等细节，并修好几处会出错的地方。
- 账号菜单（左下角齿轮）：和原版一样显示当前登录的邮箱、所属组织和套餐（如 “你的团队 · Team plan”、“Personal · Free plan”），下面是 Settings、Documentation ↗、Sign out。
- Settings → General 照原版重做：账号（Sign out、Manage billing、组织 ID 一键复制、查看本机其他登录留下的 Claude Science 记录）、默认模型 / 子代理模型 / 审核模型、通知、许可用途、外观（字体、主题，可选跟随系统）、联系邮箱、关于（更新记录）、下载日志。默认值沿用你在 Claude Science 里的设置。
- 联系邮箱：和原版一样在设置里直接修改（Change / Set → Agree & save，Remove 立即生效），显示 Shared / Declined / Removed / Not set 四种状态。之前 Claude Science 里已同意的邮箱只显示、不会真正交给 Claude，现在会交给 Claude 使用。
- 项目：项目菜单宽度、示例项目的说明和原版一致；Project settings / New project 对话框照原版重做（尺寸、字段、按钮逐像素一致）。修好“New project”只显示一句提示、以及新建项目时报错（UnboundLocalError）的问题。刷新后停留在原来的项目里。
- 首页：和原版一样显示 “N waiting on you · 计算占用”；在 Claude Science 里等你批准的会话显示为 Needs you（之前显示成 Running），左侧列表也一样标出。
- 等你批准的会话：打开时在输入框上方显示 Claude Science 的批准卡片（要运行的命令、原因），只读；点 “Open in Claude Science” 去原版里批准或拒绝。卡片会自动更新。
- 修好：打开个别会话时页面出错，导致左侧栏停在别的项目、对话没有滚到最底部（时间格式问题）。
- 右侧 Files 面板：每个会话只列出它自己用 Claude Code 生成的文件；新会话不再显示别的会话的输出。
- 通知：会话在你离开时完成或出错，会有提示音、桌面通知和应用内提示（可在设置里分别关闭）；回答被安全过滤拦下时，自动换一个模型重试一次。
- 回到会话时显示 “Where you left off · N new”，点一下跳到你没看过的新消息。
- 提示气泡和快捷键：[ 和 ] 收起 / 展开左侧栏，⌘⇧S 听写。
- 菜单可以用方向键和回车操作；后台服务重启后，旧窗口会提示 “Reload” 而不是显示 forbidden。

## 1.2.1 — 2026-12-14
修复：发给别人后打开是一片空白。
- 原因：1.1.0 和 1.2.0 打包时漏了一个程序文件（library.py），在别的电脑上后台服务一启动就出错，窗口只能空白。在开发者自己的电脑上不会出现，因为那里已经有一个在运行的服务。
- 打包时会自动带上所有程序文件；每次打包都会用 macOS 自带的 Python、在一个空的用户目录里实际启动一遍，启动不了就不出包。
- 启动时先显示 “Starting…”；服务起不来时显示原因（例如需要安装 Python / 命令行工具、端口被占用、程序出错）、最后几行日志和 “Try again”，不再是空白窗口。
- 网页里从网上加载的三个组件（Markdown、代码高亮、HTML 清理）不再阻塞页面显示；网络慢或打不开时页面照常出来。

## 1.2.0 — 2026-12-13
应用改名为 **Science Desk**（原名 Claude Science Local / Claude Science 本地记录），并补齐了之前没对照的部分。
- 改名：应用、窗口标题、首页标题、设置向导、压缩包都换成新名字。旧版本的数据文件夹会继续使用，不用迁移。
- Customize 各页照 Claude Science 的版式重做：Permissions（Auto mode 开关、提醒框、登录节点禁止计算、记录只读、可用文件夹）、Storage（数据位置、磁盘占用、云存储）、Credentials（集群、Modal、NVIDIA、GitHub、Claude 的连接状态）、Network（代理、包镜像，会用在 Claude 的运行里）、Usage（本机 Claude Code 的 token 去向：24h / 7 天 / 30 天、环形图、按会话）、General（Claude Code 账号、组织、默认模型、审核模型、主题、字体、版本、下载日志）、Connectors（本机 Claude Code 的 MCP 连接）、Specialists。再次打开时回到上次看的那一页。
- 深色模式：Customize 对话框和所有菜单的文字颜色修好（之前深色下看不清）。
- 模型标签：有历史的会话按它用过的 effort，否则用你的默认 effort（和 Claude Science 一样，例如 “Opus 5 Max”）。
- 对话里的系统提示行（对话历史已压缩、编辑了某个技能等，带 View diff）、代码块复制按钮、回复底部时间，和原版一致。
- 已逐项对照原版确认一致：对话标题样式、右侧 Markdown 文档、PDF、zip、LaTeX 预览、Notebook 输出、工具栏按钮。

## 1.1.0 — 2026-12-13
逐页对照 Claude Science 原版核对后的界面更新。
- 对话：步骤卡片、代码高亮、等宽字体、标题与列表排版、生成文件卡片与原版一致。
- 右侧面板：标签宽度和颜色与原版一致，每个项目分别记住打开的标签；Files 文件库；Compute 面板（内存 / CPU / kernels / 磁盘 + 运行中任务）。
- Notebook 面板：照原版重做——按 agent / 环境 / kernel 分组，前 500 个代码单元，出错行高亮可展开 traceback，输出折叠，图片预览。
- 子代理列表：只列会话自己的子代理（不含后台 reviewer），按原版配色和状态标记，带数量徽标。
- 会话菜单（⋯ 或在标题栏、左侧会话上右键）：在鼠标位置弹出。Pin、Rename…、Move…、Delete 现在可用，只保存在本 App 里，不改动 Claude Science 的记录；删除后可在“显示隐藏的会话”里找回并恢复。
- 左侧栏：Pinned / Active / Today / Yesterday / This week / Older 分组。
- 新建会话页：和原版一样只有标题和底部输入框，右侧面板保留。
- 首页：标题区按钮、Example 标签与原版对齐；项目的“最近活动”时间按你最后一次提问计算（与原版相同）。
- 默认模型与 effort 跟随 Claude Science 的设置（新会话 Sonnet 5.5 Medium，每个模型单独的 effort）。

## 1.0.0 — 2026-12-12
第一个正式分享版本。
- 浏览本机 Claude Science 记录：会话、代码步骤、图、文件（多版本）、计划、子代理、记忆、集群作业；界面与 Claude Science 一致。
- 在任何会话底部用 Claude Code 接着问；新对话；模型 / effort / Auto 菜单；技能（/）。
- Compute：本机 conda 环境；Hoffman2 等 SSH 集群自动提交 Slurm 作业并取回结果；计算只在计算节点，登录节点强制拦截。
- 记忆：Claude Science 旧记忆 + 新对话自动提炼的记忆，打开会话时自动加载。
- 文件链接：跨新旧账号、按版本 / 文件 ID / 文件名查找；打不开的会说明原因。Customize → Storage → Run check 一键自检。
- 首次打开的设置向导：安装登录 Claude Code、连接集群（密码只在终端里输入）。
