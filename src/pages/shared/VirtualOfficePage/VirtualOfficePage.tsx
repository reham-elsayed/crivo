// src/pages/shared/VirtualOfficePage/VirtualOfficePage.tsx
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Hand,
  MonitorUp,
  PhoneOff,
  RotateCcw,
  UserPlus,
  Users,
  MapPin,
  ZoomIn,
  ZoomOut,
  Sparkles,
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import {
  OFFICE_ZONES,
  ONLINE_MEMBERS,
  type OfficeRole,
  type OfficeZoneId,
} from '../../../data/officeData';

interface VirtualOfficePageProps {
  role: OfficeRole;
  spaceName?: string;
  onlineCount?: number;
  officeIllustrationSrc?: string;
}

export const VirtualOfficePage: React.FC<VirtualOfficePageProps> = ({
  role,
  spaceName = 'Masar HQ',
  onlineCount = 14,
  officeIllustrationSrc,
}) => {
  const [currentZone, setCurrentZone] = useState<OfficeZoneId>('lobby');
  const [selectedPeer, setSelectedPeer] = useState<{
    id: string;
    initials: string;
    label: string;
    zone: string;
  }>({
    id: '2',
    initials: 'TG',
    label: 'Tamer gad',
    zone: 'Studio A',
  });
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [isSharingScreen, setIsSharingScreen] = useState(false);
  const [inCall, setInCall] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(1);

  const shouldReduceMotion = useReducedMotion();

  const activeZoneObj =
    OFFICE_ZONES.find((z) => z.id === currentZone) ?? OFFICE_ZONES[0];

  // Basic WASD / Arrow navigation between zones
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      const idx = OFFICE_ZONES.findIndex((z) => z.id === currentZone);
      if (e.key === 'd' || e.key === 'ArrowRight') {
        const next = OFFICE_ZONES[(idx + 1) % OFFICE_ZONES.length];
        setCurrentZone(next.id);
      } else if (e.key === 'a' || e.key === 'ArrowLeft') {
        const prev =
          OFFICE_ZONES[(idx - 1 + OFFICE_ZONES.length) % OFFICE_ZONES.length];
        setCurrentZone(prev.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentZone]);

  const handleResetView = () => {
    setCurrentZone('lobby');
    setZoomLevel(1);
  };

  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(1.35, Number((prev + 0.1).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => Math.max(0.85, Number((prev - 0.1).toFixed(2))));
  };

  const rosterContainerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.04,
      },
    },
  };

  const rosterItemVariants = {
    hidden: { opacity: 0, x: shouldReduceMotion ? 0 : -12 },
    show: { opacity: 1, x: 0 },
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Top Section Header & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-text-black text-2xl font-bold tracking-tight">
              Virtual office
            </h1>
            {role === 'super_admin' && (
              <Badge variant="status-info">Super Admin</Badge>
            )}
            {role === 'admin' && (
              <Badge variant="status-info">Space Admin</Badge>
            )}
            {role === 'mentor' && (
              <Badge variant="surface-secondary">Mentor Space</Badge>
            )}
            {role === 'guest' && (
              <Badge variant="status-warning">Guest Access</Badge>
            )}
          </div>
          <p className="text-text-secondary mt-0.5 text-sm">
            {spaceName} · walk close to someone to start talking
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={handleResetView}
            className="bg-surface-default transition-transform active:scale-95"
          >
            <RotateCcw className="mr-1.5 h-4 w-4" />
            Reset view
          </Button>

          {(role === 'admin' || role === 'mentor') && (
            <Button variant="primary" size="sm">
              <UserPlus className="mr-1.5 h-4 w-4" />
              Invite
            </Button>
          )}
        </div>
      </div>

      {/* Main Spatial Virtual Office Stage */}
      <div
        onWheel={(e) => {
          setZoomLevel((prev) => {
            const next = e.deltaY < 0 ? prev + 0.05 : prev - 0.05;
            return Math.min(1.35, Math.max(0.85, Number(next.toFixed(2))));
          });
        }}
        className="bg-surface-card relative min-h-[600px] w-full overflow-hidden rounded-xl border border-border-subtle select-none shadow-lg"
      >
        {/* Stage Zoom & Controls Overlay */}
        <div className="absolute top-5 right-40 z-20 hidden md:flex items-center gap-1 rounded-lg border border-white/10 bg-surface-inverse/85 p-1 backdrop-blur-md">
          <motion.button
            type="button"
            whileHover={shouldReduceMotion ? {} : { scale: 1.1 }}
            whileTap={shouldReduceMotion ? {} : { scale: 0.9 }}
            onClick={handleZoomIn}
            disabled={zoomLevel >= 1.35}
            aria-label="Zoom in"
            className="flex h-7 w-7 items-center justify-center rounded text-white hover:bg-white/10 disabled:opacity-40 cursor-pointer"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </motion.button>
          <span className="min-w-[42px] text-center text-[11px] font-medium text-white/80 font-mono">
            {Math.round(zoomLevel * 100)}%
          </span>
          <motion.button
            type="button"
            whileHover={shouldReduceMotion ? {} : { scale: 1.1 }}
            whileTap={shouldReduceMotion ? {} : { scale: 0.9 }}
            onClick={handleZoomOut}
            disabled={zoomLevel <= 0.85}
            aria-label="Zoom out"
            className="flex h-7 w-7 items-center justify-center rounded text-white hover:bg-white/10 disabled:opacity-40 cursor-pointer"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </motion.button>
        </div>

        {/* Background / Isometric Stage Layer */}
        <motion.div
          animate={{ scale: zoomLevel }}
          transition={
            shouldReduceMotion
              ? { duration: 0.01 }
              : { type: 'spring', stiffness: 220, damping: 24 }
          }
          className="relative flex min-h-[600px] w-full items-center justify-center origin-center"
        >
          {officeIllustrationSrc ? (
            <img
              src={officeIllustrationSrc}
              alt="Cirvo Virtual Office Isometric Map"
              className="h-full w-full object-cover opacity-95"
            />
          ) : (
            /* Clean Isometric Spatial Fallback Grid & Zone Markers */
            <div className="relative h-[520px] w-full max-w-4xl">
              <div
                aria-hidden="true"
                className="from-surface-card-linear/90 via-surface-card to-surface-card-linear/80 absolute inset-6 rounded-2xl border border-white/10 bg-gradient-to-br"
              />

              {/* Center Brand Hub ("C") with pulse ring */}
              <motion.div
                onClick={handleResetView}
                title="Click to reset view to Lobby"
                whileHover={shouldReduceMotion ? {} : { scale: 1.1 }}
                whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
                animate={shouldReduceMotion ? {} : { scale: [1, 1.04, 1] }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="bg-surface-card-linear/95 border-brand-primary/60 shadow-xl absolute top-1/2 left-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border z-10"
              >
                {!shouldReduceMotion && (
                  <motion.span
                    animate={{ opacity: [0.3, 0.7, 0.3], scale: [1, 1.12, 1] }}
                    transition={{ duration: 2.5, repeat: Infinity }}
                    className="pointer-events-none absolute -inset-2.5 rounded-full border border-brand-cyan/40"
                  />
                )}
                <span className="from-brand-purple via-brand-cyan to-brand-blue bg-gradient-to-tr bg-clip-text font-display text-4xl font-bold text-transparent select-none">
                  C
                </span>
              </motion.div>

              {/* Interactive Room / Zone Pins */}
              {OFFICE_ZONES.map((zone) => {
                const isActive = currentZone === zone.id;
                const countInZone = ONLINE_MEMBERS.filter(
                  (m) => m.zoneId === zone.id
                ).length;

                return (
                  <motion.button
                    key={zone.id}
                    type="button"
                    onClick={() => setCurrentZone(zone.id)}
                    style={{
                      left: `${zone.xPercent}%`,
                      top: `${zone.yPercent}%`,
                    }}
                    whileHover={shouldReduceMotion ? {} : { scale: 1.08 }}
                    whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
                    animate={{ scale: isActive ? 1.06 : 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 350,
                      damping: 24,
                    }}
                    className={`group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-xl border px-3.5 py-2.5 text-left transition-colors backdrop-blur-xs ${
                      isActive
                        ? 'bg-surface-default text-text-black border-brand-primary ring-brand-primary/40 shadow-xl ring-2'
                        : 'bg-surface-inverse/85 text-text-inverse border-white/15 hover:border-white/40 shadow-md'
                    }`}
                  >
                    {isActive && !shouldReduceMotion && (
                      <motion.span
                        initial={{ scale: 0.9, opacity: 0.8 }}
                        animate={{
                          scale: [1, 1.25, 1],
                          opacity: [0.6, 0.1, 0.6],
                        }}
                        transition={{
                          duration: 2.2,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        className="pointer-events-none absolute -inset-1 rounded-2xl border-2 border-brand-primary/60"
                      />
                    )}
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${zone.accentClass} ${
                          isActive ? 'animate-pulse' : ''
                        }`}
                      />
                      <span className="text-xs font-semibold">{zone.name}</span>
                    </div>
                    <div
                      className={`mt-0.5 text-[11px] ${
                        isActive ? 'text-text-secondary font-medium' : 'text-white/70'
                      }`}
                    >
                      {countInZone} active · cap {zone.capacity}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Top-Left Floating Roster Card ("Online · 14") */}
        <motion.div
          initial={
            shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -16, y: -8 }
          }
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="bg-surface-inverse/90 border-white/10 shadow-xl absolute top-5 left-5 z-10 w-64 rounded-xl border p-3.5 text-text-inverse backdrop-blur-md"
        >
          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <Users className="text-brand-cyan h-4 w-4" />
              <span>Online · {onlineCount}</span>
            </div>
            <span className="text-[11px] text-white/60">
              {ONLINE_MEMBERS.length} listed
            </span>
          </div>

          <motion.ul
            variants={rosterContainerVariants}
            initial="hidden"
            animate="show"
            className="max-h-80 space-y-2 overflow-y-auto pr-0.5"
          >
            {ONLINE_MEMBERS.map((member) => {
              const isInCurrentZone = member.zoneId === currentZone;
              return (
                <motion.li key={member.id} variants={rosterItemVariants}>
                  <motion.button
                    type="button"
                    whileHover={shouldReduceMotion ? {} : { scale: 1.01, x: 2 }}
                    whileTap={shouldReduceMotion ? {} : { scale: 0.98 }}
                    onClick={() => {
                      setCurrentZone(member.zoneId);
                      setSelectedPeer({
                        id: member.id,
                        initials: member.initials,
                        label: member.name,
                        zone: member.zone,
                      });
                    }}
                    className={`relative flex w-full items-center gap-2.5 rounded-lg p-2 text-left transition-colors cursor-pointer ${
                      isInCurrentZone
                        ? 'bg-white/15 text-white ring-1 ring-white/20 shadow-xs'
                        : 'hover:bg-white/10 text-white/80'
                    }`}
                  >
                    {isInCurrentZone && (
                      <motion.span
                        layoutId="activeZoneMemberHighlight"
                        className="absolute inset-0 rounded-lg bg-brand-primary/20 border border-brand-primary/40 pointer-events-none"
                        transition={{
                          type: 'spring',
                          stiffness: 350,
                          damping: 25,
                        }}
                      />
                    )}
                    <span
                      className={`relative flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${member.avatarBgClass}`}
                    >
                      {member.initials}
                      {isInCurrentZone && (
                        <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-status-success ring-1 ring-black" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1 z-10">
                      <p className="truncate text-xs font-medium text-white">
                        {member.name}
                      </p>
                      <p className="truncate text-[11px] text-white/65">
                        {member.zone}
                      </p>
                    </div>
                  </motion.button>
                </motion.li>
              );
            })}
          </motion.ul>
        </motion.div>

        {/* Top-Right Current Location Indicator */}
        <div className="bg-surface-inverse/85 border-white/10 absolute top-5 right-5 z-10 rounded-xl border px-4 py-2.5 text-right text-text-inverse backdrop-blur-md shadow-md">
          <div className="flex items-center justify-end gap-1.5 text-[11px] text-white/70">
            <MapPin className="h-3.5 w-3.5 text-brand-cyan" />
            <span>You are in</span>
          </div>
          <AnimatePresence mode="wait">
            <motion.p
              key={activeZoneObj.id}
              initial={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: -6, filter: 'blur(2px)' }
              }
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 6, filter: 'blur(2px)' }
              }
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="font-display text-sm font-semibold text-white"
            >
              {activeZoneObj.name}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Bottom-Center Proximity Participant Tiles & Control Dock */}
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-10 flex flex-col items-center gap-3 px-4">
          <AnimatePresence mode="popLayout">
            {inCall && (
              <motion.div
                key="proximity-participant-tiles"
                initial={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.88, y: 16 }
                }
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.88, y: 16 }
                }
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                className="pointer-events-auto flex items-center gap-3"
              >
                {/* Self Tile ("MA · You") */}
                <motion.div
                  layout
                  className={`from-brand-secondary/95 to-brand-primary/95 border-white/20 shadow-xl relative flex h-24 w-38 flex-col items-center justify-center rounded-xl border bg-gradient-to-br text-white overflow-hidden transition-all ${
                    !isMuted
                      ? 'ring-2 ring-status-success shadow-[0_0_18px_rgba(15,123,84,0.45)]'
                      : ''
                  }`}
                >
                  {!isMuted && !shouldReduceMotion && (
                    <motion.span
                      animate={{ opacity: [0.3, 0.8, 0.3] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="absolute inset-0 border-2 border-status-success rounded-xl pointer-events-none"
                    />
                  )}
                  <span className="font-display text-xl font-bold tracking-wide">
                    MA
                  </span>
                  <div className="mt-1 flex items-center gap-1.5 rounded bg-black/40 px-2 py-0.5 text-[11px] font-medium backdrop-blur-xs">
                    <span>You {isMuted ? '(Muted)' : ''}</span>
                    {!isMuted && (
                      <span className="flex items-center gap-0.5">
                        <motion.span
                          animate={{ height: [4, 10, 4] }}
                          transition={{ duration: 0.5, repeat: Infinity }}
                          className="w-0.5 bg-status-success rounded-full"
                        />
                        <motion.span
                          animate={{ height: [8, 4, 10] }}
                          transition={{
                            duration: 0.6,
                            repeat: Infinity,
                            delay: 0.1,
                          }}
                          className="w-0.5 bg-status-success rounded-full"
                        />
                        <motion.span
                          animate={{ height: [5, 12, 5] }}
                          transition={{
                            duration: 0.4,
                            repeat: Infinity,
                            delay: 0.2,
                          }}
                          className="w-0.5 bg-status-success rounded-full"
                        />
                      </span>
                    )}
                  </div>
                </motion.div>

                {/* Nearby Peer Tile with Peer Switching Animation */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedPeer.id || selectedPeer.initials}
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.85, x: 12 }
                    }
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.85, x: -12 }
                    }
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="from-status-success/95 to-brand-secondary/95 border-white/20 shadow-xl relative flex h-24 w-38 flex-col items-center justify-center rounded-xl border bg-gradient-to-br text-white overflow-hidden ring-2 ring-status-success/60 shadow-[0_0_16px_rgba(15,123,84,0.3)]"
                  >
                    <span className="font-display text-xl font-bold tracking-wide">
                      {selectedPeer.initials}
                    </span>
                    <div className="mt-1 flex items-center gap-1 rounded bg-black/40 px-2 py-0.5 text-[11px] font-medium backdrop-blur-xs">
                      <span className="truncate max-w-[100px]">
                        {selectedPeer.label}
                      </span>
                      <span className="h-1.5 w-1.5 rounded-full bg-status-success animate-pulse" />
                    </div>
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Floating Media / Leave Dock */}
          <motion.div
            layout
            className="pointer-events-auto bg-surface-inverse/95 border-white/15 shadow-xl flex items-center gap-2 rounded-full border px-3.5 py-2 backdrop-blur-md"
          >
            <motion.div
              whileHover={shouldReduceMotion ? {} : { scale: 1.05 }}
              whileTap={shouldReduceMotion ? {} : { scale: 0.94 }}
            >
              <Button
                variant={inCall ? 'destructive' : 'primary'}
                size="sm"
                onClick={() => setInCall((prev) => !prev)}
                className="rounded-full px-4"
              >
                <PhoneOff className="mr-1.5 h-3.5 w-3.5" />
                {inCall ? 'Leave' : 'Join'}
              </Button>
            </motion.div>

            <motion.button
              type="button"
              whileHover={shouldReduceMotion ? {} : { scale: 1.1, y: -2 }}
              whileTap={shouldReduceMotion ? {} : { scale: 0.92 }}
              onClick={() => setIsCameraOn((prev) => !prev)}
              aria-label="Toggle camera"
              className={`flex h-9.5 w-9.5 cursor-pointer items-center justify-center rounded-full transition-colors ${
                isCameraOn
                  ? 'bg-white/10 text-white hover:bg-white/20'
                  : 'bg-status-error text-white'
              }`}
            >
              {isCameraOn ? (
                <Video className="h-4 w-4" />
              ) : (
                <VideoOff className="h-4 w-4" />
              )}
            </motion.button>

            <motion.button
              type="button"
              whileHover={shouldReduceMotion ? {} : { scale: 1.1, y: -2 }}
              whileTap={shouldReduceMotion ? {} : { scale: 0.92 }}
              onClick={() => setIsHandRaised((prev) => !prev)}
              aria-label="Raise hand"
              className={`relative flex h-9.5 w-9.5 cursor-pointer items-center justify-center rounded-full transition-colors ${
                isHandRaised
                  ? 'bg-status-warning text-text-black shadow-[0_0_12px_rgba(153,71,8,0.5)]'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Hand
                className={`h-4 w-4 ${isHandRaised ? 'animate-bounce' : ''}`}
              />
              <AnimatePresence>
                {isHandRaised && (
                  <motion.span
                    initial={{ scale: 0, y: 5 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0, y: 5 }}
                    transition={{
                      type: 'spring',
                      stiffness: 500,
                      damping: 20,
                    }}
                    className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[9px] font-bold text-status-warning shadow-sm"
                  >
                    ✋
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <motion.button
              type="button"
              whileHover={shouldReduceMotion ? {} : { scale: 1.1, y: -2 }}
              whileTap={shouldReduceMotion ? {} : { scale: 0.92 }}
              onClick={() => setIsSharingScreen((prev) => !prev)}
              aria-label="Share screen"
              className={`relative flex h-9.5 w-9.5 cursor-pointer items-center justify-center rounded-full transition-colors ${
                isSharingScreen
                  ? 'bg-brand-primary text-white shadow-[0_0_12px_rgba(79,63,227,0.5)]'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <MonitorUp className="h-4 w-4" />
              {isSharingScreen && (
                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5 rounded-full bg-brand-cyan animate-ping" />
              )}
            </motion.button>

            <motion.button
              type="button"
              whileHover={shouldReduceMotion ? {} : { scale: 1.1, y: -2 }}
              whileTap={shouldReduceMotion ? {} : { scale: 0.92 }}
              onClick={() => setIsMuted((prev) => !prev)}
              aria-label="Toggle microphone"
              className={`flex h-9.5 w-9.5 cursor-pointer items-center justify-center rounded-full transition-colors ${
                isMuted
                  ? 'bg-status-error text-white'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {isMuted ? (
                <MicOff className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </motion.button>
          </motion.div>
        </div>

        {/* Bottom-Right Controls Helper Hint */}
        <div className="bg-surface-inverse/80 border-white/10 hidden max-w-56 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed text-white/75 backdrop-blur-md md:block md:absolute md:right-5 md:bottom-5 md:z-10 shadow-md">
          <div className="flex items-center gap-1 font-semibold text-white mb-1">
            <Sparkles className="h-3.5 w-3.5 text-brand-cyan" />
            <span>Navigation</span>
          </div>
          Use <kbd className="rounded bg-white/20 px-1 py-0.5 text-[10px]">A</kbd> / <kbd className="rounded bg-white/20 px-1 py-0.5 text-[10px]">D</kbd> or arrow keys to change zones. Scroll to zoom map.
        </div>
      </div>
    </div>
  );
};
