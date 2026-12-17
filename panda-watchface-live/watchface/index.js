import { createWidget, widget, align, prop, show_level, anim_status } from '@zos/ui'
import { Time, Battery, Step, HeartRate } from '@zos/sensor'

const WEEKDAYS_VI = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']

function pad2(n) {
  return n < 10 ? `0${n}` : `${n}`
}

function formatTime(time) {
  return `${pad2(time.getHours())}:${pad2(time.getMinutes())}`
}

function formatDate(time) {
  const wd = WEEKDAYS_VI[time.getDay()] || ''
  return `${wd} · ${pad2(time.getDate())}/${pad2(time.getMonth())}`
}

WatchFace({
  onInit() {
    this.time = new Time()
    this.battery = new Battery()
    this.step = new Step()
    this.heartRate = new HeartRate()
  },

  build() {
    const timeText = formatTime(this.time)
    const dateText = formatDate(this.time)

    // 1. Static Panda AMOLED Background (proven low-RAM base)
    createWidget(widget.IMG, {
      x: 0,
      y: 0,
      w: 466,
      h: 466,
      src: 'bg.png',
      show_level: show_level.ONLY_NORMAL
    })

    // 1b. Lightweight Animated Overlays (equalizer + left/right fireflies)
    createWidget(widget.IMG_ANIM, {
      x: 198,
      y: 152,
      w: 70,
      h: 24,
      anim_path: 'anim',
      anim_prefix: 'eq',
      anim_ext: 'png',
      anim_fps: 8,
      anim_size: 8,
      repeat_count: 0,
      anim_status: anim_status.START,
      show_level: show_level.ONLY_NORMAL
    })

    createWidget(widget.IMG_ANIM, {
      x: 55,
      y: 180,
      w: 110,
      h: 180,
      anim_path: 'anim',
      anim_prefix: 'ffl',
      anim_ext: 'png',
      anim_fps: 8,
      anim_size: 8,
      repeat_count: 0,
      anim_status: anim_status.START,
      show_level: show_level.ONLY_NORMAL
    })

    createWidget(widget.IMG_ANIM, {
      x: 305,
      y: 175,
      w: 110,
      h: 180,
      anim_path: 'anim',
      anim_prefix: 'ffr',
      anim_ext: 'png',
      anim_fps: 8,
      anim_size: 8,
      repeat_count: 0,
      anim_status: anim_status.START,
      show_level: show_level.ONLY_NORMAL
    })

    // 2. Digital Time (Normal mode)
    const timeWidget = createWidget(widget.TEXT, {
      x: 63,
      y: 42,
      w: 340,
      h: 82,
      color: 0xffffff,
      text_size: 72,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
      text: timeText,
      show_level: show_level.ONLY_NORMAL
    })

    // 2b. Digital Time (Always-On Display - dim white on black)
    const aodTimeWidget = createWidget(widget.TEXT, {
      x: 63,
      y: 185,
      w: 340,
      h: 90,
      color: 0x9ca3af,
      text_size: 72,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
      text: timeText,
      show_level: show_level.ONLY_AOD
    })

    // 3. Date & Weekday
    const dateWidget = createWidget(widget.TEXT, {
      x: 83,
      y: 120,
      w: 300,
      h: 32,
      color: 0x7ef9ff,
      text_size: 22,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
      text: dateText,
      show_level: show_level.ONLY_NORMAL
    })

    // 4. Bottom Stats Row: Battery | Steps | Heart Rate
    const batWidget = createWidget(widget.TEXT, {
      x: 70,
      y: 382,
      w: 105,
      h: 32,
      color: 0x4ade80,
      text_size: 19,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
      text: `BAT ${this.battery.getCurrent()}%`,
      show_level: show_level.ONLY_NORMAL
    })

    const stepWidget = createWidget(widget.TEXT, {
      x: 180,
      y: 382,
      w: 106,
      h: 32,
      color: 0x38bdf8,
      text_size: 19,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
      text: `${this.step.getCurrent()} ST`,
      show_level: show_level.ONLY_NORMAL
    })

    const initialHr = this.heartRate.getCurrent() || this.heartRate.getLast() || '--'
    const hrWidget = createWidget(widget.TEXT, {
      x: 291,
      y: 382,
      w: 105,
      h: 32,
      color: 0xfb7185,
      text_size: 19,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
      text: `${initialHr} BPM`,
      show_level: show_level.ONLY_NORMAL
    })

    const updateTime = () => {
      const nextTime = formatTime(this.time)
      timeWidget.setProperty(prop.TEXT, nextTime)
      aodTimeWidget.setProperty(prop.TEXT, nextTime)
      dateWidget.setProperty(prop.TEXT, formatDate(this.time))
    }

    const updateBattery = () => {
      batWidget.setProperty(prop.TEXT, `BAT ${this.battery.getCurrent()}%`)
    }

    const updateStep = () => {
      stepWidget.setProperty(prop.TEXT, `${this.step.getCurrent()} ST`)
    }

    const updateHr = () => {
      const hr = this.heartRate.getCurrent() || this.heartRate.getLast() || '--'
      hrWidget.setProperty(prop.TEXT, `${hr} BPM`)
    }

    // Live updates & immediate sync when waking up / returning to watchface
    this.time.onPerMinute(updateTime)

    createWidget(widget.WIDGET_DELEGATE, {
      resume_call: () => {
        updateTime()
        updateBattery()
        updateStep()
        updateHr()
      }
    })

    this._onBatteryChange = updateBattery
    this.battery.onChange(this._onBatteryChange)

    this._onStepChange = updateStep
    this.step.onChange(this._onStepChange)

    this._onHrChange = updateHr
    this.heartRate.onCurrentChange(this._onHrChange)
  },

  onDestroy() {
    if (this._onBatteryChange) this.battery.offChange(this._onBatteryChange)
    if (this._onStepChange) this.step.offChange(this._onStepChange)
    if (this._onHrChange) this.heartRate.offCurrentChange(this._onHrChange)
  }
})
