import { WarehouseLocation, Product, Order, WarehouseBottleneck, AIRecommendation, WarehouseStats, PickingHistoryRecord } from '../src/types.ts';

export const INITIAL_LOCATIONS: WarehouseLocation[] = [
  // Receiving Bay
  { id: 'REC-01', zone: 'Receiving', aisle: 'REC', shelf: 'Bay-01', x: 120, y: 80, label: 'Receiving Dock A', congestionScore: 25, recentPicksCount: 12, description: 'Inbound Pallet Staging' },
  { id: 'REC-02', zone: 'Receiving', aisle: 'REC', shelf: 'Bay-02', x: 280, y: 80, label: 'Receiving Dock B', congestionScore: 18, recentPicksCount: 8, description: 'Cross-docking staging' },
  
  // Zone A (Electronics & High Velocity Fast-Movers)
  { id: 'A1-Shelf-01', zone: 'A', aisle: 'A1', shelf: 'Shelf-01', x: 160, y: 220, label: 'A1-Shelf-01', congestionScore: 45, recentPicksCount: 38, description: 'Micro-controllers & ICs' },
  { id: 'A1-Shelf-03', zone: 'A', aisle: 'A1', shelf: 'Shelf-03', x: 240, y: 220, label: 'A1-Shelf-03', congestionScore: 68, recentPicksCount: 64, description: 'High-End Laptops' },
  { id: 'A1-Shelf-07', zone: 'A', aisle: 'A1', shelf: 'Shelf-07', x: 340, y: 220, label: 'A1-Shelf-07', congestionScore: 52, recentPicksCount: 48, description: 'Wireless Optical Mice' },
  
  { id: 'A2-Shelf-02', zone: 'A', aisle: 'A2', shelf: 'Shelf-02', x: 160, y: 310, label: 'A2-Shelf-02', congestionScore: 78, recentPicksCount: 82, description: 'USB-C Fast Chargers' },
  { id: 'A2-Shelf-05', zone: 'A', aisle: 'A2', shelf: 'Shelf-05', x: 260, y: 310, label: 'A2-Shelf-05', congestionScore: 88, recentPicksCount: 95, description: 'Mechanical Keyboards (Heavy Traffic)' },
  { id: 'A2-Shelf-08', zone: 'A', aisle: 'A2', shelf: 'Shelf-08', x: 360, y: 310, label: 'A2-Shelf-08', congestionScore: 72, recentPicksCount: 71, description: 'Noise Cancelling Headsets' },

  { id: 'A3-Shelf-01', zone: 'A', aisle: 'A3', shelf: 'Shelf-01', x: 160, y: 400, label: 'A3-Shelf-01', congestionScore: 34, recentPicksCount: 29, description: 'Thunderbolt Docks' },
  { id: 'A3-Shelf-04', zone: 'A', aisle: 'A3', shelf: 'Shelf-04', x: 260, y: 400, label: 'A3-Shelf-04', congestionScore: 40, recentPicksCount: 33, description: '4K Webcams & Ring Lights' },

  // Zone B (Peripherals & Display Hardware)
  { id: 'B1-Shelf-01', zone: 'B', aisle: 'B1', shelf: 'Shelf-01', x: 490, y: 220, label: 'B1-Shelf-01', congestionScore: 30, recentPicksCount: 22, description: 'Solid State Drives (NVMe)' },
  { id: 'B1-Shelf-04', zone: 'B', aisle: 'B1', shelf: 'Shelf-04', x: 580, y: 220, label: 'B1-Shelf-04', congestionScore: 48, recentPicksCount: 42, description: 'USB 3.0 Hub Multiports' },
  
  { id: 'B2-Shelf-02', zone: 'B', aisle: 'B2', shelf: 'Shelf-02', x: 490, y: 310, label: 'B2-Shelf-02', congestionScore: 62, recentPicksCount: 54, description: '27-inch 4K Gaming Monitors' },
  { id: 'B2-Shelf-06', zone: 'B', aisle: 'B2', shelf: 'Shelf-06', x: 600, y: 310, label: 'B2-Shelf-06', congestionScore: 50, recentPicksCount: 41, description: 'Ergonomic Desk Monitor Arms' },

  { id: 'B3-Shelf-03', zone: 'B', aisle: 'B3', shelf: 'Shelf-03', x: 490, y: 400, label: 'B3-Shelf-03', congestionScore: 28, recentPicksCount: 19, description: 'Surge Protectors & Smart Strips' },
  { id: 'B3-Shelf-07', zone: 'B', aisle: 'B3', shelf: 'Shelf-07', x: 590, y: 400, label: 'B3-Shelf-07', congestionScore: 32, recentPicksCount: 25, description: 'Ethernet Cat-6 Cables (Bulk)' },

  // Zone C (Heavy Machinery, Logistics, Storage, & Overflow)
  { id: 'C1-Shelf-01', zone: 'C', aisle: 'C1', shelf: 'Shelf-01', x: 730, y: 220, label: 'C1-Shelf-01', congestionScore: 22, recentPicksCount: 15, description: 'Industrial Barcode Scanners' },
  { id: 'C1-Shelf-05', zone: 'C', aisle: 'C1', shelf: 'Shelf-05', x: 820, y: 220, label: 'C1-Shelf-05', congestionScore: 19, recentPicksCount: 11, description: 'Thermal Receipt Printers' },
  
  { id: 'C2-Shelf-02', zone: 'C', aisle: 'C2', shelf: 'Shelf-02', x: 730, y: 310, label: 'C2-Shelf-02', congestionScore: 35, recentPicksCount: 28, description: 'Packing Bubble Wrap & Dunnage' },
  { id: 'C2-Shelf-06', zone: 'C', aisle: 'C2', shelf: 'Shelf-06', x: 820, y: 310, label: 'C2-Shelf-06', congestionScore: 25, recentPicksCount: 18, description: 'Heavy Duty Shipping Tape' },

  { id: 'C3-Shelf-02', zone: 'C', aisle: 'C3', shelf: 'Shelf-02', x: 730, y: 400, label: 'C3-Shelf-02', congestionScore: 15, recentPicksCount: 9, description: 'Overflow Rack (Backup Stock)' },
  { id: 'C3-Shelf-08', zone: 'C', aisle: 'C3', shelf: 'Shelf-08', x: 820, y: 400, label: 'C3-Shelf-08', congestionScore: 12, recentPicksCount: 6, description: 'Seasonal Pallet Overflow' },

  // Packing Station
  { id: 'PACK-01', zone: 'Packing', aisle: 'PACK', shelf: 'Table-01', x: 380, y: 530, label: 'Packing Station 1', congestionScore: 40, recentPicksCount: 88, description: 'Automated Box Sealing & Labeling' },
  { id: 'PACK-02', zone: 'Packing', aisle: 'PACK', shelf: 'Table-02', x: 550, y: 530, label: 'Packing Station 2', congestionScore: 35, recentPicksCount: 76, description: 'Fragile Item Special Packing' },

  // Shipping Dock
  { id: 'SHIP-01', zone: 'Shipping', aisle: 'SHIP', shelf: 'Dock-01', x: 460, y: 640, label: 'Shipping Dock East', congestionScore: 20, recentPicksCount: 110, description: 'Express Carrier Outbound Bay' }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-01',
    sku: 'LAP-PRO-15',
    name: 'Laptop (Ultrabook Core-i7 16GB)',
    category: 'Computers',
    quantity: 120,
    unit: 'units',
    locationId: 'A1-Shelf-03',
    locationLabel: 'A1-Shelf-03',
    alternativeLocationId: 'C3-Shelf-02',
    alternativeLocationLabel: 'C3-Shelf-02 (Overflow)',
    similarProductId: 'prod-09',
    similarProductName: 'Laptop (Core-i5 Business)',
    isFragile: true,
    weightKg: 1.8,
    price: 1199.00,
    velocity: 'High',
    imageIcon: 'laptop'
  },
  {
    id: 'prod-02',
    sku: 'KB-MECH-RGB',
    name: 'Keyboard (Mechanical RGB Pro)',
    category: 'Peripherals',
    quantity: 85,
    unit: 'units',
    locationId: 'A2-Shelf-05',
    locationLabel: 'A2-Shelf-05',
    alternativeLocationId: 'C3-Shelf-02',
    alternativeLocationLabel: 'C3-Shelf-02',
    similarProductId: 'prod-10',
    similarProductName: 'Keyboard (Wireless Slim)',
    isFragile: false,
    weightKg: 0.9,
    price: 89.99,
    velocity: 'High',
    imageIcon: 'keyboard'
  },
  {
    id: 'prod-03',
    sku: 'MOU-OPT-WIR',
    name: 'Mouse (Ergonomic Wireless Optical)',
    category: 'Peripherals',
    quantity: 140,
    unit: 'units',
    locationId: 'A1-Shelf-07',
    locationLabel: 'A1-Shelf-07',
    alternativeLocationId: 'A1-Shelf-01',
    alternativeLocationLabel: 'A1-Shelf-01',
    similarProductId: 'prod-11',
    similarProductName: 'Mouse (Bluetooth Travel)',
    isFragile: false,
    weightKg: 0.15,
    price: 34.50,
    velocity: 'High',
    imageIcon: 'mouse'
  },
  {
    id: 'prod-04',
    sku: 'MON-4K-27G',
    name: 'Monitor (27" 4K IPS Gaming Display)',
    category: 'Displays',
    quantity: 42,
    unit: 'units',
    locationId: 'B2-Shelf-02',
    locationLabel: 'B2-Shelf-02',
    alternativeLocationId: 'C3-Shelf-08',
    alternativeLocationLabel: 'C3-Shelf-08 (Pallet)',
    similarProductId: 'prod-12',
    similarProductName: 'Monitor (24" FHD IPS)',
    isFragile: true,
    weightKg: 5.4,
    price: 349.99,
    velocity: 'Medium',
    imageIcon: 'monitor'
  },
  {
    id: 'prod-05',
    sku: 'SCAN-IND-2D',
    name: 'Barcode Scanner (Industrial 2D QR)',
    category: 'Logistics Hardware',
    quantity: 65,
    unit: 'units',
    locationId: 'C1-Shelf-01',
    locationLabel: 'C1-Shelf-01',
    isFragile: false,
    weightKg: 0.4,
    price: 145.00,
    velocity: 'Medium',
    imageIcon: 'scan-barcode'
  },
  {
    id: 'prod-06',
    sku: 'HUB-USB-7P',
    name: 'USB Hub (7-Port Powered USB-C 100W)',
    category: 'Accessories',
    quantity: 110,
    unit: 'units',
    locationId: 'B1-Shelf-04',
    locationLabel: 'B1-Shelf-04',
    isFragile: false,
    weightKg: 0.25,
    price: 49.00,
    velocity: 'High',
    imageIcon: 'cable'
  },
  {
    id: 'prod-07',
    sku: 'HEAD-NC-700',
    name: 'Headset (ANC Wireless Studio)',
    category: 'Audio',
    quantity: 4, // Intentionally low stock for anomaly demonstration!
    unit: 'units',
    locationId: 'A2-Shelf-08',
    locationLabel: 'A2-Shelf-08',
    alternativeLocationId: 'C3-Shelf-02',
    alternativeLocationLabel: 'C3-Shelf-02 (Overflow - 12 units)',
    similarProductId: 'prod-13',
    similarProductName: 'Headset (USB Wired Office)',
    isFragile: false,
    weightKg: 0.35,
    price: 199.00,
    velocity: 'High',
    imageIcon: 'headphones'
  },
  {
    id: 'prod-08',
    sku: 'CAM-4K-STR',
    name: 'Webcam (4K UltraHD Streaming)',
    category: 'Cameras',
    quantity: 58,
    unit: 'units',
    locationId: 'A3-Shelf-04',
    locationLabel: 'A3-Shelf-04',
    isFragile: true,
    weightKg: 0.3,
    price: 119.00,
    velocity: 'Medium',
    imageIcon: 'video'
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 1024,
    orderNumber: 1024,
    customerName: 'Rahul Sharma',
    customerEmail: 'rahul.s@techcorp.in',
    itemsCount: 4,
    priority: 'High',
    priorityScore: 92,
    priorityBreakdown: {
      orderPriorityWeight: 28,
      deadlineUrgencyWeight: 24,
      stockAvailabilityWeight: 20,
      locationDistanceWeight: 20,
      totalScore: 92,
      level: 'High',
      label: 'PICK FIRST - Priority SLA Fast-Track'
    },
    status: 'Pending',
    deadlineMinutesRemaining: 35,
    deadlineTimestamp: new Date(Date.now() + 35 * 60 * 1000).toISOString(),
    estimatedPickingTimeMinutes: 4.8,
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    items: [
      {
        id: 'item-1024-1',
        orderId: 1024,
        productId: 'prod-01',
        productName: 'Laptop (Ultrabook Core-i7 16GB)',
        sku: 'LAP-PRO-15',
        locationId: 'A1-Shelf-03',
        locationLabel: 'A1-Shelf-03',
        quantity: 1,
        picked: false,
        status: 'pending',
        unitPrice: 1199,
        weightKg: 1.8
      },
      {
        id: 'item-1024-2',
        orderId: 1024,
        productId: 'prod-02',
        productName: 'Keyboard (Mechanical RGB Pro)',
        sku: 'KB-MECH-RGB',
        locationId: 'A2-Shelf-05',
        locationLabel: 'A2-Shelf-05',
        quantity: 1,
        picked: false,
        status: 'pending',
        unitPrice: 89.99,
        weightKg: 0.9
      },
      {
        id: 'item-1024-3',
        orderId: 1024,
        productId: 'prod-03',
        productName: 'Mouse (Ergonomic Wireless Optical)',
        sku: 'MOU-OPT-WIR',
        locationId: 'A1-Shelf-07',
        locationLabel: 'A1-Shelf-07',
        quantity: 1,
        picked: false,
        status: 'pending',
        unitPrice: 34.50,
        weightKg: 0.15
      },
      {
        id: 'item-1024-4',
        orderId: 1024,
        productId: 'prod-04',
        productName: 'Monitor (27" 4K IPS Gaming Display)',
        sku: 'MON-4K-27G',
        locationId: 'B2-Shelf-02',
        locationLabel: 'B2-Shelf-02',
        quantity: 1,
        picked: false,
        status: 'pending',
        unitPrice: 349.99,
        weightKg: 5.4
      }
    ]
  },
  {
    id: 1025,
    orderNumber: 1025,
    customerName: 'Priya Patel',
    customerEmail: 'priya.p@innovate.org',
    itemsCount: 3,
    priority: 'Urgent',
    priorityScore: 97,
    priorityBreakdown: {
      orderPriorityWeight: 35,
      deadlineUrgencyWeight: 25,
      stockAvailabilityWeight: 18,
      locationDistanceWeight: 19,
      totalScore: 97,
      level: 'Urgent',
      label: 'CRITICAL EXPRESS SHIPMENT'
    },
    status: 'Pending',
    deadlineMinutesRemaining: 18,
    deadlineTimestamp: new Date(Date.now() + 18 * 60 * 1000).toISOString(),
    estimatedPickingTimeMinutes: 3.5,
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    items: [
      {
        id: 'item-1025-1',
        orderId: 1025,
        productId: 'prod-03',
        productName: 'Mouse (Ergonomic Wireless Optical)',
        sku: 'MOU-OPT-WIR',
        locationId: 'A1-Shelf-07',
        locationLabel: 'A1-Shelf-07',
        quantity: 2,
        picked: false,
        status: 'pending',
        unitPrice: 34.50,
        weightKg: 0.3
      },
      {
        id: 'item-1025-2',
        orderId: 1025,
        productId: 'prod-06',
        productName: 'USB Hub (7-Port Powered USB-C 100W)',
        sku: 'HUB-USB-7P',
        locationId: 'B1-Shelf-04',
        locationLabel: 'B1-Shelf-04',
        quantity: 1,
        picked: false,
        status: 'pending',
        unitPrice: 49.00,
        weightKg: 0.25
      },
      {
        id: 'item-1025-3',
        orderId: 1025,
        productId: 'prod-08',
        productName: 'Webcam (4K UltraHD Streaming)',
        sku: 'CAM-4K-STR',
        locationId: 'A3-Shelf-04',
        locationLabel: 'A3-Shelf-04',
        quantity: 1,
        picked: false,
        status: 'pending',
        unitPrice: 119.00,
        weightKg: 0.3
      }
    ]
  },
  {
    id: 1026,
    orderNumber: 1026,
    customerName: 'Marcus Vance',
    customerEmail: 'm.vance@logix.com',
    itemsCount: 2,
    priority: 'Medium',
    priorityScore: 71,
    priorityBreakdown: {
      orderPriorityWeight: 18,
      deadlineUrgencyWeight: 15,
      stockAvailabilityWeight: 20,
      locationDistanceWeight: 18,
      totalScore: 71,
      level: 'Medium',
      label: 'Standard Scheduled Dispatch'
    },
    status: 'Pending',
    deadlineMinutesRemaining: 140,
    deadlineTimestamp: new Date(Date.now() + 140 * 60 * 1000).toISOString(),
    estimatedPickingTimeMinutes: 2.8,
    createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    items: [
      {
        id: 'item-1026-1',
        orderId: 1026,
        productId: 'prod-05',
        productName: 'Barcode Scanner (Industrial 2D QR)',
        sku: 'SCAN-IND-2D',
        locationId: 'C1-Shelf-01',
        locationLabel: 'C1-Shelf-01',
        quantity: 2,
        picked: false,
        status: 'pending',
        unitPrice: 145.00,
        weightKg: 0.8
      },
      {
        id: 'item-1026-2',
        orderId: 1026,
        productId: 'prod-06',
        productName: 'USB Hub (7-Port Powered USB-C 100W)',
        sku: 'HUB-USB-7P',
        locationId: 'B1-Shelf-04',
        locationLabel: 'B1-Shelf-04',
        quantity: 1,
        picked: false,
        status: 'pending',
        unitPrice: 49.00,
        weightKg: 0.25
      }
    ]
  },
  {
    id: 1027,
    orderNumber: 1027,
    customerName: 'Elena Rostova',
    customerEmail: 'elena.r@enterprise.io',
    itemsCount: 3,
    priority: 'Normal',
    priorityScore: 54,
    priorityBreakdown: {
      orderPriorityWeight: 10,
      deadlineUrgencyWeight: 8,
      stockAvailabilityWeight: 18,
      locationDistanceWeight: 18,
      totalScore: 54,
      level: 'Normal',
      label: 'Batch Wave Queue'
    },
    status: 'Pending',
    deadlineMinutesRemaining: 280,
    deadlineTimestamp: new Date(Date.now() + 280 * 60 * 1000).toISOString(),
    estimatedPickingTimeMinutes: 4.1,
    createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    items: [
      {
        id: 'item-1027-1',
        orderId: 1027,
        productId: 'prod-01',
        productName: 'Laptop (Ultrabook Core-i7 16GB)',
        sku: 'LAP-PRO-15',
        locationId: 'A1-Shelf-03',
        locationLabel: 'A1-Shelf-03',
        quantity: 1,
        picked: false,
        status: 'pending',
        unitPrice: 1199,
        weightKg: 1.8
      },
      {
        id: 'item-1027-2',
        orderId: 1027,
        productId: 'prod-02',
        productName: 'Keyboard (Mechanical RGB Pro)',
        sku: 'KB-MECH-RGB',
        locationId: 'A2-Shelf-05',
        locationLabel: 'A2-Shelf-05',
        quantity: 1,
        picked: false,
        status: 'pending',
        unitPrice: 89.99,
        weightKg: 0.9
      },
      {
        id: 'item-1027-3',
        orderId: 1027,
        productId: 'prod-07',
        productName: 'Headset (ANC Wireless Studio)',
        sku: 'HEAD-NC-700',
        locationId: 'A2-Shelf-08',
        locationLabel: 'A2-Shelf-08',
        quantity: 2,
        picked: false,
        status: 'pending',
        unitPrice: 199.00,
        weightKg: 0.7
      }
    ]
  }
];

export const INITIAL_BOTTLENECKS: WarehouseBottleneck[] = [
  {
    id: 'bot-01',
    zone: 'Zone A2',
    locationId: 'A2-Shelf-05',
    severity: 'critical',
    title: 'Zone A2 High Traffic Congestion',
    description: 'Zone A2 has 35% more picking activity than other zones due to co-locating popular keyboards and chargers.',
    metric: '+35% Pick Density vs Zone Avg',
    recommendation: 'Redistribute frequently picked products (Mechanical Keyboards) closer to the Packing Station or split across Aisle B1.',
    affectedLocations: ['A2-Shelf-05', 'A2-Shelf-02', 'A2-Shelf-08'],
    affectedProducts: ['Keyboard (Mechanical RGB Pro)', 'USB-C Fast Chargers'],
    mitigationAction: 'Re-slot Keyboard inventory to Aisle B1'
  },
  {
    id: 'bot-02',
    zone: 'Zone A2 (Shelf 08)',
    locationId: 'A2-Shelf-08',
    severity: 'high',
    title: 'Low Stock Anomaly on Fast-Mover',
    description: 'Active inventory for ANC Headset dropped below safe replenishment threshold (4 units remaining).',
    metric: '4 units left (Threshold: 15)',
    recommendation: 'Trigger immediate automated internal transfer from Overflow Rack C3-Shelf-02 (12 units staged).',
    affectedLocations: ['A2-Shelf-08', 'C3-Shelf-02'],
    affectedProducts: ['Headset (ANC Wireless Studio)'],
    mitigationAction: 'Transfer 12 units from C3-Shelf-02'
  },
  {
    id: 'bot-03',
    zone: 'Packing Station 1',
    locationId: 'PACK-01',
    severity: 'medium',
    title: 'Packing Inflow Queue Spike',
    description: 'Arrival rate of picked carts exceeds sealing throughput by 18% during afternoon peak shift.',
    metric: '4.2 carts queued (Target: < 2)',
    recommendation: 'Enable dual-operator mode on Packing Station 2 to prevent picker wait time.',
    affectedLocations: ['PACK-01', 'PACK-02'],
    affectedProducts: ['All Multi-item Baskets'],
    mitigationAction: 'Activate Auxiliary Packing Station 2'
  }
];

export const INITIAL_RECOMMENDATIONS: AIRecommendation[] = [
  {
    id: 'rec-01',
    type: 'slotting',
    title: 'Re-slot Fast-Moving Mouse to Front Rack A1-01',
    description: 'Move Wireless Optical Mouse inventory from A1-Shelf-07 to A1-Shelf-01 closer to the main thoroughfare.',
    impact: 'Estimated walking reduction: 18.5 meters per order (~3.2 km/day saved across all pickers).',
    reasoning: 'Product has top 5% pick frequency (48 picks/day). Moving it 100px closer to the entrance reduces roundtrip traversal.',
    actionLabel: 'Apply Slotting Update',
    priority: 'high',
    generatedBy: 'gemini',
    timestamp: new Date().toISOString()
  },
  {
    id: 'rec-02',
    type: 'workforce',
    title: 'Zone A2 High Activity Alert: Allocate Secondary Picker',
    description: 'Aisle A2 is experiencing high simultaneous pick demand with 6 active lines assigned.',
    impact: 'Prevents cart collisions and reduces average aisle wait delay by 42%.',
    reasoning: 'Pick density index in A2 is 88/100. Adding a dedicated runner for zone A clears bottleneck in under 12 minutes.',
    actionLabel: 'Assign Backup Picker',
    priority: 'high',
    generatedBy: 'rule-engine',
    timestamp: new Date().toISOString()
  },
  {
    id: 'rec-03',
    type: 'priority',
    title: 'Fast-Track Order #1024 Shipping SLA',
    description: 'Order #1024 contains 4 multi-zone items with 35 min remaining to Carrier Cutoff.',
    impact: 'Eliminates late dispatch penalty; preserves 99.8% on-time delivery rate.',
    reasoning: 'Calculated urgency score is 92/100. High-value customer with guaranteed same-day delivery tier.',
    actionLabel: 'Elevate to Urgent Priority',
    priority: 'high',
    generatedBy: 'gemini',
    timestamp: new Date().toISOString()
  },
  {
    id: 'rec-04',
    type: 'stock',
    title: 'Replenish ANC Headsets from Overflow C3',
    description: 'Transfer 12 units of SKU HEAD-NC-700 from C3-Shelf-02 to active picking bay A2-Shelf-08.',
    impact: 'Prevents 3 pending orders from entering partial-fulfillment or substitution state.',
    reasoning: 'Primary pick slot has 4 units left while wave demand for today expects 7 units.',
    actionLabel: 'Create Transfer Task',
    priority: 'medium',
    generatedBy: 'gemini',
    timestamp: new Date().toISOString()
  }
];

export const INITIAL_STATS: WarehouseStats = {
  averagePickingTimeMin: 6.4,
  averageWalkingDistanceM: 98,
  ordersPickedToday: 54,
  pickingAccuracyPercent: 99.2,
  delayedOrdersCount: 0,
  bottleneckZonesCount: 2,
  totalInventoryUnits: 624,
  totalDistanceSavedKm: 14.8,
  activeWorkersCount: 5
};

export const INITIAL_HISTORY: PickingHistoryRecord[] = [
  {
    id: 'hist-101',
    orderId: 1020,
    customerName: 'Aarav Mehta',
    completedAt: new Date(Date.now() - 75 * 60 * 1000).toISOString(),
    itemsCount: 5,
    walkingDistanceM: 84,
    durationMinutes: 5.2,
    accuracy: 100,
    pickerName: 'Devon Miles (Picker #4)',
    status: 'Shipped'
  },
  {
    id: 'hist-102',
    orderId: 1021,
    customerName: 'Chloe Bennett',
    completedAt: new Date(Date.now() - 48 * 60 * 1000).toISOString(),
    itemsCount: 3,
    walkingDistanceM: 62,
    durationMinutes: 3.8,
    accuracy: 100,
    pickerName: 'Sarah Jenkins (Picker #2)',
    status: 'Shipped'
  },
  {
    id: 'hist-103',
    orderId: 1022,
    customerName: 'Kenji Sato',
    completedAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    itemsCount: 4,
    walkingDistanceM: 92,
    durationMinutes: 6.1,
    accuracy: 100,
    pickerName: 'Devon Miles (Picker #4)',
    status: 'Completed'
  }
];
