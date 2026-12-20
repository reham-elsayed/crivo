import React, { useState } from 'react';
import {
  Clock,
  MapPin,
  User,
  Video,
  Play,
  Calendar,
  Sparkles,
  ArrowRight,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Clock4,
  ExternalLink,
  BookOpen,
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import {
  STUDENT_NEXT_SESSION,
  STUDENT_KPIS,
  STUDENT_TODAY_SESSIONS,
  STUDENT_RECORDINGS,
  STUDENT_ATTENDANCE_SUMMARY,
  type StudentRecording,
} from '../../data/studentData';

export const StudentHomePage: React.FC = () => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'schedule' | 'recordings' | 'attendance'>('schedule');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [joinedRoom, setJoinedRoom] = useState<boolean>(false);

  // Filter recordings
  const filteredRecordings = STUDENT_RECORDINGS.filter((rec: StudentRecording) => {
    const matchesSearch =
      rec.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.mentor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesTag = selectedTag === 'all' || rec.tags.includes(selectedTag);
    return matchesSearch && matchesTag;
  });

  const allTags = ['all', ...Array.from(new Set(STUDENT_RECORDINGS.flatMap((r) => r.tags)))];

  const handleSimulateRefresh = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 600);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner / Welcome & Next Session Card */}
      <div className="relative overflow-hidden rounded-2xl border border-border-subtle bg-surface-card bg-gradient-to-br from-surface-card via-surface-card to-surface-card-linear p-6 sm:p-8 text-text-primary shadow-xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-surface-primary/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-surface-primary/20 text-text-primary border border-surface-primary/30">
              <Sparkles className="w-3.5 h-3.5 text-status-warning" />
              <span>Next session in {STUDENT_NEXT_SESSION.startsIn}</span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary font-heading">
                {STUDENT_NEXT_SESSION.cohort}
              </h1>
              <p className="text-sm sm:text-base text-text-secondary mt-1">
                Scheduled today from {STUDENT_NEXT_SESSION.timeRange} · {STUDENT_NEXT_SESSION.gracePeriod}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-text-secondary">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-text-muted" />
                <span>{STUDENT_NEXT_SESSION.location}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <User className="w-4 h-4 text-text-muted" />
                <span>Mentor: {STUDENT_NEXT_SESSION.mentor}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-text-muted" />
                <span className="text-status-success font-medium">Ready to enter</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              size="md"
              className="bg-surface-default/40 border-border-subtle hover:bg-surface-elevated text-text-primary"
              onClick={handleSimulateRefresh}
              isLoading={isLoading}
            >
              Session details
            </Button>
            <Button
              variant="primary"
              size="md"
              className="shadow-lg shadow-surface-primary/20 flex items-center gap-2"
              onClick={() => setJoinedRoom(!joinedRoom)}
            >
              <Video className="w-4 h-4" />
              {joinedRoom ? 'In Studio A (Joined)' : `Enter ${STUDENT_NEXT_SESSION.roomName}`}
            </Button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STUDENT_KPIS.map((kpi) => (
          <Card key={kpi.id} variant="default" className="p-4 sm:p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-text-secondary uppercase tracking-wider">
                  {kpi.label}
                </span>
                {kpi.badge && (
                  <Badge variant={kpi.badge.variant}>
                    {kpi.badge.text}
                  </Badge>
                )}
              </div>
              <div className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-text-primary font-heading">
                {kpi.value}
              </div>
            </div>
            <div className="mt-3 text-xs text-text-muted flex items-center gap-1.5">
              <span>{kpi.subtext}</span>
            </div>
          </Card>
        ))}
      </div>

      {/* Interactive Tabs Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('schedule')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
              activeTab === 'schedule'
                ? 'bg-surface-elevated text-text-primary font-semibold shadow-sm'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface-default'
            }`}
          >
            Schedule & Sessions
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('recordings')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
              activeTab === 'recordings'
                ? 'bg-surface-elevated text-text-primary font-semibold shadow-sm'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface-default'
            }`}
          >
            Recordings & Lectures
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('attendance')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
              activeTab === 'attendance'
                ? 'bg-surface-elevated text-text-primary font-semibold shadow-sm'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface-default'
            }`}
          >
            Attendance History
          </button>
        </div>

        {activeTab === 'recordings' && (
          <div className="w-full sm:w-64">
            <Input
              placeholder="Search recordings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="w-4 h-4 text-text-muted" />}
            />
          </div>
        )}
      </div>

      {/* Tab 1: Schedule & Sessions */}
      {activeTab === 'schedule' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Card variant="default">
              <CardHeader className="pb-3 border-b border-border-subtle flex flex-row items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-text-primary">Upcoming & Recent Sessions</h3>
                  <p className="text-xs text-text-secondary mt-0.5">Frontend cohort curriculum track</p>
                </div>
                <Badge variant="surface-secondary">
                  {STUDENT_TODAY_SESSIONS.length} sessions
                </Badge>
              </CardHeader>
              <CardContent className="divide-y divide-border-subtle pt-2">
                {STUDENT_TODAY_SESSIONS.map((session) => (
                  <div
                    key={session.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-surface-elevated text-text-primary shrink-0 mt-0.5">
                        <Calendar className="w-4 h-4 text-text-secondary group-hover:text-text-primary transition-colors" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-semibold text-text-primary">{session.title}</h4>
                          {session.status === 'upcoming' && (
                            <Badge variant="status-info">
                              Upcoming
                            </Badge>
                          )}
                          {session.attendanceStatus === 'present' && (
                            <Badge variant="status-success">
                              Present
                            </Badge>
                          )}
                          {session.attendanceStatus === 'late' && (
                            <Badge variant="status-warning">
                              Late
                            </Badge>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-text-secondary">
                          <span>{session.date}</span>
                          <span>•</span>
                          <span>{session.time}</span>
                          <span>•</span>
                          <span>{session.location}</span>
                          <span>•</span>
                          <span>{session.mentor}</span>
                        </div>
                      </div>
                    </div>

                    <div className="sm:self-center shrink-0">
                      {session.status === 'upcoming' ? (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => setJoinedRoom(true)}
                          className="w-full sm:w-auto"
                        >
                          Join Session
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setActiveTab('recordings')}
                          className="w-full sm:w-auto"
                        >
                          Watch Recording
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Quick Resource & Cohort Info sidebar */}
          <div className="space-y-4">
            <Card variant="default">
              <CardHeader className="pb-3 border-b border-border-subtle">
                <h3 className="text-sm font-semibold text-text-primary">Cohort Information</h3>
              </CardHeader>
              <CardContent className="space-y-4 text-xs pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Track</span>
                  <span className="font-medium text-text-primary">Full-Stack Frontend</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Lead Mentor</span>
                  <span className="font-medium text-text-primary">Omar Haddad</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Schedule</span>
                  <span className="font-medium text-text-primary">Mon, Wed, Fri (6–10 PM)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Primary Studio</span>
                  <span className="font-medium text-text-primary">Studio A</span>
                </div>
                <div className="pt-2 border-t border-border-subtle">
                  <Button variant="ghost" size="sm" className="w-full justify-between text-xs px-2">
                    <span>Cohort Syllabus & Notes</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card variant="default">
              <CardHeader className="pb-3 border-b border-border-subtle">
                <h3 className="text-sm font-semibold text-text-primary">Next Project Milestone</h3>
              </CardHeader>
              <CardContent className="space-y-3 pt-3">
                <div className="p-3 rounded-lg bg-surface-elevated border border-border-subtle">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-text-primary">Sprint 2: Dashboard</span>
                    <Badge variant="status-warning">
                      Due Tomorrow
                    </Badge>
                  </div>
                  <p className="text-xs text-text-secondary mt-1">
                    Complete TypeScript interfaces, mock data, and responsive layout primitives.
                  </p>
                </div>
                <Button variant="outline" size="sm" className="w-full text-xs">
                  Submit Project Link
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Tab 2: Recordings & Lectures */}
      {activeTab === 'recordings' && (
        <div className="space-y-4">
          {/* Tag Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-text-muted flex items-center gap-1 mr-1">
              <Filter className="w-3 h-3" /> Filters:
            </span>
            {allTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`px-3 py-1 rounded-full text-xs transition-colors ${
                  selectedTag === tag
                    ? 'bg-surface-primary text-text-primary font-medium'
                    : 'bg-surface-elevated text-text-secondary hover:text-text-primary'
                }`}
              >
                {tag === 'all' ? 'All Topics' : tag}
              </button>
            ))}
          </div>

          {filteredRecordings.length === 0 ? (
            <Card variant="default" className="py-12 text-center">
              <Video className="w-10 h-10 text-text-muted mx-auto mb-2 opacity-50" />
              <h4 className="text-sm font-semibold text-text-primary">No recordings found</h4>
              <p className="text-xs text-text-secondary mt-1">
                Try adjusting your search query or topic filter.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedTag('all');
                }}
              >
                Clear filters
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredRecordings.map((recording) => (
                <Card
                  key={recording.id}
                  variant="default"
                  className="overflow-hidden flex flex-col justify-between hover:border-border-focused transition-all"
                >
                  <div className="relative aspect-video bg-surface-elevated flex items-center justify-center border-b border-border-subtle group cursor-pointer">
                    <div className="w-12 h-12 rounded-full bg-surface-card/80 border border-border-subtle flex items-center justify-center text-text-primary shadow-lg group-hover:scale-110 transition-transform">
                      <Play className="w-5 h-5 ml-0.5 text-text-primary fill-text-primary" />
                    </div>
                    <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded text-[10px] font-semibold bg-surface-card/90 text-text-primary border border-border-subtle">
                      {recording.duration}
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-xs text-text-muted mb-1 flex items-center justify-between">
                        <span>{recording.date}</span>
                        <span>{recording.mentor}</span>
                      </div>
                      <h4 className="text-sm font-semibold text-text-primary line-clamp-2 leading-snug">
                        {recording.title}
                      </h4>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {recording.tags.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded text-[10px] bg-surface-elevated text-text-secondary border border-border-subtle"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-border-subtle flex items-center justify-between">
                      <Button variant="ghost" size="sm" className="text-xs px-2">
                        <BookOpen className="w-3.5 h-3.5 mr-1.5" /> Notes
                      </Button>
                      <Button variant="primary" size="sm" className="text-xs">
                        Watch <ArrowRight className="w-3.5 h-3.5 ml-1" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Attendance History */}
      {activeTab === 'attendance' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card variant="default" className="lg:col-span-1 p-5">
            <h3 className="text-base font-semibold text-text-primary">Attendance Breakdown</h3>
            <p className="text-xs text-text-secondary mt-0.5">Overall semester standing</p>

            <div className="mt-6 flex flex-col items-center justify-center">
              <div className="relative w-36 h-36 rounded-full border-8 border-status-success/20 flex items-center justify-center">
                <div className="text-center">
                  <span className="text-3xl font-extrabold text-text-primary font-heading">
                    {STUDENT_ATTENDANCE_SUMMARY.rate}%
                  </span>
                  <span className="block text-[10px] text-text-muted uppercase tracking-wider mt-0.5">
                    Attendance
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              <div className="flex items-center justify-between text-xs p-2 rounded-lg bg-surface-elevated">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-status-success" />
                  <span className="text-text-primary">On Time</span>
                </div>
                <span className="font-semibold text-text-primary">
                  {STUDENT_ATTENDANCE_SUMMARY.presentCount} sessions
                </span>
              </div>
              <div className="flex items-center justify-between text-xs p-2 rounded-lg bg-surface-elevated">
                <div className="flex items-center gap-2">
                  <Clock4 className="w-4 h-4 text-status-warning" />
                  <span className="text-text-primary">Late arrivals</span>
                </div>
                <span className="font-semibold text-text-primary">
                  {STUDENT_ATTENDANCE_SUMMARY.lateCount} sessions
                </span>
              </div>
              <div className="flex items-center justify-between text-xs p-2 rounded-lg bg-surface-elevated">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-status-error" />
                  <span className="text-text-primary">Unexcused Absences</span>
                </div>
                <span className="font-semibold text-text-primary">
                  {STUDENT_ATTENDANCE_SUMMARY.absentCount} session
                </span>
              </div>
            </div>
          </Card>

          <Card variant="default" className="lg:col-span-2">
            <CardHeader className="pb-3 border-b border-border-subtle flex flex-row items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-text-primary">Attendance Policy & Grace Time</h3>
                <p className="text-xs text-text-secondary mt-0.5">Studio rules and punctuality records</p>
              </div>
              <Badge variant="status-success">
                Standing: Excellent
              </Badge>
            </CardHeader>
            <CardContent className="space-y-4 pt-4 text-xs">
              <div className="p-3 rounded-lg bg-surface-elevated border border-border-subtle">
                <h4 className="font-semibold text-text-primary">Studio Grace Period (10 Minutes)</h4>
                <p className="text-text-secondary mt-1 leading-relaxed">
                  Sessions commence promptly at 6:00 PM. Check-ins up to 6:10 PM are marked as on-time. Check-ins
                  between 6:11 PM and 6:30 PM are logged as late. Beyond 6:30 PM requires mentor override.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-surface-elevated border border-border-subtle">
                <h4 className="font-semibold text-text-primary">Excused Absence Process</h4>
                <p className="text-text-secondary mt-1 leading-relaxed">
                  If you anticipate missing a session, please submit an absence notice via the portal at least 4 hours
                  in advance to protect your completion certification eligibility.
                </p>
              </div>

              <div className="pt-2 flex justify-end">
                <Button variant="outline" size="sm">
                  Request Absence Notice
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default StudentHomePage;
