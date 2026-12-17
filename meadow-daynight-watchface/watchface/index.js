import { createWidget, widget, align, prop, show_level, event, anim_status } from '@zos/ui'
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

function isDayHour(hour) {
  return hour >= 6 && hour < 18
}

WatchFace({
  onInit() {
    this.time = new Time()
    this.battery = new Battery()
    this.step = new Step()
    this.heartRate = new HeartRate()
  },

  build() {
    let manualOverride = null
    let lastAutoDay = isDayHour(this.time.getHours())

    const getEffectiveIsDay = () => {
      const autoDay = isDayHour(this.time.getHours())
      if (autoDay !== lastAutoDay) {
        lastAutoDay = autoDay
        manualOverride = null
      }
      return manualOverride !== null ? manualOverride : autoDay
    }

    let currentIsDay = getEffectiveIsDay()
    const timeText = formatTime(this.time)
    const dateText = formatDate(this.time)

    // 1. Day/Night Anime Background (normal mode only)
    const bgWidget = createWidget(widget.IMG, {
      x: 0,
      y: 0,
      w: 466,
      h: 466,
      src: currentIsDay ? 'bg_day.png' : 'bg_night.png',
      show_level: show_level.ONLY_NORMAL
    })

    // 1b. Day Butterflies & Night Fireflies (IMG_ANIM overlays over the meadow)
    const bflAnim = createWidget(widget.IMG_ANIM, {
      x: 42,
      y: 215,
      w: 120,
      h: 150,
      anim_path: 'anim',
      anim_prefix: 'bfl',
      anim_ext: 'png',
      anim_fps: 8,
      anim_size: 8,
      repeat_count: 0,
      anim_status: anim_status.START,
      show_level: show_level.ONLY_NORMAL
    })
    bflAnim.setProperty(prop.VISIBLE, currentIsDay)

    const bfrAnim = createWidget(widget.IMG_ANIM, {
      x: 304,
      y: 210,
      w: 120,
      h: 150,
      anim_path: 'anim',
      anim_prefix: 'bfr',
      anim_ext: 'png',
      anim_fps: 8,
      anim_size: 8,
      repeat_count: 0,
      anim_status: anim_status.START,
      show_level: show_level.ONLY_NORMAL
    })
    bfrAnim.setProperty(prop.VISIBLE, currentIsDay)

    const fflAnim = createWidget(widget.IMG_ANIM, {
      x: 42,
      y: 215,
      w: 120,
      h: 150,
      anim_path: 'anim',
      anim_prefix: 'ffl',
      anim_ext: 'png',
      anim_fps: 8,
      anim_size: 8,
      repeat_count: 0,
      anim_status: anim_status.START,
      show_level: show_level.ONLY_NORMAL
    })
    fflAnim.setProperty(prop.VISIBLE, !currentIsDay)

    const ffrAnim = createWidget(widget.IMG_ANIM, {
      x: 304,
      y: 210,
      w: 120,
      h: 150,
      anim_path: 'anim',
      anim_prefix: 'ffr',
      anim_ext: 'png',
      anim_fps: 8,
      anim_size: 8,
      repeat_count: 0,
      anim_status: anim_status.START,
      show_level: show_level.ONLY_NORMAL
    })
    ffrAnim.setProperty(prop.VISIBLE, !currentIsDay)

    // Subtle translucent backdrop for crisp readability in Day mode
    const topPill = createWidget(widget.FILL_RECT, {
      x: 93,
      y: 36,
      w: 280,
      h: 108,
      radius: 26,
      color: 0x000000,
      alpha: currentIsDay ? 75 : 40,
      show_level: show_level.ONLY_NORMAL
    })

    const statsPill = createWidget(widget.FILL_RECT, {
      x: 68,
      y: 148,
      w: 330,
      h: 34,
      radius: 17,
      color: 0x000000,
      alpha: currentIsDay ? 95 : 70,
      show_level: show_level.ONLY_NORMAL
    })

    // 2. Digital Time (Normal mode)
    const timeWidget = createWidget(widget.TEXT, {
      x: 63,
      y: 40,
      w: 340,
      h: 74,
      color: 0xffffff,
      text_size: 70,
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
      y: 112,
      w: 300,
      h: 28,
      color: currentIsDay ? 0xfef08a : 0x7ef9ff,
      text_size: 20,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
      text: dateText,
      show_level: show_level.ONLY_NORMAL
    })

    // 4. Stats Row right below Date: Battery | Steps | Heart Rate (bottom meadow left open)
    const batWidget = createWidget(widget.TEXT, {
      x: 78,
      y: 150,
      w: 102,
      h: 30,
      color: 0x4ade80,
      text_size: 18,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
      text: `BAT ${this.battery.getCurrent()}%`,
      show_level: show_level.ONLY_NORMAL
    })

    const stepWidget = createWidget(widget.TEXT, {
      x: 182,
      y: 150,
      w: 102,
      h: 30,
      color: 0x38bdf8,
      text_size: 18,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
      text: `${this.step.getCurrent()} ST`,
      show_level: show_level.ONLY_NORMAL
    })

    const initialHr = this.heartRate.getCurrent() || this.heartRate.getLast() || '--'
    const hrWidget = createWidget(widget.TEXT, {
      x: 286,
      y: 150,
      w: 102,
      h: 30,
      color: 0xfb7185,
      text_size: 18,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
      text: `${initialHr} BPM`,
      show_level: show_level.ONLY_NORMAL
    })

    const applyTheme = (isDay) => {
      if (isDay === currentIsDay) return
      currentIsDay = isDay
      bgWidget.setProperty(prop.SRC, isDay ? 'bg_day.png' : 'bg_night.png')
      topPill.setProperty(prop.ALPHA, isDay ? 75 : 40)
      statsPill.setProperty(prop.ALPHA, isDay ? 95 : 70)
      dateWidget.setProperty(prop.COLOR, isDay ? 0xfef08a : 0x7ef9ff)
      bflAnim.setProperty(prop.VISIBLE, isDay)
      bfrAnim.setProperty(prop.VISIBLE, isDay)
      fflAnim.setProperty(prop.VISIBLE, !isDay)
      ffrAnim.setProperty(prop.VISIBLE, !isDay)
    }

    const updateTime = () => {
      const nextIsDay = getEffectiveIsDay()
      applyTheme(nextIsDay)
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

    // Tap center/lower meadow to preview/toggle Day & Night mode manually
    const tapZone = createWidget(widget.FILL_RECT, {
      x: 113,
      y: 195,
      w: 240,
      h: 180,
      color: 0x000000,
      alpha: 0,
      show_level: show_level.ONLY_NORMAL
    })
    tapZone.addEventListener(event.CLICK_UP, () => {
      manualOverride = !currentIsDay
      updateTime()
    })

    // Live updates & immediate sync on wake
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
