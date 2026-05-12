import { Head, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
    Globe, 
    Ship, 
    AlertTriangle, 
    Activity, 
    MoreHorizontal, 
    Search, 
    Bell, 
    MapPin, 
    Anchor, 
    Star,
    ArrowUpRight,
    TrendingUp,
    Navigation2
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { cn } from '@/lib/utils';
import * as am5 from '@amcharts/amcharts5';
import * as am5map from '@amcharts/amcharts5/map';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';
import usaLow from '@amcharts/amcharts5-geodata/usaLow';
import japanLow from '@amcharts/amcharts5-geodata/japanLow';
import germanyLow from '@amcharts/amcharts5-geodata/germanyLow';
import { useLayoutEffect, useRef } from 'react';

interface Props {
    fleetStats: Record<string, { count: number; status: string }>;
    alerts: { type: string; title: string; id: string; timestamp: string };
    performance: { efficiency: number; avg_speed: string; status: string };
    liveShipments: Array<{ vessel: string; id: string; route: string; date: string; time: string; priority: string }>;
    globalReach: { totalCountries: number; activePorts: number };
    topPartner: { name: string; rating: number; tags: string[]; avatar: string };
}

const RegionMap = ({ name, count, color, geoData }: { name: string; count: number; color: string; geoData: any }) => {
    const chartRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        if (!chartRef.current) return;

        const root = am5.Root.new(chartRef.current);

        root.setThemes([am5themes_Animated.new(root)]);

        const chart = root.container.children.push(
            am5map.MapChart.new(root, {
                panX: "none",
                panY: "none",
                projection: am5map.geoMercator(),
                wheelY: "none",
            })
        );

        const polygonSeries = chart.series.push(
            am5map.MapPolygonSeries.new(root, {
                geoJSON: geoData,
                fill: am5.color(0x3b82f6),
                fillOpacity: 0.15,
                stroke: am5.color(0x3b82f6),
                strokeWidth: 0.5,
            })
        );

        polygonSeries.mapPolygons.template.setAll({
            tooltipText: "{name}",
            toggleKey: "active",
            interactive: true,
        });

        polygonSeries.mapPolygons.template.states.create("hover", {
            fillOpacity: 0.3,
        });

        // Add points for vessels
        const pointSeries = chart.series.push(
            am5map.MapPointSeries.new(root, {})
        );

        pointSeries.bullets.push(() => {
            const container = am5.Container.new(root, {});
            
            container.children.push(am5.Circle.new(root, {
                radius: 3,
                fill: am5.color(0x3b82f6),
                strokeWidth: 0,
                shadowColor: am5.color(0x3b82f6),
                shadowBlur: 10,
            }));

            return am5.Bullet.new(root, {
                sprite: container
            });
        });

        // Add some random points based on the count
        const points = [];
        if (geoData && geoData.features) {
            for (let i = 0; i < 5; i++) {
                const feature = geoData.features[Math.floor(Math.random() * geoJSONToCoordinates(geoData).length)];
                // This is a simplified way to get coordinates from geoData for dummy purposes
                const coords = geoJSONToCoordinates(geoData)[Math.floor(Math.random() * geoJSONToCoordinates(geoData).length)];
                if (coords) {
                    points.push({ geometry: { type: "Point", coordinates: coords } });
                }
            }
        }
        pointSeries.data.setAll(points);

        return () => {
            root.dispose();
        };
    }, [geoData]);

    // Helper to get some coordinates from geojson features for dummy points
    function geoJSONToCoordinates(data: any) {
        const coords: any[] = [];
        data.features.forEach((f: any) => {
            if (f.geometry.type === "Polygon") {
                coords.push(f.geometry.coordinates[0][0]);
            } else if (f.geometry.type === "MultiPolygon") {
                coords.push(f.geometry.coordinates[0][0][0]);
            }
        });
        return coords;
    }

    return (
        <div className="flex-1 space-y-4">
            <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-foreground">{name}</span>
                <Badge className={cn("bg-emerald-500 hover:bg-emerald-600 border-none font-bold text-[10px]", color)}>
                    {count} Vessels
                </Badge>
            </div>
            <div className="h-40 relative bg-neutral-50/50 dark:bg-neutral-900/50 rounded-xl overflow-hidden group">
                <div ref={chartRef} className="w-full h-full" />
                <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="sm" className="h-7 text-[10px] font-bold text-primary">See more</Button>
                </div>
            </div>
        </div>
    );
};

export default function Dashboard({ 
    fleetStats, 
    alerts, 
    performance, 
    liveShipments, 
    globalReach, 
    topPartner 
}: Props) {
    const chartData = [
        { name: 'Efficient', value: performance.efficiency, color: '#3b82f6' },
        { name: 'Inefficient', value: 100 - performance.efficiency, color: 'rgba(59, 130, 246, 0.1)' }
    ];

    return (
        <>
            <Head title="Logistics Dashboard" />
            
            <div className="p-8 space-y-8 max-w-[1600px] mx-auto bg-neutral-50/30 dark:bg-transparent min-h-screen">
                {/* Top Section: Global Fleet Status */}
                <Card className="border-none shadow-none bg-white dark:bg-neutral-900/50 backdrop-blur-xl">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-2xl font-bold">Global Fleet Status</CardTitle>
                            <CardDescription>Geolocation of the active cargo vessels and hubs</CardDescription>
                        </div>
                        <div className="flex gap-4 items-center">
                            <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                <div className="h-1.5 w-1.5 rounded-full bg-neutral-300" /> down
                                <div className="h-1.5 w-1.5 rounded-full bg-amber-500" /> delayed
                                <div className="h-1.5 w-1.5 rounded-full bg-blue-500" /> active
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col lg:flex-row gap-12 pt-4">
                            <RegionMap name="United States of America" count={fleetStats.USA.count} color="bg-emerald-500" geoData={usaLow} />
                            <div className="w-px h-auto bg-neutral-100 dark:bg-neutral-800 hidden lg:block" />
                            <RegionMap name="Japan" count={fleetStats.Japan.count} color="bg-emerald-500" geoData={japanLow} />
                            <div className="w-px h-auto bg-neutral-100 dark:bg-neutral-800 hidden lg:block" />
                            <RegionMap name="Germany" count={fleetStats.Germany.count} color="bg-emerald-500" geoData={germanyLow} />
                        </div>
                    </CardContent>
                </Card>

                {/* Middle Grid */}
                <div className="grid grid-cols-12 gap-8">
                    {/* Route Disruption Alert */}
                    <Card className="col-span-12 md:col-span-4 border-none shadow-none bg-white dark:bg-neutral-900/50 backdrop-blur-xl overflow-hidden relative">
                        <CardHeader>
                            <CardTitle className="text-lg font-bold">Fleet Alert</CardTitle>
                            <CardDescription>Critical route disruptions</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-6">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2 text-amber-600 bg-amber-50 dark:bg-amber-900/20 px-3 py-1.5 rounded-lg border border-amber-100 dark:border-amber-900/30">
                                        <AlertTriangle className="h-4 w-4" />
                                        <span className="text-xs font-bold uppercase tracking-tight">{alerts.id}</span>
                                    </div>
                                    <h3 className="font-bold text-lg leading-tight">{alerts.title}</h3>
                                    <Button variant="link" className="p-0 h-auto text-blue-600 font-bold text-xs underline underline-offset-4">Full list</Button>
                                </div>
                                <div className="flex-1 flex justify-center">
                                    <div className="h-24 w-24 relative flex items-center justify-center">
                                        <div className="absolute inset-0 bg-amber-500/20 rounded-full animate-pulse" />
                                        <AlertTriangle className="h-12 w-12 text-amber-500" />
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Operational Efficiency */}
                    <Card className="col-span-12 md:col-span-4 border-none shadow-none bg-white dark:bg-neutral-900/50 backdrop-blur-xl">
                        <CardHeader>
                            <CardTitle className="text-lg font-bold">Operational Efficiency</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between gap-4">
                                <div className="space-y-2">
                                    <p className="text-2xl font-bold tracking-tight">{performance.avg_speed}</p>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                                        <TrendingUp className="h-3 w-3 text-emerald-500" />
                                        {performance.status}
                                    </div>
                                    <Button variant="link" className="p-0 h-auto text-blue-600 font-bold text-xs underline underline-offset-4">See results</Button>
                                </div>
                                <div className="h-32 w-32 relative">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={chartData}
                                                innerRadius={40}
                                                outerRadius={55}
                                                paddingAngle={0}
                                                dataKey="value"
                                                startAngle={90}
                                                endAngle={-270}
                                                stroke="none"
                                            >
                                                {chartData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <span className="text-xl font-bold">{performance.efficiency}%</span>
                                        <span className="text-[8px] text-muted-foreground font-bold uppercase">Target</span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Global Metrics */}
                    <Card className="col-span-12 md:col-span-4 border-none shadow-none bg-blue-50 dark:bg-blue-500/10 backdrop-blur-xl flex flex-col justify-center p-8 relative overflow-hidden">
                        <div className="absolute top-4 right-4 text-primary opacity-50">
                            <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-6xl font-bold text-primary">{globalReach.totalCountries}</span>
                            <span className="text-lg font-bold text-primary/80">In {globalReach.totalCountries} Countries</span>
                        </div>
                        <div className="mt-8 flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-primary/20 flex items-center justify-center">
                                <Anchor className="h-5 w-5 text-primary" />
                            </div>
                            <p className="font-bold text-primary/80">{globalReach.activePorts} Active Ports Online</p>
                        </div>
                    </Card>
                </div>

                {/* Bottom Grid */}
                <div className="grid grid-cols-12 gap-8">
                    {/* Live Shipment Tracking */}
                    <Card className="col-span-12 lg:col-span-9 border-none shadow-none bg-white dark:bg-neutral-900/50 backdrop-blur-xl">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-lg font-bold">Live Shipment Tracking</CardTitle>
                            <Button variant="ghost" size="icon" className="h-8 w-8"><Search className="h-4 w-4" /></Button>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="text-left border-b border-neutral-100 dark:border-neutral-800">
                                            <th className="pb-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Vessel Name</th>
                                            <th className="pb-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Tracking ID</th>
                                            <th className="pb-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Route Info</th>
                                            <th className="pb-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Arrival Date</th>
                                            <th className="pb-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Time</th>
                                            <th className="pb-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider text-center">Priority</th>
                                            <th className="pb-4"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-neutral-50 dark:divide-neutral-800/50">
                                        {liveShipments.map((shipment, i) => (
                                            <tr key={i} className="group hover:bg-neutral-50/50 dark:hover:bg-neutral-800/20 transition-colors">
                                                <td className="py-4 text-sm font-bold">{shipment.vessel}</td>
                                                <td className="py-4 text-sm font-medium text-muted-foreground">{shipment.id}</td>
                                                <td className="py-4 text-sm font-medium">{shipment.route}</td>
                                                <td className="py-4 text-sm font-medium text-muted-foreground">{shipment.date}</td>
                                                <td className="py-4 text-sm font-medium">{shipment.time}</td>
                                                <td className="py-4">
                                                    <div className="flex justify-center">
                                                        <Badge className={cn(
                                                            "text-[9px] font-black tracking-widest px-2 py-0.5 rounded-full border-none shadow-none",
                                                            shipment.priority === 'HIGH' ? "bg-red-500/10 text-red-500" : "bg-emerald-500/10 text-emerald-500"
                                                        )}>
                                                            {shipment.priority}
                                                        </Badge>
                                                    </div>
                                                </td>
                                                <td className="py-4 text-right">
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Featured Partner */}
                    <Card className="col-span-12 lg:col-span-3 border-none shadow-none bg-white dark:bg-neutral-900/50 backdrop-blur-xl">
                        <CardHeader>
                            <CardTitle className="text-lg font-bold">Featured Partner</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center gap-4">
                                <Avatar className="h-16 w-16 rounded-2xl border-2 border-primary/20">
                                    <AvatarImage src={topPartner.avatar} />
                                    <AvatarFallback>ML</AvatarFallback>
                                </Avatar>
                                <div>
                                    <h3 className="font-bold text-lg">{topPartner.name}</h3>
                                    <div className="flex gap-0.5 mt-1">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} className={cn("h-3 w-3", i < 4 ? "text-amber-400 fill-amber-400" : "text-neutral-200 fill-neutral-200")} />
                                        ))}
                                    </div>
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase mt-2">Ocean Freight</p>
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {topPartner.tags.map((tag, i) => (
                                    <Badge key={i} variant="outline" className="text-[10px] font-bold px-2 py-0 h-5 bg-neutral-100/50 dark:bg-neutral-800/50 border-none">
                                        {tag}
                                    </Badge>
                                ))}
                            </div>
                            <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800">
                                <Button className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/20">
                                    Partner Details
                                    <ArrowUpRight className="ml-2 h-4 w-4" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}
