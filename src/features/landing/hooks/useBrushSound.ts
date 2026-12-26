import { onCleanup } from 'solid-js'

export function useBrushSound() {
  let ctx: AudioContext | null = null
  let gainNode: GainNode | null = null
  let filterNode: BiquadFilterNode | null = null
  let sourceNode: AudioBufferSourceNode | null = null
  let muted = false

  const ensureAudio = () => {
    if (typeof window === 'undefined' || muted) return null
    if (!ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AudioCtx) return null
      ctx = new AudioCtx()

      // Generate 2 seconds of soft paper-grain noise buffer
      const bufferSize = ctx.sampleRate * 2
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      let lastOut = 0
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1
        data[i] = (lastOut + 0.04 * white) / 1.04
        lastOut = data[i]
      }

      sourceNode = ctx.createBufferSource()
      sourceNode.buffer = buffer
      sourceNode.loop = true

      filterNode = ctx.createBiquadFilter()
      filterNode.type = 'bandpass'
      filterNode.frequency.value = 1200
      filterNode.Q.value = 0.85

      gainNode = ctx.createGain()
      gainNode.gain.value = 0

      sourceNode.connect(filterNode)
      filterNode.connect(gainNode)
      gainNode.connect(ctx.destination)
      sourceNode.start()
    }

    if (ctx.state === 'suspended') {
      void ctx.resume()
    }
    return ctx
  }

  const startStroke = () => {
    const audio = ensureAudio()
    if (!audio || !gainNode || muted) return
    gainNode.gain.setTargetAtTime(0.08, audio.currentTime, 0.025)
  }

  const updateStroke = (speed: number) => {
    if (!ctx || !gainNode || !filterNode || muted) return
    const norm = Math.min(1, speed / 32)
    gainNode.gain.setTargetAtTime(0.04 + norm * 0.11, ctx.currentTime, 0.03)
    filterNode.frequency.setTargetAtTime(900 + norm * 1600, ctx.currentTime, 0.04)
  }

  const stopStroke = () => {
    if (!ctx || !gainNode) return
    gainNode.gain.setTargetAtTime(0, ctx.currentTime, 0.035)
  }

  const setMuted = (next: boolean) => {
    muted = next
    if (next) stopStroke()
  }

  onCleanup(() => {
    try {
      sourceNode?.stop()
      void ctx?.close()
    } catch {
      // ignore cleanup errors
    }
  })

  return { startStroke, updateStroke, stopStroke, setMuted }
}
