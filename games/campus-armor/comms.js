const scripts = {
  repeat: ['校园广播', '十七点零五分，南门封闭。十七点零五分，南门封闭。', 5.97],
  flank: ['指挥员', '西侧路口又来了两辆。转炮塔，别让它们绕到背后！', 4.59],
  west: ['指挥员', '广播又重复了。大礼堂前，沿东西大道向西，赶往西操场！', 5.75],
  turn: ['指挥员', '前方路口向北，绕过回廊。注意拦截！', 3.27],
  rescue: ['指挥员', '进入西操场，清除敌车。蓝色双箭头是自己人，靠近停车，接收记录。', 8.23],
  escort: ['指挥员', '记录到手。护送灰狼返回维修区，替它清路！', 4.39],
  crossing: ['指挥员', '灰狼要过路口了。前方有车，掩护它！', 4.15],
  repair: ['指挥员', '灰狼受损！靠近它，停车抢修！', 2.99],
  'gate-link': ['指挥员', '灰狼安全了。向东回到梧桐道，转向南门，突破封锁！', 5.07],
  avenue: ['指挥员', '沿梧桐道向南，清掉前方两辆封锁车！', 3.55],
  approach: ['指挥员', '南门前，驶入黄色对接区。停车二十秒，上传结束记录。', 6.23],
  docked: ['指挥员', '对接成功。保持停车，转动炮塔，守住后方！', 4.47],
  lost: ['指挥员', '上传暂停。回到对接区，停车续传！', 4.11],
  incoming: ['指挥员', '第二辆从后面来了！守住！', 2.67],
  count: ['校园广播', '三，二，一。', 2.77],
  clear: ['校园广播', '十七点零六分。演习结束，南门开放。', 4.25],
  home: ['指挥员', '总算走过这一分钟了。辛苦，收车吧。', 4.31],
}
export function comms(el, track) {
  let remaining = 0,
    paused = false,
    next,
    blocked = false
  function stop() {
    track?.pause()
    remaining = 0
    el.hidden = true
    next = null
    paused = blocked = false
  }
  function resume() {
    paused = false
    if (remaining > 0 && track.paused && !track.ended)
      track.play().catch(() => {
        blocked = true
      })
  }
  function play(name, after) {
    stop()
    if (!name) return
    const [speaker, text, duration] = scripts[name]
    remaining = duration
    next = after
    el.textContent = speaker + '　' + text
    el.hidden = false
    // Reuse the media element unlocked by the opening briefing.
    track.src = './games/campus-armor/assets/audio/' + name + '.mp3'
    track.volume = 0.95
    resume()
  }
  function tick(dt) {
    if (paused || !remaining) return
    remaining -= dt
    if (remaining <= 0) play(next)
  }
  return {
    get active() {
      return remaining > 0
    },
    play,
    tick,
    stop,
    resume,
    retry() {
      if (blocked && !paused) resume()
    },
    pause() {
      paused = true
      track?.pause()
    },
  }
}
