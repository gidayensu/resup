import { Head, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
    Anchor, 
    Ship, 
    MoreHorizontal, 
    Edit2, 
    Copy, 
    Trash2, 
    ChevronDown,
    AlertCircle,
    Thermometer,
    ArrowLeft,
    Share2,
    Printer,
    FileText,
    History
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { cn } from '@/lib/utils';

interface Props {
    cargo: any;
}

export default function CargoDetails({ cargo }: Props) {
    const chartData = [
        { name: 'Completed', value: cargo.progress, color: '#3b82f6' },
        { name: 'Remaining', value: 100 - cargo.progress, color: '#e5e7eb' }
    ];

    return (
        <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-foreground pb-12">
            <Head title={`Cargo Details - ${cargo.id}`} />

            {/* Sub-navbar */}
            <div className="bg-white dark:bg-neutral-900 border-b border-border sticky top-0 z-50">
                <div className="max-w-[1600px] mx-auto px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <Button variant="ghost" size="icon" onClick={() => window.history.back()}>
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                        <div className="flex items-center gap-10">
                            <span className="text-sm font-semibold border-b-2 border-primary h-16 flex items-center px-2 cursor-pointer">Dashboard</span>
                            <span className="text-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer transition-colors">Quotes</span>
                            <span className="text-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer transition-colors">Customers</span>
                            <span className="text-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer transition-colors">Templates</span>
                            <span className="text-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer transition-colors">Rate request</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon"><History className="h-5 w-5" /></Button>
                        <Button variant="ghost" size="icon"><Share2 className="h-5 w-5" /></Button>
                        <Button variant="ghost" size="icon"><Printer className="h-5 w-5" /></Button>
                        <div className="flex items-center gap-3 pl-4 border-l border-border">
                            <div className="text-right">
                                <p className="text-sm font-semibold leading-none">Hi, Alex</p>
                            </div>
                            <Avatar className="h-8 w-8">
                                <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alex" />
                                <AvatarFallback>AX</AvatarFallback>
                            </Avatar>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-[1600px] mx-auto px-8 pt-8 grid grid-cols-12 gap-8">
                {/* Main Content */}
                <div className="col-span-12 lg:col-span-9 space-y-6">
                    {/* Header Card */}
                    <Card className="border-none shadow-none bg-white dark:bg-neutral-900">
                        <CardContent className="p-8">
                            <div className="flex justify-between items-start">
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <h1 className="text-3xl font-bold tracking-tight">{cargo.id}</h1>
                                        <Badge className="bg-amber-500 hover:bg-amber-600 border-none font-bold">RRP</Badge>
                                        <span className="text-sm text-muted-foreground">Updated {cargo.updated_at}</span>
                                    </div>
                                    <div className="flex items-center gap-6 text-sm">
                                        <span className="font-bold">{cargo.status}</span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-muted-foreground">Valid</span>
                                            <span className="font-medium">{cargo.valid_from} - {cargo.valid_to}</span>
                                        </div>
                                    </div>
                                </div>
                                <Button className="bg-blue-600 hover:bg-blue-700 px-8 rounded-lg shadow-lg shadow-blue-500/20">Save</Button>
                            </div>

                            <div className="mt-10">
                                <Tabs defaultValue="trade-lanes" className="w-full">
                                    <TabsList className="bg-transparent border-b border-border w-full justify-start rounded-none h-auto p-0 gap-8">
                                        {['General parameters', 'Customer Details', 'Trade Lanes', 'Pricing', 'Settings'].map((tab) => (
                                            <TabsTrigger 
                                                key={tab} 
                                                value={tab.toLowerCase().replace(' ', '-')}
                                                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 py-4 font-medium text-muted-foreground data-[state=active]:text-foreground"
                                            >
                                                {tab}
                                            </TabsTrigger>
                                        ))}
                                    </TabsList>

                                    <TabsContent value="trade-lanes" className="mt-8 space-y-6">
                                        {/* Trade Lane Header */}
                                        <div className="bg-blue-50/50 dark:bg-blue-500/5 rounded-2xl border border-blue-100 dark:border-blue-500/10 p-6">
                                            <div className="flex justify-between items-start mb-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-8 w-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">{cargo.trade_lane.number}</div>
                                                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Trade lane</span>
                                                </div>
                                                <div className="flex gap-2">
                                                    <Button variant="ghost" size="icon" className="h-8 w-8"><Edit2 className="h-4 w-4" /></Button>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8"><Copy className="h-4 w-4" /></Button>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8"><Trash2 className="h-4 w-4 text-red-500" /></Button>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-12">
                                                <div className="flex items-center gap-8">
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <Anchor className="h-5 w-5 text-blue-600" />
                                                            <span className="text-2xl font-bold">{cargo.trade_lane.origin}</span>
                                                        </div>
                                                        <p className="text-xs text-muted-foreground mt-1">From - UNLOCODE</p>
                                                    </div>
                                                    <div className="flex items-center">
                                                        <div className="h-[2px] w-12 bg-border relative">
                                                            <div className="absolute right-0 top-1/2 -translate-y-1/2 rotate-45 border-t-2 border-r-2 border-border w-2 h-2" />
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <Anchor className="h-5 w-5 text-blue-600" />
                                                            <span className="text-2xl font-bold">{cargo.trade_lane.destination}</span>
                                                        </div>
                                                        <p className="text-xs text-muted-foreground mt-1">To - UNLOCODE</p>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-5 flex-1 gap-8">
                                                    <div>
                                                        <p className="text-[10px] uppercase font-bold text-muted-foreground">CFS Origin</p>
                                                        <p className="text-sm font-semibold mt-0.5">Origin Type</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] uppercase font-bold text-muted-foreground">CFS Destination</p>
                                                        <p className="text-sm font-semibold mt-0.5">Destination Type</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] uppercase font-bold text-muted-foreground">FOB</p>
                                                        <p className="text-sm font-semibold mt-0.5">INCO Terms</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] uppercase font-bold text-muted-foreground">{cargo.trade_lane.destination}</p>
                                                        <p className="text-sm font-semibold mt-0.5">Incoterms Location</p>
                                                    </div>
                                                    <div className="relative group">
                                                        <p className="text-[10px] uppercase font-bold text-muted-foreground">Country Projects</p>
                                                        <div className="flex items-center gap-1">
                                                            <p className="text-sm font-semibold mt-0.5">Product</p>
                                                            <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Cargo Section */}
                                        <div className="pl-12 border-l-2 border-dashed border-border py-4 relative">
                                            <div className="absolute left-[-11px] top-1/2 -translate-y-1/2">
                                                <div className="h-5 w-5 bg-white dark:bg-neutral-950 border-2 border-border rounded-bl-xl border-t-0 border-r-0" />
                                            </div>
                                            
                                            {cargo.cargo_items.map((item: any, idx: number) => (
                                                <div key={idx} className="space-y-6">
                                                    <div className="flex justify-between items-center">
                                                        <div className="flex items-center gap-4">
                                                            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{item.id}</span>
                                                            <div className="flex items-center gap-2">
                                                                <Ship className="h-5 w-5 text-blue-600" />
                                                                <span className="text-xl font-bold">{item.name}</span>
                                                                <Badge variant="secondary" className="bg-neutral-100 dark:bg-neutral-800 text-muted-foreground font-bold text-[10px]">{item.code}</Badge>
                                                            </div>
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <Button variant="ghost" size="icon" className="h-8 w-8"><Copy className="h-4 w-4" /></Button>
                                                            <Button variant="ghost" size="icon" className="h-8 w-8"><Trash2 className="h-4 w-4 text-red-500" /></Button>
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-3 gap-y-6">
                                                        <div className="grid grid-cols-2 gap-4">
                                                            <div className="space-y-1">
                                                                <p className="text-xs text-muted-foreground">Number of Pieces</p>
                                                                <p className="font-bold">20</p>
                                                            </div>
                                                            <div className="space-y-1 text-right md:text-left">
                                                                <p className="text-xs text-muted-foreground">Subtotal Volume</p>
                                                                <p className="font-bold">400,000 cbm</p>
                                                            </div>
                                                            <div className="space-y-1">
                                                                <p className="text-xs text-muted-foreground">Total weight</p>
                                                                <p className="font-bold">20</p>
                                                            </div>
                                                            <div className="space-y-1 text-right md:text-left">
                                                                <p className="text-xs text-muted-foreground">Chargeable Weight</p>
                                                                <p className="font-bold">300,000 ton</p>
                                                            </div>
                                                            <div className="space-y-1">
                                                                <p className="text-xs text-muted-foreground">Total volume</p>
                                                                <p className="font-bold">400,000 cbm</p>
                                                            </div>
                                                            <div className="space-y-1 text-right md:text-left">
                                                                <p className="text-xs text-muted-foreground">Subtotal Weight</p>
                                                                <p className="font-bold">300,000 ton</p>
                                                            </div>
                                                        </div>

                                                        <div className="space-y-4">
                                                            <div className="flex items-center gap-10">
                                                                <span className="text-xs text-muted-foreground w-20 text-right">W/M Ratio</span>
                                                                <span className="font-bold text-sm">4,2 CBM per 1 Ton</span>
                                                            </div>
                                                            <div className="flex items-center gap-10">
                                                                <span className="text-xs text-muted-foreground w-20 text-right">W/V Ratio</span>
                                                                <span className="font-bold text-sm">300,000 ton</span>
                                                            </div>
                                                        </div>

                                                        <div className="flex flex-col gap-3 items-end">
                                                            {item.tags.map((tag: string, i: number) => (
                                                                <div key={i} className="flex items-center gap-2 text-amber-600 bg-amber-50 dark:bg-amber-900/20 px-3 py-1.5 rounded-lg border border-amber-100 dark:border-amber-900/30">
                                                                    <AlertCircle className="h-4 w-4" />
                                                                    <span className="text-[10px] font-bold uppercase tracking-tight">{tag}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex gap-4 pt-4">
                                            <Button variant="outline" className="rounded-xl border-2 px-8 font-bold text-sm h-12">
                                                <MoreHorizontal className="mr-2 h-4 w-4" />
                                                Add Cargo
                                            </Button>
                                            <Button className="rounded-xl bg-blue-600 hover:bg-blue-700 px-10 font-bold text-sm h-12 shadow-lg shadow-blue-500/20">
                                                <MoreHorizontal className="mr-2 h-4 w-4" />
                                                Add Lane
                                            </Button>
                                        </div>
                                    </TabsContent>
                                </Tabs>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar */}
                <div className="col-span-12 lg:col-span-3 space-y-6">
                    {/* Progress Card */}
                    <Card className="border-none shadow-none bg-white dark:bg-neutral-900">
                        <CardHeader>
                            <CardTitle className="text-lg font-bold">Quote Progress</CardTitle>
                            <CardDescription>Please remember about the prices</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="h-48 w-full relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={chartData}
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={0}
                                            dataKey="value"
                                            startAngle={90}
                                            endAngle={-270}
                                        >
                                            {chartData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                            ))}
                                        </Pie>
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-3xl font-bold">{cargo.progress}%</span>
                                    <span className="text-[10px] text-muted-foreground font-medium uppercase">In progress</span>
                                </div>
                            </div>
                            <Button variant="link" className="w-full text-blue-600 font-bold text-xs p-0 h-auto underline decoration-2 underline-offset-4">See the document preview</Button>
                        </CardContent>
                    </Card>

                    {/* Customer Details Card */}
                    <Card className="border-none shadow-none bg-white dark:bg-neutral-900 overflow-hidden">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-lg font-bold">Customer Details</CardTitle>
                            <Button variant="ghost" size="icon" className="h-8 w-8"><Edit2 className="h-4 w-4" /></Button>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-1">
                                <h3 className="font-bold text-lg">{cargo.customer.name}</h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">{cargo.customer.address}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Customer Partner ID</p>
                                <p className="font-bold">{cargo.customer.partner_id}</p>
                            </div>
                            <div className="pt-4 border-t border-border">
                                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-4">Contact person</p>
                                <div className="flex items-center gap-4">
                                    <Avatar className="h-12 w-12 rounded-xl">
                                        <AvatarImage src={cargo.customer.contact.avatar} />
                                        <AvatarFallback>JR</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-bold">{cargo.customer.contact.name}</p>
                                        <p className="text-xs text-muted-foreground font-medium">{cargo.customer.contact.email}</p>
                                        <p className="text-xs text-muted-foreground font-medium mt-0.5">{cargo.customer.contact.phone}</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Trade Lanes Sidebar Card */}
                    <Card className="border-none shadow-none bg-white dark:bg-neutral-900">
                        <CardHeader>
                            <CardTitle className="text-lg font-bold">Trade lanes</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="bg-blue-50/50 dark:bg-blue-500/5 p-4 rounded-xl flex items-center justify-between border border-blue-100 dark:border-blue-500/10">
                                <div className="flex items-center gap-3">
                                    <div className="bg-white dark:bg-neutral-800 px-3 py-1 rounded-lg border border-border">
                                        <span className="text-lg font-bold text-blue-600">1</span>
                                        <ChevronDown className="inline-block ml-1 h-4 w-4 text-muted-foreground" />
                                    </div>
                                    <p className="text-xs font-semibold leading-tight max-w-[140px]">
                                        You have 1 Trade lane for <span className="text-foreground">Sea transport</span>
                                    </p>
                                </div>
                                <div className="h-10 w-10 rounded-full bg-white dark:bg-neutral-800 border border-border flex items-center justify-center">
                                    <Anchor className="h-5 w-5 text-blue-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Cargo Summary Card */}
                    <Card className="border-none shadow-none bg-white dark:bg-neutral-900">
                        <CardHeader>
                            <CardTitle className="text-lg font-bold">Cargo Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Total weight</p>
                                    <p className="font-bold">20</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Total weight</p>
                                    <p className="font-bold">20</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Total volume</p>
                                    <p className="font-bold">400,000 cbm</p>
                                </div>
                            </div>
                            
                            <div className="space-y-3 pt-4 border-t border-border">
                                <div className="flex items-center gap-3 text-amber-600 font-bold">
                                    <AlertCircle className="h-5 w-5" />
                                    <span className="text-xs uppercase tracking-tight">Dangerous Goods 1.1D</span>
                                </div>
                                <div className="flex items-center gap-3 text-amber-600 font-bold">
                                    <Thermometer className="h-5 w-5" />
                                    <span className="text-xs uppercase tracking-tight">Temperature Sensitive</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
