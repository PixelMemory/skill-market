# Video Editor(视频编辑器)

> 🌐 **本文为机器辅助翻译,内容以英文原版为准。** 如有歧义请以 [English README](./README.md) 为准。
> Machine-assisted translation — the [English README](./README.md) is authoritative.

**根据脚本或文稿来编辑 *现有* 素材——剪掉口头语/静音、对齐脚本、添加字幕、拼接并渲染——面向更愿意用文字而非时间轴来剪辑的创作者、营销人员和教育工作者。** 它 *不会* 生成全新的视频。

一支三智能体团队:

- **video-lead**(经理)——确认环境,在渲染前构建一份**可审阅的剪辑决策清单(Edit Decision List)**,试渲染一小段切片,**对渲染时间设置检查点**,并对成片进行质检。
- **transcript-editor**(执行者)——转写素材,并 *根据文字* 决定如何剪辑(移除口头语/静音/磕巴重来/偏离脚本的片段,或挑选与目标脚本相符的镜次);撰写字幕;标记出没有合适镜次的脚本台词。对于**画面/旁白类编辑**(描述画面中 *正在出现* 内容的字幕),它会先将每个提到的人物/地点/物体与实际画面帧及一张参考图像进行核对,再绑定字幕,并确保每段字幕都落在同一个镜头内。
- **render-engineer**(执行者)——用 **ffmpeg/MoviePy** 执行 EDL(剪切、拼接、烧录字幕、片头/片尾/B-roll、音频归一化)。在可用时将繁琐的代码委派给 **Codex CLI**,并审查每一处 diff;否则采用原生方案兜底。

## 你需要提供什么

- `video_path` —— 源素材(绝不会在原地被修改)。
- `script_or_intent` —— 一份要对齐的目标脚本,**或**一条指令,例如 *“去掉口头语 + 静音,加字幕,剪到约 60 秒”*。
- 可选项:`edit_mode`(`transcript-cut` | `script-match`)、`captions`、`compute_budget`、`use_codex`。

## 你会得到什么

- 一份**剪辑决策清单(Edit Decision List)**(JSON 格式)——确定性、**可供人工审阅**的剪辑清单(保留/剪掉的片段及其原因)。渲染结果是该清单加源素材的纯函数。
- 一个与成片时间对齐的**字幕文件**(SRT/VTT)。
- **渲染好的视频**,外加一份**变更日志**(剪掉了哪些内容;以及任何未被覆盖到的脚本台词)。

## 兼容性

| 平台 | 状态 | 已测试 | 备注 |
|---|---|---|---|
| Claude Code | supported(支持) | ☐ 暂未测试 | 需要 **ffmpeg** 以及一条转写途径(本地 whisper 或某个 API)。真实渲染受限于你的媒体文件与工具,因此未在内部跑通。Codex CLI 可选。 |
| GPT | unsupported(不支持) | ☐ 不适用 | 自定义 GPT 无法运行 ffmpeg/MoviePy、转写本地媒体、试渲染,也无法产出可复现的渲染产物。 |

### 所需工具

- **shell** + **代码执行**——运行 ffmpeg/转写/MoviePy(以及在存在时运行 Codex CLI)。
- **读/写/编辑文件**——转写稿、EDL、字幕、渲染脚本、配置。

外部依赖:**ffmpeg**(渲染必需)以及一条**转写**途径——本地 `whisper` 或某个转写 API。可选:用于委派繁琐渲染代码的 **Codex CLI**。

## 安装

```bash
npx skillmarket install video-editor
# or from a local checkout:
node cli/bin/skill-market.js install packs/video-editor /your/project --local
```

将三个智能体安装到 `.claude/agents/`。

## 试用

> Use the video-lead subagent. video_path: ./raw/interview-take.mp4. script_or_intent: "remove filler and long pauses, add burned-in captions, cut to ~60s". use_codex: auto.

video-lead 会进行转写、构建剪辑清单,并**在花时间渲染之前把 EDL 展示给你审批**。

## 边界情况与已知限制

- **没有 ffmpeg**:它仍会为你产出 EDL + 字幕以便你在别处渲染,但无法在此处渲染。
- **没有转写工具**:请自行提供转写稿,否则它会停下——它不会去猜测内容文字。
- **素材无法覆盖脚本**(`script-match`):你会得到最优的部分剪辑,并把每一句未被覆盖的台词标记出来——绝不会用无关素材来糊弄。
- **生成不在范围内**:它编辑的是真实素材;不会凭空造出镜头(那是 Sora/Runway 的领域)。
- **真实执行受环境限制**:其设计、EDL 流程与渲染时间检查点均已构建并验证,但端到端的渲染需要你的媒体文件 + ffmpeg/whisper——因此在那次运行之前平台标记为 `tested: false`(一段 30–60 秒的片段即可将其翻转为已验证)。
