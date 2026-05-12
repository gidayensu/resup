<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $fleetStats = [
            'USA' => ['count' => 32, 'status' => 'active'],
            'Japan' => ['count' => 17, 'status' => 'active'],
            'Germany' => ['count' => 7, 'status' => 'active'],
        ];

        $alerts = [
            'type' => 'Route Disruption',
            'title' => 'Suez Canal Congestion',
            'id' => 'ALERT_21_EXP_32',
            'timestamp' => '10.10.2023',
        ];

        $performance = [
            'efficiency' => 84,
            'avg_speed' => '18.5 knots',
            'status' => 'Above Target',
        ];

        $liveShipments = [
            [
                'vessel' => 'MV Aurora',
                'id' => '#D-43242-123-3',
                'route' => 'Shanghai → LA',
                'date' => '12-05-2024',
                'time' => '12:23',
                'priority' => 'HIGH',
            ],
            [
                'vessel' => 'Blue Ocean',
                'id' => '#A-54264-002-2',
                'route' => 'Rotterdam → NY',
                'date' => '13-05-2024',
                'time' => '01:02',
                'priority' => 'LOW',
            ],
            [
                'vessel' => 'Skyline Express',
                'id' => '#B-64298-889-2',
                'route' => 'London → Dubai',
                'date' => '14-05-2024',
                'time' => '16:56',
                'priority' => 'LOW',
            ],
        ];

        return Inertia::render('dashboard', [
            'fleetStats' => $fleetStats,
            'alerts' => $alerts,
            'performance' => $performance,
            'liveShipments' => $liveShipments,
            'globalReach' => [
                'totalCountries' => 42,
                'activePorts' => 128,
            ],
            'topPartner' => [
                'name' => 'Maersk Line',
                'rating' => 4.8,
                'tags' => ['Reliable', 'Ocean Freight'],
                'avatar' => 'https://api.dicebear.com/7.x/initials/svg?seed=ML',
            ]
        ]);
    }

    public function cargoDetails($id)
    {
        // Mocking the specific cargo in the image
        $cargo = [
            'id' => $id,
            'status' => 'SPOT Export LCL',
            'valid_from' => '07.01.2022',
            'valid_to' => '17.01.2022',
            'updated_at' => '03.01.2022',
            'progress' => 52,
            'customer' => [
                'name' => 'FlyBoys Inc.',
                'address' => '4517 Washington Ave. Manchester, Kentucky 39495',
                'partner_id' => '302-1230-324',
                'contact' => [
                    'name' => 'Joe Rogan',
                    'email' => 'joe.rogan@flyingboys.com',
                    'phone' => '+45 004 234 953',
                    'avatar' => 'https://api.dicebear.com/7.x/avataaars/svg?seed=Joe',
                ],
            ],
            'trade_lane' => [
                'number' => 1,
                'origin' => 'NZ CHC',
                'origin_type' => 'CFS Origin',
                'destination' => 'PL GDN',
                'destination_type' => 'CFS Destination',
                'inco_terms' => 'FOB',
                'product' => 'Country Projects',
            ],
            'cargo_items' => [
                [
                    'id' => 'Cargo 1',
                    'name' => 'Sea Food',
                    'code' => '32-12/A2',
                    'pieces' => 20,
                    'weight' => 20,
                    'volume' => 400000,
                    'chargeable_weight' => 300000,
                    'subtotal_weight' => 300000,
                    'wm_ratio' => '4.2 CBM per 1 Ton',
                    'wv_ratio' => '300,000 ton',
                    'tags' => ['Dangerous Goods 1.1D', 'Dangerous Goods 1.1D'],
                ]
            ],
            'summary' => [
                'total_weight' => 20,
                'total_volume' => 400000,
                'alerts' => ['Dangerous Goods 1.1D', 'Temperature Sensitive'],
            ]
        ];

        return Inertia::render('CargoDetails', [
            'cargo' => $cargo,
        ]);
    }
}
