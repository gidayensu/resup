import EmptyState from '@/components/Shared/EmptyState';
import Image from '@/components/Shared/Image';
import { StatusBanner } from '@/components/Shared/StatusBanner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Button from '@/components/ui/cms-button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import useIsUserRole from '@/hooks/useIsUserRole';
import AppLayout from '@/layouts/app-layout';
import { eventHasEnded } from '@/lib/utils';
import { BreadcrumbItem } from '@/types';
import { Candidate, VotingResultsProps } from '@/types/voting';
import { Head, router } from '@inertiajs/react';
import {
    ChevronDown,
    Clock,
    FileSpreadsheet,
    FileText,
    Info,
    LayoutPanelLeft,
    PieChart as PieChartIcon,
    Plus,
    Users2,
    VoteIcon,
    Maximize2,
    BarChart2,
    X
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    Bar,
    BarChart,
    Cell,
    LabelList,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from 'recharts';
import { Header } from '@/components/Shared/Header';
import CMSTooltip from '@/components/Shared/CMSToolTip';
import MetricCard from '@/pages/Members/components/Analytics/MetricCard';

const VIBRANT_COLORS = [
    '#8b5cf6', // violet
    '#14b8a6', // teal (replaces close indigo tone)
    '#f59e0b', // amber
    '#ec4899', // pink
    '#10b981', // emerald
    '#f97316', // orange
    '#3b82f6', // blue
    '#84cc16', // lime
    '#9ca3af', // gray
];
const GENDER_COLORS: Record<string, string> = { Male: '#3b82f6', Female: '#ec4899', Unknown: '#9ca3af' };

const groupCandidatesByCategory = (candidates: Candidate[]): Record<string, Candidate[]> => {
    return candidates.reduce(
        (acc, candidate) => {
            const category = candidate.category || 'Uncategorized';
            if (!acc[category]) acc[category] = [];
            acc[category].push(candidate);
            return acc;
        },
        {} as Record<string, Candidate[]>
    );
};

const splitFullName = (fullName: string | undefined | null): { other_names: string; family_name: string } => {
    if (!fullName) return { other_names: '', family_name: '' };
    const names = fullName.trim().split(' ');
    if (names.length === 0) return { other_names: '', family_name: '' };
    if (names.length === 1) return { other_names: names[0], family_name: '' };
    return { other_names: names[0], family_name: names.slice(1).join(' ') };
};

// ─── Status badge ─────────────────────────────────────────────────────────────


// ─── Per-category results table ───────────────────────────────────────────────

const CategoryResultsTable = ({ candidates, category, onCandidateClick }: { candidates: Candidate[], category: string, onCandidateClick: (candidate: Candidate) => void }) => {
    const isSingle = candidates.length === 1;

    if (isSingle) {
        const c = candidates[0];
        const total = c.votes_yes + c.votes_no;
        const pct = total > 0 ? ((c.votes_yes / total) * 100).toFixed(1) : '0.0';
        const { other_names, family_name } = splitFullName(c.member.member_full_name);
        return (
            <Card
                className="overflow-hidden cursor-pointer  transition-all group"
                onClick={() => onCandidateClick(c)}
            >
                <div className="flex justify-between px-4 py-3 bg-muted border-b border-border">
                    <p className="text-xs font-semibold uppercase text-muted-foreground">Candidate</p>
                    <div className="flex gap-6">
                        <p className="text-xs font-semibold uppercase text-muted-foreground min-w-[40px] text-center">Yes</p>
                        <p className="text-xs font-semibold uppercase text-muted-foreground min-w-[40px] text-center">No</p>
                        <p className="text-xs font-semibold uppercase text-muted-foreground min-w-[60px] text-center">%</p>
                    </div>
                </div>
                <div className="flex justify-between items-center px-4 py-4">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Image photo_url={c.member.photo_url} other_names={other_names} family_name={family_name} size="md" />
                            <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <Maximize2 className="text-white w-4 h-4" />
                            </div>
                        </div>
                        <div className="flex flex-col justify-center relative min-h-[40px]">
                            <p className="font-medium text-foreground transition-all duration-300 group-hover:-translate-y-2">{c.member.member_full_name}</p>
                            <p className="absolute bottom-0 left-0 text-[10px] text-purple-600 dark:text-purple-400 font-bold uppercase tracking-tighter opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-1 group-hover:translate-y-0">Click for details</p>
                        </div>
                    </div>
                    <div className="flex gap-6 items-center">
                        <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 min-w-[40px] text-center">{c.votes_yes}</p>
                        <p className="text-sm font-semibold text-red-600 dark:text-red-400 min-w-[40px] text-center">{c.votes_no}</p>
                        <div className="flex items-center gap-2">
                            <p className="text-sm text-muted-foreground min-w-[60px] text-center">{pct}%</p>
                            <BarChart2 className="w-4 h-4 text-muted-foreground/30 group-hover:text-purple-500 transition-colors" />
                        </div>
                    </div>
                </div>
                <div className="px-4 py-2 border-t border-border bg-muted/30">
                    <p className="text-xs text-muted-foreground">Total Votes: {total} &nbsp;</p>
                </div>
            </Card>
        );
    }

    const sorted = [...candidates].sort((a, b) => b.votes_yes - a.votes_yes);
    const winnerVotes = sorted[0]?.votes_yes ?? 0;
    const totalVotes = sorted.reduce((s, c) => s + c.votes_yes, 0);

    return (
        <Card className="overflow-hidden">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-border">
                    <thead className="bg-muted">
                        <tr>
                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-muted-foreground">#</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-muted-foreground">Candidate</th>
                            <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-muted-foreground">Votes</th>
                            <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-muted-foreground">Percentage</th>
                            <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-muted-foreground">Margin</th>
                            <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-muted-foreground"></th>
                        </tr>
                    </thead>
                    <tbody className="bg-card divide-y divide-border">
                        {sorted.map((c, idx) => {
                            const pct = totalVotes > 0 ? ((c.votes_yes / totalVotes) * 100).toFixed(1) : '0.0';
                            const margin = idx === 0 ? '-' : String(c.votes_yes - winnerVotes);
                            const { other_names, family_name } = splitFullName(c.member.member_full_name);
                            return (
                                <tr
                                    key={c.voting_candidate_id}
                                    className="hover:bg-muted/60 transition-colors cursor-pointer group"
                                    onClick={() => onCandidateClick(c)}
                                >
                                    <td className="px-4 py-3 text-sm font-semibold text-muted-foreground w-8">{idx + 1}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="relative">
                                                <Image photo_url={c.member.photo_url} other_names={other_names} family_name={family_name} size="md" />
                                                <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                    <Maximize2 className="text-white w-3 h-3" />
                                                </div>
                                            </div>
                                            <div className="flex flex-col justify-center relative min-h-[32px]">
                                                <span className="text-sm font-medium text-foreground transition-all duration-300 group-hover:-translate-y-1.5">{c.member.member_full_name}</span>
                                                <span className="absolute bottom-[-4px] left-0 text-[9px] text-purple-600 dark:text-purple-400 font-bold uppercase tracking-tighter opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-1 group-hover:translate-y-0">View Details</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-sm font-semibold text-foreground text-center">{c.votes_yes}</td>
                                    <td className="px-4 py-3 text-sm text-muted-foreground text-center">{pct}%</td>
                                    <td className="px-4 py-3 text-sm text-center">
                                        {margin === '-'
                                            ? <span className="text-muted-foreground">-</span>
                                            : <span className="text-red-600 dark:text-red-400">{margin}</span>
                                        }
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <BarChart2 className="w-4 h-4 ml-auto text-muted-foreground/30 group-hover:text-purple-500 transition-colors" />
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            <div className="px-4 py-2 border-t border-border bg-muted/30">
                <p className="text-xs text-muted-foreground">Total Votes: {totalVotes} &nbsp;</p>
            </div>
        </Card>
    );
};

// ─── Per-category vote distribution chart ─────────────────────────────────────

const CategoryVoteChart = ({ category, candidates }: { category: string; candidates: Candidate[] }) => {
    const [chartType, setChartType] = useState<'donut' | 'bar'>('donut');
    const isSingle = candidates.length === 1;
    const single = isSingle ? candidates[0] : null;

    const totalVotes = useMemo(() => {
        if (isSingle) return single!.votes_yes + single!.votes_no;
        return candidates.reduce((s, c) => s + c.votes_yes, 0);
    }, [candidates, isSingle, single]);

    const chartData = useMemo(() => {
        if (isSingle) {
            return [
                { name: 'Yes', value: single!.votes_yes, color: '#10b981', initials: 'Y' },
                { name: 'No', value: single!.votes_no, color: '#ef4444', initials: 'N' },
            ];
        }
        return candidates.map((c, i) => {
            const { other_names, family_name } = splitFullName(c.member.member_full_name);
            return {
                name: c.member.member_full_name,
                value: c.votes_yes,
                color: VIBRANT_COLORS[i % VIBRANT_COLORS.length],
                photo: c.member.photo_url,
                initials: (other_names?.[0] || '') + (family_name?.[0] || '')
            };
        });
    }, [candidates, isSingle, single]);

    if (totalVotes === 0) {
        return (
            <Card className="p-6">
                <CardHeader className="p-0">
                    <CardTitle>{category} - Vote Distribution</CardTitle>
                    <CardDescription>No votes for this category.</CardDescription>
                </CardHeader>
            </Card>
        );
    }

    return (
        <Card className="p-6">
            <CardHeader className="p-0 mb-6">
                <div className="flex flex-col gap-4 sm:flex-row justify-between sm:items-center">
                    <div>
                        <CardTitle>{category} - Vote Distribution</CardTitle>
                        <CardDescription>Breakdown of votes cast</CardDescription>
                    </div>
                    <Tabs value={chartType} onValueChange={(v) => setChartType(v as 'donut' | 'bar')} className="w-fit">
                        <TabsList className="bg-muted">
                            <TabsTrigger value="donut" className='text-xs'>
                                <PieChartIcon className="w-2 h-2 mr-1.5" />
                                Donut
                            </TabsTrigger>
                            <TabsTrigger value="bar" className='text-xs'>
                                <LayoutPanelLeft className="w-2 h-2 mr-1.5" />
                                Bar
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>
            </CardHeader>
            <CardContent className="p-0">
                <div className="relative h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        {chartType === 'donut' ? (
                            <PieChart>
                                <Pie
                                    data={chartData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={72}
                                    outerRadius={110}
                                    paddingAngle={3}
                                    dataKey="value"
                                    cornerRadius={6}
                                >
                                    {chartData.map((entry, index) => (
                                        <Cell key={index} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    wrapperStyle={{ zIndex: 100 }}
                                    content={({ active, payload }) => {
                                        if (active && payload?.length) {
                                            const item = payload[0].payload;
                                            return (
                                                <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-2xl ring-1 ring-black/5 animate-in fade-in zoom-in duration-200">
                                                    {!isSingle && (
                                                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-muted flex items-center justify-center border border-border">
                                                            {item.photo ? (
                                                                <img src={item.photo} alt={item.name} className="h-full w-full object-cover" />
                                                            ) : (
                                                                <span className="text-xs font-bold text-muted-foreground uppercase">{item.initials}</span>
                                                            )}
                                                        </div>
                                                    )}
                                                    <div>
                                                        <p className="text-xs font-bold text-foreground leading-tight">{item.name}</p>
                                                        <div className="mt-1 space-y-0.5">
                                                            <p className="text-[10px] text-muted-foreground">
                                                                Votes: <span className="font-bold text-foreground">{item.value.toLocaleString()}</span>
                                                            </p>
                                                            <p className="text-[10px] text-muted-foreground">
                                                                Share: <span className="font-bold text-foreground">{((item.value / totalVotes) * 100).toFixed(1)}%</span>
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        }
                                        return null;
                                    }}
                                />
                                <Legend
                                    content={({ payload }) => (
                                        <div className="flex flex-wrap justify-center gap-4 pt-4">
                                            {payload?.map((entry: any, i) => (
                                                <div key={i} className="flex items-center gap-2 text-sm">
                                                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: entry.color }} />
                                                    <span className="text-foreground">
                                                        {entry.value}: <span className="font-semibold">{chartData[i].value}</span>
                                                    </span>
                                                    <span className="text-muted-foreground">({((chartData[i].value / totalVotes) * 100).toFixed(1)}%)</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                />
                            </PieChart>
                        ) : (
                            <BarChart data={chartData} margin={{ top: 20, right: 16, left: 0, bottom: 0 }}>
                                <XAxis
                                    dataKey="name"
                                    tick={{ fontSize: 11, fill: 'currentColor' }}
                                    className="text-muted-foreground/60"
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    tick={{ fontSize: 12, fill: 'currentColor' }}
                                    className="text-muted-foreground/60"
                                    axisLine={false}
                                    tickLine={false}
                                    width={36}
                                />
                                <Tooltip
                                    cursor={{ fill: 'rgba(139,92,246,0.06)' }}
                                    wrapperStyle={{ zIndex: 100 }}
                                    content={({ active, payload }) => {
                                        if (active && payload?.length) {
                                            const item = payload[0].payload;
                                            return (
                                                <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-2xl ring-1 ring-black/5 animate-in fade-in zoom-in duration-200">
                                                    {!isSingle && (
                                                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-muted flex items-center justify-center border border-border">
                                                            {item.photo ? (
                                                                <img src={item.photo} alt={item.name} className="h-full w-full object-cover" />
                                                            ) : (
                                                                <span className="text-xs font-bold text-muted-foreground uppercase">{item.initials}</span>
                                                            )}
                                                        </div>
                                                    )}
                                                    <div>
                                                        <p className="text-xs font-bold text-foreground leading-tight">{item.name}</p>
                                                        <div className="mt-1 space-y-0.5">
                                                            <p className="text-[10px] text-muted-foreground">
                                                                Votes: <span className="font-bold text-foreground">{item.value.toLocaleString()}</span>
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        }
                                        return null;
                                    }}
                                />
                                <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={52}>
                                    {chartData.map((entry, index) => (
                                        <Cell key={index} fill={entry.color} />
                                    ))}
                                    <LabelList
                                        dataKey="value"
                                        position="top"
                                        style={{ fontSize: 11, fill: 'currentColor', fontWeight: 600 }}
                                        className="text-foreground/80"
                                    />
                                </Bar>
                            </BarChart>
                        )}
                    </ResponsiveContainer>
                    {chartType === 'donut' && (
                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-3xl font-bold text-purple-800 dark:text-foreground">{totalVotes.toLocaleString()}</span>
                            <span className="text-xs text-muted-foreground">Total Votes</span>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};
const CandidateDetailDialog = ({
    candidate,
    isOpen,
    onClose,
    allCandidatesInCategory
}: {
    candidate: Candidate | null;
    isOpen: boolean;
    onClose: () => void;
    allCandidatesInCategory: Candidate[];
}) => {
    if (!candidate) return null;

    const isSingle = allCandidatesInCategory.length === 1;
    const totalVotesInCategory = allCandidatesInCategory.reduce((acc, c) => acc + (isSingle ? (c.votes_yes + c.votes_no) : c.votes_yes), 0);

    const chartData = isSingle
        ? [
            { name: 'Yes', value: candidate.votes_yes, color: '#10b981' },
            { name: 'No', value: candidate.votes_no, color: '#ef4444' }
        ]
        : allCandidatesInCategory.map((c, i) => ({
            name: c.member.member_full_name,
            value: c.votes_yes,
            color: c.voting_candidate_id === candidate.voting_candidate_id ? '#8b5cf6' : 'var(--muted-foreground)',
            isTarget: c.voting_candidate_id === candidate.voting_candidate_id
        })).sort((a, b) => b.value - a.value);

    const percentage = totalVotesInCategory > 0
        ? ((isSingle ? candidate.votes_yes : candidate.votes_yes) / totalVotesInCategory * 100).toFixed(1)
        : '0.0';

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:min-w-3xl md:min-w-4xl p-0 overflow-hidden bg-card border-none shadow-2xl max-h-[95vh] overflow-y-auto md:overflow-hidden [&>button]:hidden">
                <div
                    role="button"
                    tabIndex={0}
                    onClick={onClose}
                    onKeyDown={(e) => e.key === 'Enter' && onClose()}
                    className="absolute right-6 top-6 z-[70] p-2.5 rounded-full bg-neutral-200 hover:bg-neutral-300 text-neutral-800 backdrop-blur-md transition-all border border-white/30 shadow-2xl cursor-pointer group"
                    aria-label="Close dialog"
                >
                    <X size={20} className="group-hover:scale-110 transition-transform" />
                </div>
                <div className="flex flex-col md:flex-row h-full md:min-h-[600px]">
                    {/* Left side: Image (Rectangular, Big) */}
                    <div className="relative w-full md:w-1/2 h-[350px] md:h-auto md:min-h-[600px] bg-neutral-900 shrink-0">
                        {candidate.member.photo_url ? (
                            <img
                                src={candidate.member.photo_url}
                                alt={candidate.member.member_full_name}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-neutral-800 text-neutral-500">
                                <Users2 size={96} strokeWidth={1} />
                            </div>
                        )}
                        {/* Gradient overlay for name - strengthened for better legibility */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/100 via-black/60 to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                            <div className="space-y-0.5 md:space-y-1 mb-2 md:mb-4">
                                <p className="text-purple-400 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] drop-shadow-md">Candidate For</p>
                                <p className="text-white/90 text-sm md:text-lg font-medium tracking-wide uppercase drop-shadow-md">{candidate.category}</p>
                            </div>
                            <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight drop-shadow-xl">{candidate.member.member_full_name}</h2>
                        </div>
                    </div>

                    {/* Right side: Zoomed Results */}
                    <div className="w-full md:w-1/2 p-6 md:p-16 flex flex-col justify-center relative bg-card">
                        <div className="mb-8 md:mb-12">
                            <div className="flex items-center gap-3 md:gap-4 mb-6 md:mb-10">
                                <div className="p-2 md:p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl md:rounded-2xl">
                                    <BarChart2 className="w-5 h-5 md:w-6 md:h-6 text-purple-600 dark:text-purple-400" />
                                </div>
                                <h3 className="text-xl md:text-2xl font-semibold text-foreground">Voting Performance</h3>
                            </div>

                            <div className="grid grid-cols-2 gap-6 md:gap-10">
                                <div className="space-y-1 md:space-y-2">
                                    <p className="text-[9px] md:text-[10px] text-muted-foreground uppercase font-bold tracking-[0.2em]">Votes Received</p>
                                    <div className="flex items-baseline gap-1 md:gap-2 whitespace-nowrap">
                                        <p className="text-3xl md:text-5xl font-bold text-foreground">{candidate.votes_yes.toLocaleString()}</p>
                                        <p className="text-xs text-muted-foreground font-medium italic">/ {totalVotesInCategory.toLocaleString()}</p>
                                    </div>
                                </div>
                                <div className="space-y-1 md:space-y-2">
                                    <p className="text-[9px] md:text-[10px] text-muted-foreground uppercase font-bold tracking-[0.2em]">Percentage Share</p>
                                    <p className="text-3xl md:text-5xl font-bold text-purple-600 dark:text-purple-400 whitespace-nowrap">{percentage}%</p>
                                </div>
                                {isSingle && (
                                    <div className="space-y-1 md:space-y-2 col-span-2 pt-4 md:pt-8 border-t border-border">
                                        <p className="text-[9px] md:text-[10px] text-muted-foreground uppercase font-bold tracking-[0.2em]">Opposition Feedback</p>
                                        <p className="text-lg md:text-xl font-medium text-red-500/80">{candidate.votes_no.toLocaleString()} "No" votes recorded</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex-1 min-h-[250px] md:min-h-[300px] w-full pt-4 md:pt-6">
                            <p className="text-[9px] md:text-[10px] text-muted-foreground uppercase font-bold tracking-[0.2em] mb-6 md:mb-10">Visual Data Distribution</p>
                            <ResponsiveContainer width="100%" height={260}>
                                {isSingle ? (
                                    <PieChart>
                                        <Pie
                                            data={chartData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={70}
                                            outerRadius={105}
                                            paddingAngle={10}
                                            dataKey="value"
                                            stroke="none"
                                        >
                                            {chartData.map((entry, index) => (
                                                <Cell key={index} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{ backgroundColor: 'var(--card)', borderRadius: '12px', border: '1px solid var(--border)', boxShadow: 'none', padding: '12px' }}
                                            itemStyle={{ color: 'var(--foreground)', fontSize: '12px' }}
                                        />
                                    </PieChart>
                                ) : (
                                    <BarChart data={chartData.slice(0, 5)} layout="vertical" margin={{ left: 10, right: 30 }}>
                                        <XAxis type="number" hide />
                                        <YAxis dataKey="name" type="category" hide />
                                        <Tooltip
                                            cursor={{ fill: 'var(--accent)', opacity: 0.15 }}
                                            content={({ active, payload }) => {
                                                if (active && payload && payload.length) {
                                                    return (
                                                        <div className="bg-card border border-border p-4 rounded-xl shadow-lg text-xs">
                                                            <p className="font-bold mb-1">{payload[0].payload.name}</p>
                                                            <p className="text-muted-foreground">Votes: <span className="text-foreground font-bold">{payload[0].value}</span></p>
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            }}
                                        />
                                        <Bar dataKey="value" radius={[0, 12, 12, 0]} barSize={44}>
                                            {chartData.slice(0, 5).map((entry: any, index) => (
                                                <Cell
                                                    key={index}
                                                    fill={entry.isTarget ? '#8b5cf6' : 'var(--muted-foreground)'}
                                                    fillOpacity={entry.isTarget ? 1 : 0.25}
                                                />
                                            ))}
                                            <LabelList
                                                dataKey="name"
                                                position="top"
                                                offset={8}
                                                style={{ fill: 'currentColor', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                                                className="fill-foreground/60"
                                            />
                                        </Bar>
                                    </BarChart>
                                )}
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

const GenderDistributionChart = ({ data }: { data: { gender: string; count: number }[] }) => {
    if (!data || data.length === 0) return null;

    const total = data.reduce((s, d) => s + d.count, 0);
    const chartData = data.map((d) => ({
        name: d.gender || 'Unknown',
        value: d.count,
        color: GENDER_COLORS[d.gender] ?? '#8b5cf6',
    }));

    return (
        <Card className="p-6">
            <CardHeader className="p-0 mb-2">
                <CardTitle>Gender Distribution</CardTitle>
                <CardDescription>{total.toLocaleString()} voters by gender</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
                <div className="relative h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={chartData}
                                cx="50%"
                                cy="50%"
                                innerRadius={72}
                                outerRadius={110}
                                paddingAngle={3}
                                dataKey="value"
                                cornerRadius={6}
                            >
                                {chartData.map((entry, index) => (
                                    <Cell key={index} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip
                                content={({ active, payload }) => {
                                    if (active && payload?.length) {
                                        const item = payload[0].payload;
                                        return (
                                            <div className="rounded-lg border border-border bg-background p-3 shadow-lg text-sm">
                                                <p className="font-semibold">{item.name}</p>
                                                <p className="text-muted-foreground">
                                                    Count: <span className="font-medium text-foreground">{item.value}</span>
                                                </p>
                                                <p className="text-muted-foreground">
                                                    Share: <span className="font-medium text-foreground">{((item.value / total) * 100).toFixed(1)}%</span>
                                                </p>
                                            </div>
                                        );
                                    }
                                    return null;
                                }}
                            />
                            <Legend
                                content={({ payload }) => (
                                    <div className="flex flex-wrap justify-center gap-4 pt-4">
                                        {payload?.map((entry: any, i) => (
                                            <div key={i} className="flex items-center gap-2 text-sm">
                                                <div className="h-3 w-3 rounded-full" style={{ backgroundColor: entry.color }} />
                                                <span className="text-foreground">
                                                    {entry.value}: <span className="font-semibold">{chartData[i].value}</span>
                                                </span>
                                                <span className="text-muted-foreground">({((chartData[i].value / total) * 100).toFixed(1)}%)</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-bold text-purple-800 dark:text-foreground">{total.toLocaleString()}</span>
                        <span className="text-xs text-muted-foreground">Total</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

const AgeGroupDistributionChart = ({ data }: { data: { age_group: string; count: number; percentage: number }[] }) => {
    if (!data || data.length === 0) return null;

    const filtered = data.filter((d) => d.count > 0);
    if (filtered.length === 0) return null;

    return (
        <Card className="p-6">
            <CardHeader className="p-0 mb-4">
                <CardTitle>Age Group Distribution</CardTitle>
                <CardDescription>% = share of total participants</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
                <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={filtered} margin={{ top: 20, right: 16, left: 0, bottom: 0 }}>
                            <XAxis
                                dataKey="age_group"
                                tick={{ fontSize: 11, fill: 'currentColor' }}
                                className="text-muted-foreground/60"
                                axisLine={false}
                                tickLine={false}
                            />
                            <YAxis
                                tick={{ fontSize: 12, fill: 'currentColor' }}
                                className="text-muted-foreground/60"
                                axisLine={false}
                                tickLine={false}
                                width={36}
                            />
                            <Tooltip
                                cursor={{ fill: 'rgba(139,92,246,0.06)' }}
                                content={({ active, payload }) => {
                                    if (active && payload?.length) {
                                        const item = payload[0].payload;
                                        return (
                                            <div className="rounded-lg border border-border bg-card p-3 shadow-lg text-sm">
                                                <p className="font-semibold text-foreground/90">{item.age_group}</p>
                                                <p className="text-muted-foreground">
                                                    Voters: <span className="font-semibold text-foreground">{item.count.toLocaleString()}</span>
                                                </p>
                                                <p className="text-muted-foreground">
                                                    Share: <span className="font-semibold text-foreground">{item.percentage}%</span>
                                                </p>
                                            </div>
                                        );
                                    }
                                    return null;
                                }}
                            />
                            <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={52}>
                                {filtered.map((_, index) => (
                                    <Cell key={index} fill={VIBRANT_COLORS[index % VIBRANT_COLORS.length]} />
                                ))}
                                <LabelList
                                    dataKey="percentage"
                                    position="top"
                                    formatter={(v: number) => `${v}%`}
                                    style={{ fontSize: 11, fill: 'currentColor', fontWeight: 600 }}
                                    className="text-foreground/80"
                                />
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
};

// const GroupParticipationChart = ({ data }: { data: { group: string; rate: number; voted: number; total: number }[] }) => {
//     if (!data || data.length === 0) return null;

//     const sorted = [...data].sort((a, b) => b.rate - a.rate);

//     return (
//         <Card className="p-6 col-span-1 md:col-span-2">
//             <CardHeader className="p-0 mb-4">
//                 <CardTitle>Ministry Participation</CardTitle>
//                 <CardDescription>Turnout percentage across different ministries</CardDescription>
//             </CardHeader>
//             <CardContent className="p-0">
//                 <div style={{ height: Math.max(200, sorted.length * 44) }} className="w-full">
//                     <ResponsiveContainer width="100%" height="100%">
//                         <BarChart
//                             layout="vertical"
//                             data={sorted}
//                             margin={{ top: 0, right: 48, left: 8, bottom: 0 }}
//                         >
//                             <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} hide />
//                             <YAxis
//                                 type="category"
//                                 dataKey="group"
//                                 width={120}
//                                 tick={{ fontSize: 12, fill: 'currentColor' }}
//                                 className="text-foreground/70"
//                                 axisLine={false}
//                                 tickLine={false}
//                             />
//                             <Tooltip
//                                 cursor={{ fill: 'rgba(139,92,246,0.06)' }}
//                                 content={({ active, payload }) => {
//                                     if (active && payload?.length) {
//                                         const item = payload[0].payload;
//                                         return (
//                                             <div className="rounded-lg border border-border bg-card p-3 shadow-lg text-sm">
//                                                 <p className="font-semibold text-foreground/90">{item.group}</p>
//                                                 <p className="text-muted-foreground">
//                                                     Voted: <span className="font-medium text-foreground">{item.voted} / {item.total}</span>
//                                                 </p>
//                                                 <p className="text-muted-foreground">
//                                                     Rate: <span className="font-medium text-purple-700 dark:text-purple-400">{item.rate}%</span>
//                                                 </p>
//                                             </div>
//                                         );
//                                     }
//                                     return null;
//                                 }}
//                             />
//                             <Bar dataKey="rate" radius={[0, 6, 6, 0]} maxBarSize={28} fill="#8b5cf6" label={{ position: 'right', formatter: (v: number) => `${v}%`, fontSize: 11, fill: 'currentColor', fontWeight: 600 }}>
//                                 {sorted.map((_, i) => (
//                                     <Cell key={i} fill={VIBRANT_COLORS[i % VIBRANT_COLORS.length]} />
//                                 ))}
//                             </Bar>
//                         </BarChart>
//                     </ResponsiveContainer>
//                 </div>
//             </CardContent>
//         </Card>
//     );
// };

// ─── Export dropdown ──────────────────────────────────────────────────────────

const ExportDropdown = ({ eventId }: { eventId: number }) => (
    <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <Button variant="outline">
                Export Results
                <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
                <a href={`/voting/events/${eventId}/results/export?format=pdf`} target="_blank" rel="noreferrer" className="flex items-center cursor-pointer">
                    <FileText className="mr-2 h-4 w-4" />
                    Export as PDF
                </a>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
                <a href={`/voting/events/${eventId}/results/export?format=csv`} className="flex items-center cursor-pointer">
                    <FileSpreadsheet className="mr-2 h-4 w-4" />
                    Export as CSV
                </a>
            </DropdownMenuItem>
        </DropdownMenuContent>
    </DropdownMenu>
);

// ─── Main page ────────────────────────────────────────────────────────────────

const VotingResults = ({ event, candidates, stats, participation }: VotingResultsProps) => {
    const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const handleCandidateClick = (candidate: Candidate) => {
        setSelectedCandidate(candidate);
        setIsDialogOpen(true);
    };

    const hasCandidates = candidates && candidates.length > 0;
    const hasVotes = hasCandidates && candidates.some((c) => c.votes_yes > 0 || c.votes_no > 0);
    const hasEnded = eventHasEnded(event.end_datetime);
    const { isChurchLeader, isGroupLeader } = useIsUserRole();

    const groupedCandidates = useMemo(
        () => (hasCandidates ? groupCandidatesByCategory(candidates) : {}),
        [candidates, hasCandidates]
    );

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Voting Events', href: '/voting/events' },
        { title: event.title, href: `/voting/events/${event.voting_event_id}` },
        { title: 'Results', href: `/voting/events/${event.voting_event_id}/results` },
    ];

    const dateRange = (() => {
        const fmt = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        return `${fmt(event.start_datetime)} – ${fmt(event.end_datetime)}`;
    })();

    const hasParticipationData =
        participation &&
        (participation.gender.length > 0 ||
            participation.age_groups.some((a) => a.count > 0) ||
            participation.group_participation.length > 0);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Voting Results" />
            <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6">

                {/* Header */}
                <div className="mb-6 flex items-start justify-between gap-4">
                    <Header title={`${event?.title} - Results`} description="Election results" isSubHeader />
                    <div className="shrink-0">
                        <ExportDropdown eventId={event.voting_event_id} />
                    </div>
                </div>

                {!hasEnded && (
                    <StatusBanner variant="warning">
                        <p>Voting is still in progress. Results shown are preliminary.</p>
                    </StatusBanner>
                )}

                {!hasCandidates && (
                    <EmptyState
                        message={`No candidates ${hasEnded ? 'were' : 'have been'} assigned to this voting event.`}
                        icon={Users2}
                        action={
                            isChurchLeader || isGroupLeader ? (
                                <CMSTooltip showTooltip={hasEnded} content="Cannot add candidates to a voting event that has ended">
                                    <Button
                                        icon={Plus}
                                        disabled={hasEnded}
                                        variant="primary"
                                        onClick={() => router.get(`/voting/events/${event.voting_event_id}/candidates`)}
                                    >
                                        Add Candidates
                                    </Button>
                                </CMSTooltip>
                            ) : undefined
                        }
                    />
                )}

                {hasCandidates && (
                    <>
                        {/* Metric Cards */}
                        {stats && (
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
                                <MetricCard
                                    title="Eligible Voters"
                                    value={stats.eligible_voters.toLocaleString()}
                                    subtitle="100% of members"
                                />
                                <MetricCard
                                    title="Votes Cast"
                                    value={stats.votes_cast.toLocaleString()}
                                    subtitle="Unique voters"
                                />
                                <MetricCard
                                    title="Turnout"
                                    value={`${stats.turnout}%`}
                                />
                                <MetricCard
                                    title="Positions Contested"
                                    value={stats.positions_contested}
                                    subtitle="All positions"
                                />
                                <MetricCard
                                    title="Voting Duration"
                                    value={stats.voting_duration}
                                    subtitle={dateRange}
                                />
                            </div>
                        )}

                        {/* No votes yet */}
                        {!hasVotes && (
                            !hasEnded ? (
                                <EmptyState icon={Clock} message="No votes have been cast yet. Check back later for results." title="Voting in progress" />
                            ) : (
                                <EmptyState icon={VoteIcon} title="No Votes Cast" message="No votes were cast for this election." />
                            )
                        )}

                        {/* Per-category results */}
                        {hasVotes && (
                            <div className="space-y-10">
                                {Object.entries(groupedCandidates).map(([category, categoryCandidates]) => (
                                    <div key={category}>
                                        <h2 className="text-lg font-bold text-foreground mb-4 border-b border-border pb-2">{category}</h2>
                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                                            <CategoryResultsTable
                                                candidates={categoryCandidates}
                                                category={category}
                                                onCandidateClick={handleCandidateClick}
                                            />
                                            <CategoryVoteChart category={category} candidates={categoryCandidates} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <CandidateDetailDialog
                            candidate={selectedCandidate}
                            isOpen={isDialogOpen}
                            onClose={() => setIsDialogOpen(false)}
                            allCandidatesInCategory={
                                selectedCandidate
                                    ? candidates.filter(c => c.category === selectedCandidate.category)
                                    : []
                            }
                        />

                        {/* Participation Analytics */}
                        {hasVotes && hasParticipationData && (
                            <div className="mt-12">
                                <h2 className="text-lg font-bold text-foreground mb-6">Participation Analytics</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <GenderDistributionChart data={participation.gender} />
                                    <AgeGroupDistributionChart data={participation.age_groups} />
                                    {/* <GroupParticipationChart data={participation.group_participation} /> */}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </AppLayout>
    );
};

export default VotingResults;
