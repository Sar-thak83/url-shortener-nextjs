import Image from 'next/image'

export default function Chain() {
  return (
    <div
      className="chain" aria-hidden="true"
      onPointerMove={({ currentTarget, clientX, clientY, pointerType }) => {
        if (pointerType !== 'mouse') return
        const box = currentTarget.getBoundingClientRect()
        currentTarget.style.setProperty('--yaw', ((clientX - box.left) / box.width * 28 - 14) + 'deg')
        currentTarget.style.setProperty('--pitch', (12 - (clientY - box.top) / box.height * 24) + 'deg')
      }}
      onPointerLeave={({ currentTarget }) => {
        currentTarget.style.removeProperty('--yaw')
        currentTarget.style.removeProperty('--pitch')
      }}
    >
      <svg viewBox="0 0 600 150" fill="none">
        <path d="M20 62 C105 -18 146 172 300 75 S480 145 580 88" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 5"/>
        {[ [20,62], [580,88] ].map(([cx,cy]) =>
          <circle key={cx} cx={cx} cy={cy} r="5" stroke="currentColor" strokeWidth="2" fill="var(--card)"/>
        )}
      </svg>
      <Image src="/chain.webp" alt="" width={210} height={160} unoptimized priority />
    </div>
  )
}
