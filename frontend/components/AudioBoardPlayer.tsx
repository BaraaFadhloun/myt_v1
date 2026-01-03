"use client"

import type Plyr from "plyr"
import { useEffect, useImperativeHandle, useRef, forwardRef, useState } from "react"
import type { ReactNode } from "react"
import "plyr/dist/plyr.css"
import "@/styles/plyr-purple-theme.css"
import "@/styles/plyr-top-controls.css"

interface AudioBoardPlayerProps {
  audioSrc?: string
  onPlayStateChange?: (isPlaying: boolean) => void
  children?: ReactNode
}

export interface VideoPlayerRef {
  play: () => void
  pause: () => void
  toggle: () => void
  isPlaying: () => boolean
}

const DEFAULT_AUDIO_SRC = "/audio/husky1.mp3"

const AudioBoardPlayer = forwardRef<VideoPlayerRef, AudioBoardPlayerProps>(
  ({ onPlayStateChange, audioSrc = DEFAULT_AUDIO_SRC, children }, ref) => {
    const videoRef = useRef<HTMLVideoElement>(null)
    const playerRef = useRef<Plyr | null>(null)
    const [controlsVisible, setControlsVisible] = useState(true)
    const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    const clearHideTimer = () => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current)
        hideTimerRef.current = null
      }
    }

    const scheduleHide = (delay = 1800) => {
      clearHideTimer()
      hideTimerRef.current = window.setTimeout(() => {
        if (playerRef.current?.playing) {
          setControlsVisible(false)
        }
      }, delay)
    }

    useImperativeHandle(ref, () => ({
      play: () => {
        playerRef.current?.play()
      },
      pause: () => {
        playerRef.current?.pause()
      },
      toggle: () => {
        if (!playerRef.current) return
        if (playerRef.current.playing) {
          playerRef.current.pause()
        } else {
          playerRef.current.play()
        }
      },
      isPlaying: () => {
        return playerRef.current ? playerRef.current.playing : false
      },
    }))

    useEffect(() => {
      if (!videoRef.current) return

      let active = true

      const setupPlayer = async () => {
        const { default: PlyrModule } = await import("plyr")

        if (!active || !videoRef.current) return

        const player = new PlyrModule(videoRef.current, {
          controls: ["play", "current-time", "progress", "duration", "mute", "volume", "settings", "fullscreen"],
          settings: ["captions", "quality", "speed"],
          resetOnEnd: false,
          displayDuration: true,
          hideControls: false,
          clickToPlay: true,
          disableContextMenu: false,
          keyboard: { focused: false, global: false },
        })

        playerRef.current = player

        player.on("play", () => {
          onPlayStateChange?.(true)
          setControlsVisible(true)
          scheduleHide(1800)
        })

        player.on("pause", () => {
          clearHideTimer()
          setControlsVisible(true)
          onPlayStateChange?.(false)
        })
      }

      void setupPlayer()

      return () => {
        active = false
        if (playerRef.current) {
          playerRef.current.destroy()
          playerRef.current = null
        }
        clearHideTimer()
      }
    }, [onPlayStateChange])

    return (
      <div
        className={`plyr-container whiteboard-player ${controlsVisible ? "" : "controls-hidden"}`}
        onMouseEnter={() => {
          setControlsVisible(true)
          clearHideTimer()
        }}
        onMouseLeave={() => {
          scheduleHide(500)
        }}
      >
        <div className="whiteboard-surface" />
        {children ? <div className="whiteboard-content">{children}</div> : null}
        <video
          ref={videoRef}
          className="plyr-react plyr"
          playsInline
          controls
          style={{ width: "100%", height: "100%" }}
        >
          <source src={audioSrc} type="video/mp4" />
        </video>
      </div>
    )
  },
)

AudioBoardPlayer.displayName = "AudioBoardPlayer"

export default AudioBoardPlayer
