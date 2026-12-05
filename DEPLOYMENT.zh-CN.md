# 电波钟校时：部署与维护

示例网站：[https://timestation.fyer.us.ci/](https://timestation.fyer.us.ci/)

源码仓库：[yumumao/timestation-ga](https://github.com/yumumao/timestation-ga)

本版本提供中文界面、中英文切换、BPC默认与电台记忆、设备时间优先、后台及手动网络校时、自定义HTTPS校时服务和独立恢复默认。使用方法见[README](README.md)。

## 构建环境

- Node.js与npm；仓库工作流使用Node.js 20和Ubuntu 24.04，避免新版默认运行器与已锁定的Playwright不兼容。
- Emscripten 3.1.54，并在当前终端加载其环境，确保能调用`emcc`。
- Bash环境，用于运行`src/wasm/`下的两个构建脚本。Windows可在WSL等Bash环境内完成整套构建。

在仓库根目录运行：

```bash
npm ci
npm run build
```

`npm run build`先运行WebAssembly预构建脚本，再运行Vite，生成`dist/`。请勿仅上传源码目录，或跳过首次WebAssembly编译。

完成构建后，使用`npm run dev`启动开发服务器，或使用`npm run preview`预览构建结果。默认Vite配置包含开发环境所需的跨源隔离响应头。

## 验证

安装浏览器依赖并执行检查：

```bash
npx playwright install --with-deps chromium
npx tsc --noEmit
npx vitest run --fileParallelism=false
```

浏览器测试串行运行，避免音频和对话框时序受并行负载影响。测试会使用本机浏览器及音频相关接口；人工检查信号开始和停止时应注意音量。

发布前检查中文/英文切换、设置保存和取消、BPC默认、设备时间立即可用、后台校时、手动重试，以及自定义服务恢复默认。手机屏幕下按钮与状态应保持并排，较长状态文字允许折行。

## 手动部署到Cloudflare Pages

通过Wrangler登录Cloudflare，或在当前进程环境中提供`CLOUDFLARE_API_TOKEN`和`CLOUDFLARE_ACCOUNT_ID`。不要将实际凭据写入源码、文档或Git提交。

当前站点的Pages项目名为`timestation-ga`，生产分支为`main`：

```bash
npx wrangler pages deploy dist --project-name timestation-ga --branch main
```

如果部署到自己的Cloudflare账号，请使用自己创建的Pages项目名和域名。

`public/_headers`必须随构建进入`dist/`，以提供：

```http
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

它们用于启用SharedArrayBuffer等浏览器能力。发布后检查页面、`wasm/editdistance.wasm`和`wasm/timesignal.wasm`均可访问，WASM响应类型正确，并核对上述响应头。

本站使用静态Pages与HTTP Date校时，无需新增Cloudflare Functions。自定义域名在Pages项目中绑定；Git推送不会自行创建或更改DNS记录。

## GitHub Actions

`.github/workflows/deploy.yml`在推送`main`时执行构建和测试，**不会自动部署到Cloudflare**。

需要从GitHub部署时，在仓库Actions页面手动运行工作流，并勾选`deploy`。先在仓库Actions secrets中配置：

- `CLOUDFLARE_API_TOKEN`：有目标Pages项目部署权限的令牌。
- `CLOUDFLARE_ACCOUNT_ID`：对应Cloudflare账号ID。

工作流只在构建、测试成功后部署，目标为`timestation-ga`项目的`main`分支。默认不勾选`deploy`时，仅验证构建和测试。分叉仓库如尚未启用Actions，需先在仓库中启用。

## 校时逻辑与服务要求

- 启动仅等待页面所需模块，先使用设备时间；自动网络校时在后台独立执行。
- 成功时应用估算偏移；正在发送信号时暂存，停止后应用。只影响网页和信号时间，不修改操作系统时钟。
- 失败或超时保留当前时间，并允许重试。关闭自动校时不影响手动按钮。
- 内置地址为当前站点固定的`/serverTime.*`随机路径，只读显示，不写入自定义设置。
- 自定义地址保存为`timeServerUrl`，须为完整HTTPS网址，支持成功的HEAD响应，并提供有效Date响应头。跨站需允许CORS，且公开Date，例如`Access-Control-Expose-Headers: Date`。
- 请求保留自定义网址的路径和查询参数，不携带Cookie或来源页面信息，并使用`no-store`缓存策略。可见的`Age`响应头大于0时不采用该样本。
- 留空或点击恢复默认服务，再保存设置，即回到内置服务。取消不会保存草稿。新地址用于下一次校时，正在进行的请求继续使用原地址。

## 更新与回退

发布前保留已验证版本的Git提交和Cloudflare部署记录。出现问题时，可在Pages部署记录中回退到先前成功版本，再核查源码与构建产物。

旧页面如果仍显示旧版，可关闭该站所有标签后重新打开，或强制刷新。不同域名的本地存储相互独立，切换域名后不会自动带过去原来的语言、电台和服务地址设置。

仓库只提交可公开的源码、测试与文档；本机工作日志、备份、缓存、部署回执和凭据不纳入版本控制。
