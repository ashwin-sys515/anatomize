'use client'

export function LoginHeartVideo() {
  return (
    <div className="login-heart-video" aria-label="Animated realistic human heart">
      <video
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
      >
        <source src="/heart-login.mp4" type="video/mp4" />
      </video>
      <div className="login-heart-vignette" aria-hidden="true" />
    </div>
  )
}
