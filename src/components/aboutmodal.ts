import { t } from "@shared/i18n";
import { html } from "lit";
import { customElement, query, queryAll } from "lit/decorators.js";

import BaseElement from "@shared/element";
import { svgIcons } from "@shared/icons";
import { classMap } from "lit/directives/class-map.js";

const kTransitionMs = 500 as const;

@customElement("about-modal")
export class AboutModal extends BaseElement {
  @query("about-modal dialog", true)
  private accessor dialog!: HTMLDialogElement;

  @queryAll("about-modal input")
  private accessor inputs!: NodeListOf<HTMLInputElement>;

  @queryAll("about-modal .collapse-content")
  private accessor contents!: NodeListOf<HTMLDivElement>;

  private set overflowIndex(value: number) {
    clearTimeout(this.#timeoutId);
    this.#timeoutId = setTimeout(() => {
      this.#overflowIndex = value;
      this.requestUpdate();
    }, kTransitionMs);
  }

  private get overflowIndex() {
    return this.#overflowIndex;
  }

  #timeoutId?: ReturnType<typeof setTimeout>;

  #overflowIndex = -1;

  showModal() {
    this.dialog.showModal();
    this.inputs[0].scrollIntoView({ behavior: "instant" });
    this.inputs[0].checked = true;
    this.#scrollSectionsToFront();
    this.overflowIndex = 0;
  }

  #changeSection(event: Event) {
    const input = event.target as HTMLInputElement;
    this.#scrollSectionsToFront();
    this.overflowIndex = [...this.inputs].indexOf(input);
  }

  #scrollSectionsToFront() {
    this.contents.forEach((content) =>
      content.scroll({ top: 0, left: 0, behavior: "instant" }),
    );
  }

  protected render() {
    const overflowY = [
      classMap({
        "[@media(min-height:600px)]:overflow-y-auto": this.overflowIndex === 0,
      }),
      classMap({
        "[@media(min-height:600px)]:overflow-y-auto": this.overflowIndex === 1,
      }),
      classMap({
        "[@media(min-height:600px)]:overflow-y-auto": this.overflowIndex === 2,
      }),
      classMap({
        "[@media(min-height:600px)]:overflow-y-auto": this.overflowIndex === 3,
      }),
    ];

    return html`
      <dialog class="modal">
        <div
          class="modal-box flex max-h-[calc(100dvh-2rem)] w-[90%] max-w-[calc(100dvw-2rem)] flex-col gap-4"
        >
          <form class="flex items-center" method="dialog">
            <h3 class="grow text-xl font-bold sm:text-2xl">
              ${t("About", "关于")}
            </h3>

            <!-- Invisible dummy button takes autofocus when modal is opened -->
            <button></button>

            <button class="btn btn-circle btn-ghost btn-sm p-0">
              <span class="size-6 sm:size-8">${svgIcons.close}</span>
            </button>
          </form>

          <div class="overflow-y-auto">
            <div class="join join-vertical max-w-full">
              <div class="collapse join-item collapse-arrow">
                <input
                  name="about-accordion"
                  type="radio"
                  @change=${this.#changeSection}
                />
                <div class="collapse-title pl-0 text-lg font-bold">
                  ${t("Overview", "概述")}
                </div>
                <div
                  class="${overflowY[0]} collapse-content text-pretty text-sm sm:text-base [@media(min-height:600px)]:max-h-[calc(100dvh-23rem)]"
                >
                  <span class="flex flex-col gap-2">
                    <p class="font-semibold">
                      ${t(
                        html`
                          <span class="font-semibold"
                            >${t("Time Station Emulator", "电波钟校时")}</span
                          >
                          emulates radio time signal broadcasts from
                          <span class="font-semibold">BPC</span>,
                          <span class="font-semibold">DCF77</span>,
                          <span class="font-semibold">JJY</span>,
                          <span class="font-semibold">MSF</span>, and
                          <span class="font-semibold">WWVB</span>.
                        `,
                        "电波钟校时可模拟BPC、DCF77、JJY、MSF和WWVB五种授时电台的信号。",
                      )}
                    </p>
                    <p>
                      ${t(
                        html`
                          The vast majority of all radio-controlled clocks and
                          watches (often marketed as &ldquo;atomic
                          clocks&rdquo;) rely on one of these five stations.
                          However, their broadcasts are limited in geographic
                          range and notoriously prone to interference in urban
                          areas, so many such clocks end up never actually using
                          their self-setting functionality.
                        `,
                        "大多数电波钟和电波手表依赖这五种电台之一自动校时。真实电台覆盖范围有限，城市中的干扰也可能导致设备长期收不到信号。",
                      )}
                    </p>
                    <p class="font-semibold">
                      ${t(
                        html`
                          <span class="font-semibold"
                            >${t("Time Station Emulator", "电波钟校时")}</span
                          >
                          may allow setting such clocks when/where a suitable
                          signal is not otherwise available.
                        `,
                        "在无法接收到合适授时信号的地方，可以尝试使用本工具为电波钟或手表校时。",
                      )}
                    </p>
                  </span>
                </div>
              </div>

              <div class="collapse join-item collapse-arrow">
                <input
                  name="about-accordion"
                  type="radio"
                  @change=${this.#changeSection}
                />
                <div class="collapse-title pl-0 text-lg font-bold">
                  ${t("Quick Start", "快速上手")}
                </div>
                <div
                  class="${overflowY[1]} collapse-content text-pretty text-sm sm:text-base [@media(min-height:600px)]:max-h-[calc(100dvh-23rem)]"
                >
                  <span class="flex flex-col gap-2">
                    <p class="font-semibold">
                      ${t(
                        html`
                          <span class="font-semibold"
                            >${t("Time Station Emulator", "电波钟校时")}</span
                          >
                          works best with a
                          <span class="font-semibold">built-in speaker</span> of
                          a <span class="font-semibold">phone or tablet</span>.
                        `,
                        "建议使用手机或平板的内置扬声器，通常效果最好。",
                      )}
                    </p>
                    <ul class="list-decimal pl-6">
                      <li>
                        <span class="flex flex-col gap-2">
                          <p class="font-semibold">
                            ${t(
                              html`
                                <span class="font-semibold">
                                  Choose emulator settings.
                                </span>
                              `,
                              "选择模拟器设置。",
                            )}
                          </p>
                          <p>
                            ${t(
                              html`
                                The most important setting is which time station
                                to emulate. Certain settings are only available
                                for certain stations.
                              `,
                              "最重要的是选择设备支持的授时电台。部分设置只对特定电台有效。",
                            )}
                          </p>
                          <p>
                            ${t(
                              html`
                                Clocks (or watches) that support more than one
                                station may prefer one of them over the others.
                              `,
                              "支持多个电台的钟表，可能对其中某个电台的信号更容易接收。",
                            )}
                          </p>
                        </span>
                      </li>
                      <li class="pt-2">
                        <span class="flex flex-col gap-2">
                          <p class="font-semibold">
                            ${t(
                              html`
                                <span class="font-semibold">
                                  Choose any clock settings and place the clock
                                  into sync mode.
                                </span>
                              `,
                              "设置钟表，并让它进入手动收波或同步模式。",
                            )}
                          </p>
                          <p>
                            ${t(
                              html`
                                If your clock has them, try to choose station
                                and/or time zone settings that make sense for
                                your location.
                              `,
                              "如果钟表允许选择电台或时区，请按设备支持情况及所在地进行设置。",
                            )}
                          </p>
                          <p>
                            ${t(
                              html`
                                Most clocks provide a way to force a
                                synchronization attempt. You will probably have
                                to navigate menus and/or press physical buttons.
                              `,
                              "大多数钟表都支持手动触发收波，通常需要操作菜单或按实体按钮；具体方法请查设备说明。",
                            )}
                          </p>
                        </span>
                      </li>
                      <li class="pt-2">
                        <span class="flex flex-col gap-2">
                          <p class="font-semibold">
                            ${t(
                              html`
                                <span class="font-semibold">
                                  Position the speaker as close as possible to
                                  the clock&rsquo;s antenna.
                                </span>
                              `,
                              "将扬声器尽量靠近钟表的天线。",
                            )}
                          </p>
                          <p>
                            ${t(
                              html`
                                The transmission range is quite short, so
                                positioning is crucial. Some experimentation
                                will probably be required, especially if
                                you&rsquo;re unsure where the antenna is.
                              `,
                              "模拟信号的作用距离很短，摆放位置很重要。如果不清楚天线位置，可以尝试不同方向和位置。",
                            )}
                          </p>
                          <p>
                            ${t(
                              html`
                                The volume should be set so that the clock picks
                                up the cleanest signal. Usually, this occurs at
                                or near the maximum possible volume.
                              `,
                              "将音量调到钟表能稳定接收的位置；原项目建议通常接近最大音量。调整时请遵守下方听力保护提示。",
                            )}
                          </p>
                          <div
                            class="alert alert-warning grid-flow-col items-start text-start"
                            role="alert"
                          >
                            <span class="size-6 sm:size-8">
                              ${svgIcons.warning}
                            </span>
                            <span class="flex min-w-0 flex-col gap-2">
                              <p class="font-semibold">
                                ${t(
                                  html`
                                    <span class="font-bold">
                                      DO NOT PLACE YOUR EARS NEAR THE SPEAKER TO
                                      DETERMINE VOLUME.
                                    </span>
                                  `,
                                  "不要把耳朵贴近扬声器来判断音量。",
                                )}
                              </p>
                              <p>
                                ${t(
                                  html`Use a visual volume indicator instead.`,
                                  "请看设备屏幕上的音量指示。",
                                )}
                              </p>
                              <p>
                                ${t(
                                  html`
                                    The generated waveform has full dynamic
                                    range, but is pitched high enough to be
                                    difficult to perceive.
                                  `,
                                  "生成的波形具有较大动态范围，频率很高，人耳可能难以察觉。",
                                )}
                              </p>
                              <p class="font-semibold">
                                ${t(
                                  html`
                                    <span class="font-bold">
                                      Even if you &ldquo;can&rsquo;t hear
                                      anything&rdquo;,
                                    </span>
                                    many common devices are capable of playing
                                    it back loud enough to potentially cause
                                    <span class="font-bold">
                                      permanent hearing damage!
                                    </span>
                                  `,
                                  "即使听不到声音，设备发出的高强度声波也可能造成永久性听力损伤！",
                                )}
                              </p>
                            </span>
                          </div>
                        </span>
                      </li>
                      <li class="pt-2">
                        <span class="flex flex-col gap-2">
                          <p class="font-semibold">
                            ${t(
                              html`
                                <span class="font-semibold">
                                  Start transmitting and hold the speaker in
                                  position.
                                </span>
                              `,
                              "开始发射，并保持扬声器的位置。",
                            )}
                          </p>
                          <p>
                            ${t(
                              html`
                                If all goes well, the clock will set itself
                                within three minutes.
                              `,
                              "如果接收顺利，钟表通常可在三分钟内完成校时。",
                            )}
                          </p>
                        </span>
                      </li>
                    </ul>
                  </span>
                </div>
              </div>

              <div class="collapse join-item collapse-arrow">
                <input
                  name="about-accordion"
                  type="radio"
                  @change=${this.#changeSection}
                />
                <div class="collapse-title pl-0 text-lg font-bold">
                  ${t("Calculating Offsets", "计算时间偏移")}
                </div>
                <div
                  class="${overflowY[2]} collapse-content text-pretty text-sm sm:text-base [@media(min-height:600px)]:max-h-[calc(100dvh-23rem)]"
                >
                  <span class="flex flex-col gap-2">
                    <p>
                      ${t(
                        html`
                          Entering an offset changes the time encoded within the
                          transmitted signal by up to one day in either
                          direction. This is useful for correcting time zone
                          differences as well as for setting a clock (or watch)
                          a few minutes fast/slow.
                        `,
                        "时间偏移会调整信号中编码的时间，最多向前或向后偏移接近一天。可用于校正时区差异，也可让钟表快或慢几分钟。",
                      )}
                    </p>
                    <p class="font-semibold">
                      ${t(
                        html`
                          You probably
                          <span class="font-semibold">shouldn&rsquo;t</span>
                          enter an offset when using this emulator to set your
                          clock for the first time. Afterwards, the offset is
                          easily calculated as the difference between the time
                          that the clock should show and the time that the clock
                          actually shows. If these are the same, no offset is
                          needed.
                        `,
                        "第一次校时时建议先不设置偏移。成功后，用期望显示时间减去钟表实际显示时间，即可得到偏移值；两者相同就不需要偏移。",
                      )}
                    </p>
                    <p>
                      ${t(
                        html`Figuring out the offset in advance is often tricky:`,
                        "提前计算偏移时，需要注意以下因素：",
                      )}
                    </p>
                    <ul class="list-disc pl-6">
                      <li>
                        ${t(
                          html`
                            All five time stations broadcast the time relative
                            to a different time zone.
                          `,
                          "五种电台使用的授时时区不同。",
                        )}
                      </li>
                      <li>
                        ${t(
                          html`
                            <span class="font-semibold">DCF77</span> and
                            <span class="font-semibold">MSF</span> change the
                            transmitted hour value according to daylight saving
                            time.
                          `,
                          "DCF77和MSF会根据夏令时调整发送的小时值。",
                        )}
                      </li>
                      <li>
                        ${t(
                          html`
                            Many clocks apply their own offset when displaying
                            the received time, as with clocks for the North
                            American market that allow selection of a US time
                            zone (Pacific&ndash;Eastern).
                          `,
                          "不少钟表会自行调整收到的时间，例如面向北美市场的设备通常允许选择不同的美国时区。",
                        )}
                      </li>
                    </ul>
                    <p class="font-semibold">
                      ${t(
                        html`
                          Suppose you wish to set a watch from the UK that syncs
                          to
                          <span class="font-semibold">MSF</span> during a visit
                          to
                          <span class="font-semibold"
                            >Sydney, NSW, Australia</span
                          >
                          in the month of
                          <span class="font-semibold">July</span>:
                        `,
                        "例如：七月在澳大利亚悉尼，为一块接收英国MSF信号的手表校时。",
                      )}
                    </p>
                    <ul class="list-disc pl-6">
                      <li>
                        ${t(
                          html`
                            Sydney observes
                            <span class="font-semibold">AEST (UTC+10:00)</span>.
                          `,
                          "悉尼采用澳大利亚东部标准时间AEST（UTC+10:00）。",
                        )}
                      </li>
                      <li>
                        ${t(
                          html`
                            MSF in the UK transmits a
                            <span class="font-semibold">BST (UTC+01:00)</span>
                            time.
                          `,
                          "英国MSF发送英国夏令时BST（UTC+01:00）。",
                        )}
                      </li>
                      <li>
                        ${t(
                          html`
                            Sydney is 9 hours ahead of the UK, so the offset is
                            <span class="font-semibold">+09:00</span>.
                          `,
                          "悉尼比英国快9小时，因此偏移应设为+09:00。",
                        )}
                      </li>
                    </ul>
                    <p class="font-semibold">
                      ${t(
                        html`
                          However, if your visit were to occur in
                          <span class="font-semibold">January</span>:
                        `,
                        "如果改在一月前往悉尼：",
                      )}
                    </p>
                    <ul class="list-disc pl-6">
                      <li>
                        ${t(
                          html`
                            Sydney observes
                            <span class="font-semibold">AEDT (UTC+11:00)</span>.
                          `,
                          "悉尼采用澳大利亚东部夏令时AEDT（UTC+11:00）。",
                        )}
                      </li>
                      <li>
                        ${t(
                          html`
                            MSF transmits a
                            <span class="font-semibold">GMT (UTC+00:00)</span>
                            time.
                          `,
                          "MSF发送格林尼治时间GMT（UTC+00:00）。",
                        )}
                      </li>
                      <li>
                        ${t(
                          html`
                            The offset is then
                            <span class="font-semibold">+11:00</span>!
                          `,
                          "此时偏移应设为+11:00。",
                        )}
                      </li>
                    </ul>
                  </span>
                </div>
              </div>

              <div class="collapse join-item collapse-arrow">
                <input
                  name="about-accordion"
                  type="radio"
                  @change=${this.#changeSection}
                />
                <div class="collapse-title pl-0 text-lg font-bold">
                  ${t("Technical Details", "技术说明")}
                </div>
                <div
                  class="${overflowY[3]} collapse-content text-pretty text-sm sm:text-base [@media(min-height:600px)]:max-h-[calc(100dvh-23rem)]"
                >
                  <span class="flex min-w-0 flex-col gap-2">
                    <p class="font-semibold">
                      ${t(
                        html`
                          <span class="font-semibold"
                            >${t("Time Station Emulator", "电波钟校时")}</span
                          >
                          generates an audio waveform intentionally crafted to
                          create, when played back through consumer-grade audio
                          hardware, the right kind of RF noise to be mistaken
                          for a time station broadcast.
                        `,
                        "本工具生成特定音频波形，利用普通音频硬件播放时产生的射频泄漏，模拟授时电台信号。",
                      )}
                    </p>
                    <p>
                      ${t(
                        html`
                          Specifically, given a fundamental carrier frequency
                          used by a real time station, it generates and
                          modulates the highest odd-numbered subharmonic that
                          also falls below the Nyquist frequencies of common
                          playback sample rates.
                        `,
                        "针对真实电台的载波频率，程序生成并调制一个奇数次分谐波；选用的频率同时低于常见音频采样率的奈奎斯特频率。",
                      )}
                    </p>
                    <p>
                      ${t(
                        html`
                          One of the higher-frequency harmonics inevitably
                          created by any real-world DAC during playback will
                          then be the original fundamental, which should leak to
                          the environment as a short-range radio transmission
                          via the ad-hoc antenna formed by the physical wires
                          and circuit traces in the audio output path.
                        `,
                        "数模转换器在播放时产生的某个高次谐波会落在电台原始载波频率上，音频输出线路和电路走线充当临时天线，将其作为近距离射频信号泄漏出去。",
                      )}
                    </p>
                    <div
                      class="alert grid-flow-col items-start text-start"
                      role="alert"
                    >
                      <span class="size-6 sm:size-8">${svgIcons.info}</span>
                      <span class="flex min-w-0 flex-col gap-2">
                        <p class="font-semibold">
                          ${t(
                            html`
                              Because it works by exploiting this leakage,
                              <span class="font-semibold"
                                >${t(
                                  "Time Station Emulator",
                                  "电波钟校时",
                                )}</span
                              >
                              works best with a
                              <span class="font-semibold"
                                >built-in speaker</span
                              >
                              of a
                              <span class="font-semibold">phone or tablet</span
                              >.
                            `,
                            "由于依赖这种信号泄漏，手机或平板的内置扬声器通常更适合本工具。",
                          )}
                        </p>
                        <p class="font-semibold">
                          ${t(
                            html`
                              In some cases,
                              <span class="font-semibold">
                                wired headphones or earbuds
                              </span>
                              may also be suitable.
                            `,
                            "部分有线耳机也可能适用。",
                          )}
                        </p>
                        <p>
                          ${t(
                            html`
                              Higher-frequency harmonics are considered
                              artifacts beyond the range of human hearing, so
                              they are routinely suppressed by audio compression
                              algorithms and better equipment.
                            `,
                            "高次谐波通常被视为人耳听觉范围以外的失真，音频压缩算法和高品质音频设备往往会将其抑制。",
                          )}
                        </p>
                        <p>
                          ${t(
                            html`
                              Bluetooth devices and audiophile-grade equipment
                              are therefore less likely to work.
                            `,
                            "因此，蓝牙设备和高保真音频设备可能无法正常用于校时。",
                          )}
                        </p>
                      </span>
                    </div>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <form method="dialog" class="modal-backdrop">
          <!-- Invisible button closes modal when user clicks outside it. -->
          <button></button>
        </form>
      </dialog>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "about-modal": AboutModal;
  }
}
