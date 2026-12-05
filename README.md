<h1 align="center">电波钟校时 · Time Station Emulator</h1>

<p align="center">
  <img src="timestation.svg" alt="Time Station Emulator标志" width="128" height="128">
</p>

<p align="center">
  <a href="https://timestation.fyer.us.ci/">在线体验</a> ·
  <a href="DEPLOYMENT.zh-CN.md">部署与维护说明</a> ·
  <a href="LICENSE">MIT许可证</a>
</p>

通过手机、平板等设备的音频输出，模拟电波授时信号，为兼容的电波钟和电波表校时。适合在难以接收授时电台信号时尝试使用，无需安装应用或注册账号。

**示例网站：[https://timestation.fyer.us.ci/](https://timestation.fyer.us.ci/)**

本版本在原项目基础上增加了中文界面、语言切换、电台记忆、设备时间优先、后台及手动网络校时、自定义校时服务等功能。

## 本版本新增功能

| 功能 | 使用方式与行为 |
| --- | --- |
| 中文界面与中英文切换 | 首次访问默认中文，右上角可切换English/中文；自动记住语言选择，切换语言不会中断信号发送。 |
| 默认BPC与电台记忆 | 没有有效历史设置时默认BPC；更换电台后点击保存设置，下次恢复上次选择。已有有效选择会保留。 |
| 设备时间优先 | 页面所需模块加载完成后即可使用设备时间，不再等待网络校时完成；首次资源下载仍受网络速度影响。 |
| 后台网络校时 | 默认在后台执行。成功后校准网页显示与信号使用的时间；失败时保留设备时间或上次成功结果，不影响继续使用。 |
| 手动网络校时 | 点击网络校时按钮即可重试或重新校准；关闭自动网络校时后仍可手动使用。 |
| 紧凑的校时状态 | 按钮在前、状态文字在后；空间足够时放在CST等时区说明后方，窄屏自动换行。后台校时和失败状态会提示不影响使用。 |
| 发送过程中保持时间连续 | 正在发送信号时暂存新的校时结果，停止发送后再应用，避免发送中途改变时间。 |
| 自定义校时服务 | 在高级选项中填写自定义HTTPS网址；地址单独保存，内置服务地址固定只读。 |
| 独立恢复默认服务 | 点击恢复默认服务并保存，即可重新使用内置服务，不会重置语言、电台或其他设置。 |

设置保存在当前浏览器的本地存储中，不会跨浏览器、设备或不同域名同步。清除站点数据会清除偏好；浏览器无法使用本地存储时，设置仅在当前页面内保留。界面语言与日期格式可以分别设置。

## 原有功能

- 支持模拟BPC、DCF77、JJY、MSF和WWVB五种授时电台，JJY可选择40kHz或60kHz。
- 支持手动设置发送时间偏移，范围为前后各不足24小时。
- 支持DCF77、MSF和WWVB的夏令时信息，以及MSF和WWVB的DUT1参数。
- 信号生成在浏览器中运行，使用Lit、TypeScript、WebAssembly和Web Audio；站点部署在Cloudflare Pages。

## 快速开始

1. 打开[示例网站](https://timestation.fyer.us.ci/)。默认中文、BPC；需要英文时点击右上角English。
2. 打开左上角菜单中的设置，选择钟表支持的授时电台，按需调整日期格式和时间偏移，然后点击保存设置。取消不会保存修改。
3. 将钟表切换到手动接收或强制校时模式。具体操作请查看钟表说明书，多电台设备还需确认电台和时区设置。
4. 将手机或平板的内置扬声器靠近钟表天线所在位置，点击开始，并根据接收情况调整位置和音量。
5. 保持设备和钟表相对静止，等待钟表完成接收，然后点击停止。收波效果与设备、摆放和环境有关，可能需要数分钟或多次尝试。

> **听力提示：不要将耳朵贴近扬声器，也不要仅凭听不见声音判断音量是否安全。**生成的信号可能不易被听见，但高音量仍可能损伤听力。请通过屏幕音量指示观察和调整。

高级选项中的可听声音用于观察或试听信号，开启后不能用于给钟表正常校时。

## 网络校时如何工作

页面首先使用设备时间；开启自动网络校时时，同时在后台向时间服务发起请求。设备时间是否准确，取决于设备自身的时钟与系统自动对时情况。

网络校时通过HTTP响应中的`Date`时间信息估算偏移，仅校准本网页显示和发送信号使用的时间，**不会修改设备的系统时钟**。它不直接连接NTP服务器，精度也受服务端时间和网络往返延迟影响。

| 状态 | 当前行为 |
| --- | --- |
| 使用设备时间 | 可以直接使用；也可点击网络校时。 |
| 后台校时中 | 保留当前时间，不阻塞使用。 |
| 已网络校时 | 已将成功获取的校准结果应用到网页。 |
| 校时完成，停止发送后应用 | 正在发送信号，结果暂存，停止后应用。 |
| 校时失败 | 保留设备时间或上次成功结果，可再次点击网络校时。 |

自动网络校时开关位于设置→高级选项，保存后控制下次打开页面时是否自动执行；手动按钮始终可用，但校时进行中或等待停止后应用时不会重复启动任务。

### 自定义校时服务

进入**设置→高级选项→网络校时服务**：

1. 内置服务为本站的固定地址，界面只读显示，不可编辑。
2. 在自定义HTTPS网址中填写自己的服务地址，留空则使用内置服务。
3. 点击保存设置。新地址在下一次手动校时或下次打开时的自动校时中使用，正在进行的校时不受影响。
4. 要切回内置服务，点击恢复默认服务，再保存设置；如果点击取消，则保留原来的已保存地址。

自定义服务必须符合以下要求：

- 使用完整的`https://`网址，不包含用户名、密码或`#`片段。
- 支持`HEAD`请求，并在成功响应中返回有效的`Date`响应头。
- 跨站服务需要允许CORS，并允许浏览器读取`Date`响应头。例如服务端可返回：

```http
Access-Control-Allow-Origin: *
Access-Control-Expose-Headers: Date
Cache-Control: no-store
```

也可将允许的来源限定为`https://timestation.fyer.us.ci`。客户端会保留自定义网址的路径和查询参数，请求时不携带Cookie或来源页面信息。

普通NTP服务器地址，以及只有JSON时间字段、没有可读取`Date`响应头的接口，不能直接使用。自定义服务不可用时保留当前时间，不影响继续使用；可手动恢复内置服务后重试。

**两个恢复按钮的区别：**设置顶部的恢复默认会重置全部设置，包括语言和电台；网络校时服务区域的恢复默认服务只清空自定义校时地址，且需要保存设置才生效。

## 设备与浏览器要求

浏览器需要支持WebAssembly、AudioWorklet和SharedArrayBuffer等功能，音频设备需要支持至少44.1kHz的PCM采样率。站点须通过HTTPS或本地开发环境访问，并提供跨源隔离所需的响应头。

优先尝试手机或平板的内置扬声器。不同浏览器和音频硬件的表现可能不同；页面能正常运行，不代表所有钟表都能成功接收。蓝牙音频和会抑制高频成分的音频设备可能影响效果。

## 工作原理

项目生成经过调制的音频波形，利用音频输出电路产生的高频谐波及近距离电磁泄漏，模拟钟表可识别的授时信号。它不是通过网络、蓝牙或手机定位直接向钟表写入时间。

由于依赖音频硬件和线路产生的信号，传输距离很短，扬声器与钟表天线的位置十分重要。改变设备、位置或音量，可能改变接收效果。

## 本地构建与Cloudflare部署

准备Node.js、npm、Emscripten，以及可执行Bash脚本的环境，并确保`emcc`可用。在项目根目录执行：

```bash
npm ci
npm run build
```

构建脚本先编译WebAssembly模块，再生成前端资源，输出目录为`dist`。完成构建后，可运行`npm run dev`进行本地开发。Windows环境与完整部署步骤见[部署与维护说明](DEPLOYMENT.zh-CN.md)。

使用已授权的Cloudflare账号，将构建产物上传到Pages：

```bash
npx wrangler pages deploy dist --project-name timestation-ga --branch main
```

`public/_headers`会随构建复制到输出目录，部署时需要保留以下响应头：

```http
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

本版本的校时使用静态站点的HTTP响应时间，无需新增Cloudflare Functions。账号凭据仅用于部署环境，不要写入前端代码或README。

## 项目来源与许可证

本版本源码：[yumumao/timestation-ga](https://github.com/yumumao/timestation-ga)。

本版本基于[gagabba/timestation-ga](https://github.com/gagabba/timestation-ga)，原始项目为[kangtastic/timestation](https://github.com/kangtastic/timestation)。保留原项目的开源许可与资源署名。

- `src/shared/casefoldingmap.ts`派生自Unicode Consortium发布的[CaseFolding数据](https://unicode.org/Public/UCD/latest/ucd/CaseFolding.txt)，遵循[Unicode许可证](https://unicode.org/license.txt)。
- `src/shared/icons.ts`中的图标来自[ionicons v5.0.0](https://ionic.io/ionicons/)和[Flagpack](https://flagpack.xyz/)，遵循各自的MIT许可。
- 其余文件遵循[MIT许可证](LICENSE)。
