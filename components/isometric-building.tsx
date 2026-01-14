"use client"

import React, { useRef, useState } from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ScrollToPlugin } from "gsap/ScrollToPlugin"
import { useGSAP } from "@gsap/react"

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)

// Floor type definition
type Floor = {
  id: number
  label: string
  units: number
  type: "lobby" | "residential" | "penthouse" | "terrace"
  color: string
}

// Floor data - varies slightly per floor for realism
const floors: Floor[] = [
  { id: 0, label: "Ground", units: 2, type: "lobby", color: "#1a1a2e" },
  { id: 1, label: "1st", units: 4, type: "residential", color: "#16213e" },
  { id: 2, label: "2nd", units: 4, type: "residential", color: "#1a1a2e" },
  { id: 3, label: "3rd", units: 4, type: "residential", color: "#16213e" },
  { id: 4, label: "4th", units: 4, type: "residential", color: "#1a1a2e" },
  { id: 5, label: "5th", units: 3, type: "residential", color: "#16213e" },
  { id: 6, label: "6th", units: 3, type: "penthouse", color: "#1a1a2e" },
  { id: 7, label: "Roof", units: 0, type: "terrace", color: "#0f0f1a" },
]

// L-shaped floor plan SVG component
const FloorPlan = ({
  floor,
  isActive,
  isVisible
}: {
  floor: Floor
  isActive: boolean
  isVisible: boolean
}) => {
  const baseColor = floor.color
  const strokeColor = isActive ? "#60a5fa" : "#334155"
  const fillOpacity = isActive ? 1 : 0.85

  return (
    <svg
      viewBox="0 0 200 160"
      className="w-full h-full"
      style={{
        filter: isActive ? "drop-shadow(0 0 20px rgba(96, 165, 250, 0.3))" : "none",
        transition: "filter 0.3s ease"
      }}
    >
      {/* Main L-shape floor plate */}
      <path
        d="M10 10 L190 10 L190 100 L110 100 L110 150 L10 150 Z"
        fill={baseColor}
        fillOpacity={fillOpacity}
        stroke={strokeColor}
        strokeWidth={isActive ? 2 : 1}
      />

      {/* Floor interior details */}
      <g stroke="#334155" strokeWidth="0.5" opacity={isVisible ? 0.6 : 0}>
        {/* Elevator/stair core */}
        <rect x="85" y="40" width="30" height="35" fill="#0a0a12" />
        <line x1="100" y1="40" x2="100" y2="75" />
        <line x1="85" y1="57" x2="115" y2="57" />

        {floor.type !== "terrace" && (
          <>
            {/* Unit divisions - main wing */}
            <line x1="60" y1="10" x2="60" y2="100" />
            <line x1="140" y1="10" x2="140" y2="100" />
            <line x1="10" y1="55" x2="85" y2="55" />
            <line x1="115" y1="55" x2="190" y2="55" />

            {/* Unit divisions - L extension */}
            <line x1="60" y1="100" x2="60" y2="150" />
            <line x1="10" y1="125" x2="110" y2="125" />

            {/* Balconies */}
            <rect x="10" y="10" width="15" height="20" fill="none" strokeDasharray="2,2" />
            <rect x="175" y="10" width="15" height="20" fill="none" strokeDasharray="2,2" />
            <rect x="10" y="130" width="15" height="20" fill="none" strokeDasharray="2,2" />

            {floor.type === "penthouse" && (
              <rect x="120" y="70" width="70" height="30" fill="#1e3a5f" fillOpacity="0.5" />
            )}
          </>
        )}

        {floor.type === "terrace" && (
          <>
            {/* Roof terrace features */}
            <circle cx="50" cy="80" r="20" fill="none" strokeDasharray="3,3" />
            <rect x="130" y="30" width="40" height="50" fill="#1e3a5f" fillOpacity="0.3" />
            <text x="140" y="60" fontSize="8" fill="#475569">MECH</text>
          </>
        )}

        {floor.type === "lobby" && (
          <>
            {/* Lobby entrance */}
            <rect x="80" y="145" width="30" height="8" fill="#1e3a5f" />
            <text x="85" y="152" fontSize="6" fill="#60a5fa">ENTRY</text>
          </>
        )}
      </g>

      {/* Floor label */}
      {isActive && (
        <text
          x="170"
          y="140"
          fontSize="12"
          fill="#60a5fa"
          fontWeight="bold"
        >
          {floor.label}
        </text>
      )}
    </svg>
  )
}

// Individual floor component with 3D positioning
const Floor = React.forwardRef<
  HTMLDivElement,
  {
    floor: Floor
    index: number
    isActive: boolean
    isVisible: boolean
    onClick: () => void
  }
>(({ floor, index, isActive, isVisible, onClick }, ref) => {
  return (
    <div
      ref={ref}
      onClick={onClick}
      className="absolute cursor-pointer transition-transform duration-200 hover:scale-[1.02]"
      style={{
        width: "600px",
        height: "480px",
        transformStyle: "preserve-3d",
        // Position all floors centered
        top: "50%",
        left: "50%",
        marginLeft: "-300px",
        marginTop: "-240px",
        opacity: 0, // Initial state, GSAP will animate
        // Initial transform - start high above and will drop down to proper Z height
        transform: `translateZ(500px)`,
      }}
    >
      {/* Floor thickness/edge */}
      <div
        className="absolute inset-0"
        style={{
          transform: "translateZ(-8px)",
          background: `linear-gradient(180deg, ${floor.color} 0%, #0a0a12 100%)`,
          borderRadius: "2px",
        }}
      />

      {/* Main floor surface */}
      <div className="absolute inset-0">
        <FloorPlan floor={floor} isActive={isActive} isVisible={isVisible} />
      </div>
    </div>
  )
})

Floor.displayName = "Floor"

// Combined Floor Navigator - Pills + Info
const FloorNavigator = ({
  floors,
  activeFloor,
  visibleFloors,
  onFloorClick,
}: {
  floors: Floor[]
  activeFloor: number | null
  visibleFloors: number[]
  onFloorClick: (index: number) => void
}) => {
  const floor = activeFloor !== null ? floors[activeFloor] : null

  return (
    <div
      className={`
        fixed left-1/2 -translate-x-1/2 z-50
        bottom-[20%] md:bottom-[20%]
        transition-all duration-500 ease-out
        max-w-[95vw] w-auto
        ${floor ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}
      `}
    >
      {/* Main container with glassmorphism */}
      <div
        className="bg-black/30 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
        style={{
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
        }}
      >
        {/* Floor Pills - Horizontal */}
        <div className="px-4 pt-4 pb-3 border-b border-white/10">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {[...floors].reverse().map((f, i) => {
              const actualIndex = floors.length - 1 - i
              const isVisible = visibleFloors.includes(actualIndex)
              const isActive = activeFloor === actualIndex

              return (
                <button
                  key={f.id}
                  onClick={() => onFloorClick(actualIndex)}
                  className={`
                    group flex items-center gap-2 px-3 py-1.5 rounded-full
                    transition-all duration-300 ease-out whitespace-nowrap flex-shrink-0
                    ${isActive
                      ? "bg-blue-500/20 border border-blue-500/50"
                      : isVisible
                        ? "bg-white/5 border border-white/10 hover:bg-white/10"
                        : "bg-white/[0.02] border border-white/5 hover:bg-white/5"
                    }
                  `}
                >
                  <div
                    className={`
                      w-1.5 h-1.5 rounded-full transition-all duration-300
                      ${isActive
                        ? "bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.6)]"
                        : isVisible
                          ? "bg-white/40"
                          : "bg-white/10"
                      }
                    `}
                  />
                  <span
                    className={`
                      text-xs font-medium transition-all duration-300
                      ${isActive
                        ? "text-blue-400"
                        : isVisible
                          ? "text-white/70"
                          : "text-white/30"
                      }
                    `}
                  >
                    {f.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Floor Details - Compact Single Row */}
        {floor && (
          <div className="px-4 py-3 md:px-5 md:py-3.5 overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-4">
              {/* Floor Number & Type Badge */}
              <div className="flex items-center gap-3 flex-shrink-0">
                <h3 className="text-xl md:text-2xl font-bold text-white">{floor.label}</h3>
                <span className={`
                  px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wider flex-shrink-0
                  ${floor.type === "penthouse"
                    ? "bg-amber-500/20 text-amber-400"
                    : floor.type === "lobby"
                      ? "bg-emerald-500/20 text-emerald-400"
                      : floor.type === "terrace"
                        ? "bg-cyan-500/20 text-cyan-400"
                        : "bg-white/10 text-white/60"
                  }
                `}>
                  {floor.type}
                </span>
              </div>

              {/* Compact Stats & CTA */}
              <div className="flex items-center gap-3 md:gap-4 flex-wrap">
                {floor.units > 0 && (
                  <>
                    {/* Units */}
                    <div className="flex items-baseline gap-1 flex-shrink-0">
                      <span className="text-white font-semibold text-sm">{floor.units}</span>
                      <span className="text-white/40 text-xs">units</span>
                    </div>

                    {/* Divider - hidden on mobile */}
                    <div className="hidden md:block w-px h-4 bg-white/10" />

                    {/* Avg Size */}
                    <div className="flex items-baseline gap-1 flex-shrink-0">
                      <span className="text-white font-semibold text-sm">
                        {floor.type === "penthouse" ? "180" : floor.type === "lobby" ? "—" : "95"}
                      </span>
                      <span className="text-white/40 text-xs">m²</span>
                    </div>

                    {/* Divider - hidden on mobile */}
                    <div className="hidden md:block w-px h-4 bg-white/10" />

                    {/* Available */}
                    <div className="flex items-baseline gap-1 flex-shrink-0">
                      <span className="text-emerald-400 font-semibold text-sm">
                        {floor.type === "penthouse" ? "1" : `${Math.max(1, floor.units - 2)}`}
                      </span>
                      <span className="text-white/40 text-xs">available</span>
                    </div>
                  </>
                )}

                {floor.type === "terrace" && (
                  <p className="text-white/50 text-xs">
                    Rooftop terrace with lounge & views
                  </p>
                )}

                {/* CTA Button */}
                <button className="px-3 md:px-4 py-1.5 md:py-2 bg-blue-500 hover:bg-blue-400 text-white font-medium text-xs rounded-lg transition-colors whitespace-nowrap flex-shrink-0 ml-auto">
                  View Plan
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Progress indicator - positioned below main card */}
      <div className="flex items-center justify-center gap-3 mt-3">
        <span className="text-white/30 text-xs">
          {visibleFloors.length} / {floors.length} floors
        </span>
        <div className="w-24 h-0.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 transition-all duration-300"
            style={{ width: `${(visibleFloors.length / floors.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  )
}

// Main component
export default function IsometricBuilding() {
  const containerRef = useRef<HTMLDivElement>(null)
  const buildingRef = useRef<HTMLDivElement>(null)
  const floorRefs = useRef<(HTMLDivElement | null)[]>([])
  const timelineRef = useRef<gsap.core.Timeline | null>(null)

  const [activeFloor, setActiveFloor] = useState<number | null>(null)
  const [visibleFloors, setVisibleFloors] = useState<number[]>([])

  useGSAP(() => {
    if (!containerRef.current || !buildingRef.current) return

    // Create master timeline
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "+=300%",
        scrub: 1,
        pin: true,
        onUpdate: (self) => {
          // Calculate which floors are visible based on progress
          const progress = self.progress
          const totalFloors = floors.length
          const floorsVisible = Math.ceil(progress * totalFloors)

          const visible = []
          for (let i = 0; i < floorsVisible; i++) {
            visible.push(i)
          }
          setVisibleFloors(visible)

          // Set active floor to the most recently revealed
          if (floorsVisible > 0) {
            setActiveFloor(floorsVisible - 1)
          } else {
            setActiveFloor(null)
          }
        }
      }
    })

    // Animate each floor in sequence
    floors.forEach((floor, index) => {
      const floorEl = floorRefs.current[index]
      if (!floorEl) return

      // Add label for this floor
      tl.addLabel(`floor-${index}`)

      // Animate floor appearing - drop from above for visibility
      const floorHeight = 30 // Height between each floor in 3D space
      tl.fromTo(
        floorEl,
        {
          opacity: 0.3,
          z: 500, // Start high above
          scale: 0.95,
        },
        {
          opacity: 1,
          z: index * floorHeight, // Drop to stacked position
          scale: 1,
          duration: 1.2,
          ease: "power2.out", // Smooth landing
        },
        `floor-${index}`
      )

      // Small pause between floors
      tl.to({}, { duration: 0.3 })
    })

    // Add final label
    tl.addLabel("complete")

    timelineRef.current = tl

    return () => {
      tl.kill()
    }
  }, [])

  // Handle floor pill click - scrub timeline to that floor
  const handleFloorClick = (index: number) => {
    if (!timelineRef.current) return

    const labelTime = timelineRef.current.labels[`floor-${index}`]
    if (labelTime !== undefined) {
      // Get ScrollTrigger instance
      const st = timelineRef.current.scrollTrigger
      if (st) {
        // Calculate scroll position for this label
        const progress = labelTime / timelineRef.current.duration()
        const scrollTo = st.start + (st.end - st.start) * progress

        // Animate scroll position
        gsap.to(window, {
          scrollTo: { y: scrollTo + 100, autoKill: false },
          duration: 1,
          ease: "power2.inOut"
        })
      }
    }

    setActiveFloor(index)
  }

  return (
    <div className="bg-[#050508] min-h-screen text-white">
      {/* Hero section */}
      <section className="h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
            The Vertex
          </h1>
          <p className="text-white/50 text-xl mb-8">
            8 floors · 24 residences · Rooftop terrace
          </p>
          <div className="flex items-center justify-center gap-2 text-white/30">
            <span>Scroll to explore</span>
            <svg
              className="w-4 h-4 animate-bounce"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </div>
      </section>

      {/* Building section */}
      <section
        ref={containerRef}
        className="h-screen relative overflow-hidden"
      >
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#050508] via-[#0a0a15] to-[#050508]" />

        {/* Grid lines for depth */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
            `,
            backgroundSize: "50px 50px",
          }}
        />

        {/* Top fade-to-blur gradient */}
        <div
          className="absolute top-0 left-0 right-0 h-32 z-10 pointer-events-none"
          style={{
            background: "linear-gradient(to bottom, rgba(5,5,8,1) 0%, rgba(5,5,8,0.8) 30%, rgba(5,5,8,0) 100%)",
            backdropFilter: "blur(8px) opacity(1)",
            WebkitBackdropFilter: "blur(8px) opacity(1)",
            maskImage: "linear-gradient(to bottom, black 0%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, black 0%, transparent 100%)",
          }}
        />

        {/* Bottom fade-to-blur gradient */}
        <div
          className="absolute bottom-0 left-0 right-0 h-32 z-10 pointer-events-none"
          style={{
            background: "linear-gradient(to top, rgba(5,5,8,1) 0%, rgba(5,5,8,0.8) 30%, rgba(5,5,8,0) 100%)",
            backdropFilter: "blur(8px) opacity(1)",
            WebkitBackdropFilter: "blur(8px) opacity(1)",
            maskImage: "linear-gradient(to top, black 0%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to top, black 0%, transparent 100%)",
          }}
        />

        {/* Isometric building container */}
        <div
          ref={buildingRef}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{
            transformStyle: "preserve-3d",
            transform: "translateX(-50%) translateY(-50%) rotateX(60deg) rotateZ(-45deg)",
            width: "800px",
            height: "1200px",
          }}
        >
          {floors.map((floor, index) => (
            <Floor
              key={floor.id}
              ref={(el) => { floorRefs.current[index] = el }}
              floor={floor}
              index={index}
              isActive={activeFloor === index}
              isVisible={visibleFloors.includes(index)}
              onClick={() => handleFloorClick(index)}
            />
          ))}
        </div>

        {/* Floor Navigator - Combined Pills + Info */}
        <FloorNavigator
          floors={floors}
          activeFloor={activeFloor}
          visibleFloors={visibleFloors}
          onFloorClick={handleFloorClick}
        />
      </section>

      {/* Closing section */}
      <section className="h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-4xl font-bold mb-4">Find Your Floor</h2>
          <p className="text-white/50 mb-8">
            Schedule a private viewing today
          </p>
          <button className="px-8 py-4 bg-white text-black font-medium rounded-full hover:bg-white/90 transition-colors">
            Book a Tour
          </button>
        </div>
      </section>
    </div>
  )
}
