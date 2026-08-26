import {
  FixedAsset,
  AssetTransferRecord,
  AssetMaintenanceRecord,
  ConsumableMaterial,
  StockTransaction,
  ResponsiblePerson,
  AssetLocation,
  AssetDashboardStats,
  AssetCategory,
  AssetCondition,
  AssetStatus,
  MaterialCategory,
  StockTransactionType,
  AuditLog,
  IsoDateTime
} from '../types';
import { db } from './db';

// Category code mappings for deterministic code generation
const ASSET_CATEGORY_CODES: Record<AssetCategory, string> = {
  FURNITURE: 'FUR',
  IT_EQUIPMENT: 'IT',
  ELECTRONICS: 'ELE',
  LAB_EQUIPMENT: 'LAB',
  TEACHING_AID: 'TCH',
  MEDICAL_EQUIPMENT: 'MED',
  NETWORKING: 'NET',
  OFFICE_EQUIPMENT: 'OFF',
  VEHICLE: 'VEH',
  OTHER: 'AST'
};

const MATERIAL_CATEGORY_CODES: Record<MaterialCategory, string> = {
  STATIONERY: 'STN',
  PRINTING_SUPPLIES: 'PRN',
  OFFICE_SUPPLIES: 'OFF',
  CLEANING_HYGIENE: 'CLN',
  LAB_CONSUMABLES: 'LAB',
  MEDICAL_SUPPLIES: 'MED',
  ELECTRICAL_HARDWARE: 'ELC',
  TEACHING_SUPPLIES: 'TCH',
  OTHER: 'MAT'
};

// Initial Seed Locations for Nekemte and Dire Dawa Campuses
export const initialAssetLocations: AssetLocation[] = [
  // Nekemte Locations
  {
    id: 'loc_nk_01',
    code: 'NK-STR-01',
    name: 'Nekemte Central Store',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    building: 'Main Administration Block',
    floor: 'Ground Floor',
    roomOrArea: 'Store Room G-04',
    type: 'STORE',
    description: 'Central receiving, inventory holding & distribution store',
    active: true,
    createdAt: '2026-01-01T08:00:00.000Z'
  },
  {
    id: 'loc_nk_02',
    code: 'NK-REG-01',
    name: 'Registrar & Admissions Office',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    building: 'Main Administration Block',
    floor: '1st Floor',
    roomOrArea: 'Office 102',
    type: 'OFFICE',
    description: 'Student records, enrollment and graduation office',
    active: true,
    createdAt: '2026-01-01T08:00:00.000Z'
  },
  {
    id: 'loc_nk_03',
    code: 'NK-FIN-01',
    name: 'Finance & Accounts Office',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    building: 'Main Administration Block',
    floor: '1st Floor',
    roomOrArea: 'Office 105',
    type: 'OFFICE',
    description: 'Finance cashier, bank reconciliation and accounting',
    active: true,
    createdAt: '2026-01-01T08:00:00.000Z'
  },
  {
    id: 'loc_nk_04',
    code: 'NK-LAB-01',
    name: 'Computer Science & ICT Lab 1',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    building: 'Academic Building A',
    floor: '2nd Floor',
    roomOrArea: 'Lab 201',
    type: 'LAB',
    description: 'Networked computer laboratory for programming & TVET ICT courses',
    active: true,
    createdAt: '2026-01-01T08:00:00.000Z'
  },
  {
    id: 'loc_nk_05',
    code: 'NK-LAB-02',
    name: 'Health Sciences & Nursing Skills Lab',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    building: 'Academic Building B',
    floor: 'Ground Floor',
    roomOrArea: 'Lab G-01',
    type: 'LAB',
    description: 'Demonstration and practical skills lab for Nursing and Pharmacy programs',
    active: true,
    createdAt: '2026-01-01T08:00:00.000Z'
  },
  {
    id: 'loc_nk_06',
    code: 'NK-HAL-01',
    name: 'Main Amphitheater / Lecture Hall 1',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    building: 'Academic Building A',
    floor: '1st Floor',
    roomOrArea: 'Hall 101',
    type: 'AUDITORIUM',
    description: '150-seat lecture hall with multimedia projector',
    active: true,
    createdAt: '2026-01-01T08:00:00.000Z'
  },
  {
    id: 'loc_nk_07',
    code: 'NK-LIB-01',
    name: 'Campus Library & Digital Center',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    building: 'Academic Building B',
    floor: '1st Floor',
    roomOrArea: 'Library Main Hall',
    type: 'LIBRARY',
    description: 'Study area, physical book shelves and e-library workstations',
    active: true,
    createdAt: '2026-01-01T08:00:00.000Z'
  },

  // Dire Dawa Locations
  {
    id: 'loc_dd_01',
    code: 'DD-STR-01',
    name: 'Dire Dawa Central Store',
    campusId: 'dire_dawa',
    campusName: 'Dire Dawa Campus',
    building: 'Ozzie Plaza',
    floor: '3rd Floor',
    roomOrArea: 'Store Room 308',
    type: 'STORE',
    description: 'Campus store and supply repository',
    active: true,
    createdAt: '2026-01-01T08:00:00.000Z'
  },
  {
    id: 'loc_dd_02',
    code: 'DD-REG-01',
    name: 'Registrar & Cashier Office',
    campusId: 'dire_dawa',
    campusName: 'Dire Dawa Campus',
    building: 'Ozzie Plaza',
    floor: '3rd Floor',
    roomOrArea: 'Office 301',
    type: 'OFFICE',
    description: 'Admissions and student registration desk',
    active: true,
    createdAt: '2026-01-01T08:00:00.000Z'
  },
  {
    id: 'loc_dd_03',
    code: 'DD-LAB-01',
    name: 'ICT & Multimedia Lab',
    campusId: 'dire_dawa',
    campusName: 'Dire Dawa Campus',
    building: 'Ozzie Plaza',
    floor: '3rd Floor',
    roomOrArea: 'Lab 305',
    type: 'LAB',
    description: 'Computer training & online exam center',
    active: true,
    createdAt: '2026-01-01T08:00:00.000Z'
  },
  {
    id: 'loc_dd_04',
    code: 'DD-HAL-01',
    name: 'Executive Lecture Hall 301',
    campusId: 'dire_dawa',
    campusName: 'Dire Dawa Campus',
    building: 'Ozzie Plaza',
    floor: '3rd Floor',
    roomOrArea: 'Hall 301',
    type: 'CLASSROOM',
    description: 'Degree and TVET lecture auditorium',
    active: true,
    createdAt: '2026-01-01T08:00:00.000Z'
  }
];

// Initial Seed Responsible Personnel
export const initialResponsiblePersons: ResponsiblePerson[] = [
  {
    id: 'resp_nk_01',
    fullName: 'Tolasa Bekele',
    staffId: 'STF-NK-0012',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    department: 'Administration & Logistics',
    role: 'Head Storekeeper & Property Custodian',
    phone: '+251 91 765 4321',
    email: 'tolasa.bekele@olbright.edu.et',
    isStoreKeeper: true,
    isCustodian: true,
    active: true,
    createdAt: '2026-01-01T08:00:00.000Z'
  },
  {
    id: 'resp_nk_02',
    fullName: 'Dr. Chala Gemechu',
    staffId: 'STF-NK-0004',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    department: 'Computer Science',
    role: 'Department Head & ICT Lab Supervisor',
    phone: '+251 91 123 4567',
    email: 'chala.gemechu@olbright.edu.et',
    isStoreKeeper: false,
    isCustodian: true,
    active: true,
    createdAt: '2026-01-01T08:00:00.000Z'
  },
  {
    id: 'resp_nk_03',
    fullName: 'Sr. Aster Dibaba',
    staffId: 'STF-NK-0009',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    department: 'Nursing',
    role: 'Clinical Instructor & Health Lab Custodian',
    phone: '+251 92 345 6789',
    email: 'aster.dibaba@olbright.edu.et',
    isStoreKeeper: false,
    isCustodian: true,
    active: true,
    createdAt: '2026-01-01T08:00:00.000Z'
  },
  {
    id: 'resp_nk_04',
    fullName: 'Girma Tadesse',
    staffId: 'STF-NK-0002',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    department: 'Registrar Office',
    role: 'Associate Registrar Officer',
    phone: '+251 91 876 5432',
    email: 'girma.tadesse@olbright.edu.et',
    isStoreKeeper: false,
    isCustodian: true,
    active: true,
    createdAt: '2026-01-01T08:00:00.000Z'
  },
  {
    id: 'resp_dd_01',
    fullName: 'Ahmed Mohammed',
    staffId: 'STF-DD-0001',
    campusId: 'dire_dawa',
    campusName: 'Dire Dawa Campus',
    department: 'Administration',
    role: 'Campus Administrator & Property Officer',
    phone: '+251 91 578 3741',
    email: 'ahmed.mohammed@olbright.edu.et',
    isStoreKeeper: true,
    isCustodian: true,
    active: true,
    createdAt: '2026-01-01T08:00:00.000Z'
  },
  {
    id: 'resp_dd_02',
    fullName: 'Mulugeta Kebede',
    staffId: 'STF-DD-0005',
    campusId: 'dire_dawa',
    campusName: 'Dire Dawa Campus',
    department: 'Accounting and Finance',
    role: 'Senior Finance Officer & Cashier',
    phone: '+251 91 555 1234',
    email: 'mulugeta.kebede@olbright.edu.et',
    isStoreKeeper: false,
    isCustodian: true,
    active: true,
    createdAt: '2026-01-01T08:00:00.000Z'
  }
];

// Initial Seed Fixed Assets
export const initialFixedAssets: FixedAsset[] = [
  {
    id: 'ast_nk_001',
    assetCode: 'OLB-NK-IT-001',
    assetName: 'Dell OptiPlex 7090 Desktop Computer Set',
    category: 'IT_EQUIPMENT',
    description: 'Intel Core i7, 16GB RAM, 512GB SSD, 24" Dell Monitor, Keyboard & Mouse',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    departmentId: 'Computer Science',
    departmentName: 'Computer Science Department',
    location: 'Lab 201',
    building: 'Academic Building A',
    roomNumber: 'Lab 201',
    responsiblePersonId: 'resp_nk_02',
    responsiblePersonName: 'Dr. Chala Gemechu',
    responsiblePersonRole: 'Department Head & ICT Lab Supervisor',
    responsiblePersonPhone: '+251 91 123 4567',
    status: 'IN_USE',
    condition: 'EXCELLENT',
    acquisitionDate: '2025-09-15',
    quantity: 1,
    serialNumber: 'DL-OPT-7090-8831',
    model: 'OptiPlex 7090 Tower',
    manufacturer: 'Dell Inc.',
    supplier: 'Ethio Telecom Tech Solutions',
    purchaseInvoiceNumber: 'INV-2025-901',
    estimatedCostETB: 85000,
    notes: 'Configured with Ubuntu Linux & Windows Dual Boot for Programming courses',
    createdBy: 'System Architect',
    createdAt: '2025-09-15T09:00:00.000Z',
    updatedBy: 'System Architect',
    updatedAt: '2026-01-10T10:00:00.000Z'
  },
  {
    id: 'ast_nk_002',
    assetCode: 'OLB-NK-IT-002',
    assetName: 'HP LaserJet Pro MFP M428fdw Multifunction Printer',
    category: 'OFFICE_EQUIPMENT',
    description: 'Heavy duty monochrome duplex printer, scanner and copier for student documents & transcripts',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    departmentId: 'Registrar Office',
    departmentName: 'Registrar Office',
    location: 'Office 102',
    building: 'Main Administration Block',
    roomNumber: 'Office 102',
    responsiblePersonId: 'resp_nk_04',
    responsiblePersonName: 'Girma Tadesse',
    responsiblePersonRole: 'Associate Registrar Officer',
    responsiblePersonPhone: '+251 91 876 5432',
    status: 'IN_USE',
    condition: 'GOOD',
    acquisitionDate: '2025-08-20',
    quantity: 1,
    serialNumber: 'HP-M428-VND-4192',
    model: 'LaserJet Pro MFP M428fdw',
    manufacturer: 'HP Inc.',
    supplier: 'Addis Office Machines',
    purchaseInvoiceNumber: 'INV-2025-782',
    estimatedCostETB: 62000,
    notes: 'Dedicated for printing official student ID cards, admission letters and grade reports',
    createdBy: 'System Architect',
    createdAt: '2025-08-20T10:30:00.000Z',
    updatedBy: 'System Architect',
    updatedAt: '2026-01-12T11:00:00.000Z'
  },
  {
    id: 'ast_nk_003',
    assetCode: 'OLB-NK-LAB-001',
    assetName: 'Olympus CX23 Binocular Biological Microscope',
    category: 'LAB_EQUIPMENT',
    description: 'LED illumination, 4x, 10x, 40x, 100x oil immersion objectives with dust cover',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    departmentId: 'Nursing',
    departmentName: 'Nursing & Health Sciences',
    location: 'Lab G-01',
    building: 'Academic Building B',
    roomNumber: 'Lab G-01',
    responsiblePersonId: 'resp_nk_03',
    responsiblePersonName: 'Sr. Aster Dibaba',
    responsiblePersonRole: 'Clinical Instructor & Health Lab Custodian',
    responsiblePersonPhone: '+251 92 345 6789',
    status: 'IN_USE',
    condition: 'EXCELLENT',
    acquisitionDate: '2025-10-05',
    quantity: 1,
    serialNumber: 'OLY-CX23-99412',
    model: 'CX23LEDRFS1',
    manufacturer: 'Olympus Corporation',
    supplier: 'National Medical Equipment Imports',
    purchaseInvoiceNumber: 'INV-2025-1104',
    estimatedCostETB: 120000,
    notes: 'Used for Microbiology and Parasitology practical classes',
    createdBy: 'System Architect',
    createdAt: '2025-10-05T14:00:00.000Z',
    updatedBy: 'System Architect',
    updatedAt: '2026-01-15T09:30:00.000Z'
  },
  {
    id: 'ast_nk_004',
    assetCode: 'OLB-NK-ELE-001',
    assetName: 'Epson EB-X51 High-Lumen 3LCD Projector',
    category: 'ELECTRONICS',
    description: '3800 Lumens XGA HDMI multimedia projector installed with ceiling mount',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    departmentId: 'Academic Affairs',
    departmentName: 'Academic Affairs & Timetable',
    location: 'Hall 101',
    building: 'Academic Building A',
    roomNumber: 'Hall 101',
    responsiblePersonId: 'resp_nk_01',
    responsiblePersonName: 'Tolasa Bekele',
    responsiblePersonRole: 'Head Storekeeper & Property Custodian',
    responsiblePersonPhone: '+251 91 765 4321',
    status: 'IN_USE',
    condition: 'GOOD',
    acquisitionDate: '2025-07-10',
    quantity: 1,
    serialNumber: 'EPS-EB-X51-2918',
    model: 'EB-X51',
    manufacturer: 'Epson',
    supplier: 'Oromia Electronic Center',
    purchaseInvoiceNumber: 'INV-2025-442',
    estimatedCostETB: 48000,
    notes: 'Equipped with wireless presentation dongle and VGA/HDMI wall faceplate',
    createdBy: 'System Architect',
    createdAt: '2025-07-10T11:00:00.000Z',
    updatedBy: 'System Architect',
    updatedAt: '2026-01-18T14:20:00.000Z'
  },
  {
    id: 'ast_nk_005',
    assetCode: 'OLB-NK-FUR-001',
    assetName: 'Heavy Duty 3-Seater Integrated Student Bench & Desk Unit',
    category: 'FURNITURE',
    description: 'Steel frame with laminated solid wood top and book shelf rack, 3-student capacity',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    departmentId: 'Administration & Logistics',
    departmentName: 'Campus Logistics',
    location: 'Hall 101',
    building: 'Academic Building A',
    roomNumber: 'Hall 101',
    responsiblePersonId: 'resp_nk_01',
    responsiblePersonName: 'Tolasa Bekele',
    responsiblePersonRole: 'Head Storekeeper & Property Custodian',
    responsiblePersonPhone: '+251 91 765 4321',
    status: 'IN_USE',
    condition: 'EXCELLENT',
    acquisitionDate: '2025-06-01',
    quantity: 25,
    manufacturer: 'Nekemte Metal & Woodwork Enterprise',
    estimatedCostETB: 125000,
    notes: 'Batch of 25 student benches assigned to Lecture Hall 101',
    createdBy: 'System Architect',
    createdAt: '2025-06-01T08:00:00.000Z',
    updatedBy: 'System Architect',
    updatedAt: '2026-01-05T09:00:00.000Z'
  },
  {
    id: 'ast_nk_006',
    assetCode: 'OLB-NK-NET-001',
    assetName: 'Cisco Catalyst 2960-X 24-Port Gigabit Managed Switch',
    category: 'NETWORKING',
    description: '24 x 10/100/1000 Gigabit Ethernet ports with 4 x 1G SFP uplinks and rackmount kit',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    departmentId: 'ICT Infrastructure',
    departmentName: 'Campus ICT Division',
    location: 'Server Room A-10',
    building: 'Main Administration Block',
    roomNumber: 'Server Room A-10',
    responsiblePersonId: 'resp_nk_02',
    responsiblePersonName: 'Dr. Chala Gemechu',
    responsiblePersonRole: 'Department Head & ICT Lab Supervisor',
    responsiblePersonPhone: '+251 91 123 4567',
    status: 'IN_USE',
    condition: 'EXCELLENT',
    acquisitionDate: '2025-08-15',
    quantity: 1,
    serialNumber: 'CSC-2960X-FOC2194',
    model: 'WS-C2960X-24TS-L',
    manufacturer: 'Cisco Systems',
    supplier: 'Ethio Telecom Enterprise',
    estimatedCostETB: 95000,
    notes: 'Core distribution switch connecting Computer Lab and Administrative LAN',
    createdBy: 'System Architect',
    createdAt: '2025-08-15T09:00:00.000Z',
    updatedBy: 'System Architect',
    updatedAt: '2026-01-08T16:00:00.000Z'
  },
  {
    id: 'ast_nk_007',
    assetCode: 'OLB-NK-FUR-002',
    assetName: 'Executive Swivel High-Back Ergonomic Office Chair',
    category: 'FURNITURE',
    description: 'Breathable mesh back, adjustable lumbar support, 3D armrests and pneumatic height control',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    departmentId: 'Finance',
    departmentName: 'Finance Department',
    location: 'Office 105',
    building: 'Main Administration Block',
    roomNumber: 'Office 105',
    responsiblePersonId: 'resp_nk_01',
    responsiblePersonName: 'Tolasa Bekele',
    responsiblePersonRole: 'Head Storekeeper & Property Custodian',
    responsiblePersonPhone: '+251 91 765 4321',
    status: 'IN_STORE',
    condition: 'NEW',
    acquisitionDate: '2026-01-10',
    quantity: 4,
    manufacturer: 'Moda Office Furniture',
    supplier: 'Addis Trading PLC',
    estimatedCostETB: 36000,
    notes: 'Received in Central Store for allocation to incoming academic department chairs',
    createdBy: 'System Architect',
    createdAt: '2026-01-10T11:00:00.000Z',
    updatedBy: 'System Architect',
    updatedAt: '2026-01-10T11:00:00.000Z'
  },
  {
    id: 'ast_nk_008',
    assetCode: 'OLB-NK-ELE-002',
    assetName: 'APC Smart-UPS 1500VA LCD Battery Backup',
    category: 'ELECTRONICS',
    description: '1500VA / 1000W Pure Sine Wave uninterruptible power supply',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    departmentId: 'ICT Infrastructure',
    departmentName: 'Campus ICT Division',
    location: 'Store Room G-04',
    building: 'Main Administration Block',
    roomNumber: 'Store Room G-04',
    responsiblePersonId: 'resp_nk_01',
    responsiblePersonName: 'Tolasa Bekele',
    responsiblePersonRole: 'Head Storekeeper & Property Custodian',
    responsiblePersonPhone: '+251 91 765 4321',
    status: 'UNDER_REPAIR',
    condition: 'UNDER_REPAIR',
    acquisitionDate: '2025-05-12',
    quantity: 1,
    serialNumber: 'APC-SMT-1500-4819',
    model: 'SMT1500I',
    manufacturer: 'Schneider Electric / APC',
    estimatedCostETB: 42000,
    notes: 'Internal 12V 9Ah battery bank sent for scheduled cell replacement with authorized technician',
    createdBy: 'System Architect',
    createdAt: '2025-05-12T10:00:00.000Z',
    updatedBy: 'Tolasa Bekele',
    updatedAt: '2026-01-20T14:15:00.000Z'
  },

  // Dire Dawa Fixed Assets
  {
    id: 'ast_dd_001',
    assetCode: 'OLB-DD-IT-001',
    assetName: 'HP ProDesk 400 G7 Microtower Desktop Workstation',
    category: 'IT_EQUIPMENT',
    description: 'Intel Core i5 10th Gen, 8GB RAM, 256GB SSD + 1TB HDD, 21.5" HP LED Monitor',
    campusId: 'dire_dawa',
    campusName: 'Dire Dawa Campus',
    departmentId: 'Accounting and Finance',
    departmentName: 'Accounting & Finance Department',
    location: 'Office 301',
    building: 'Ozzie Plaza',
    roomNumber: 'Office 301',
    responsiblePersonId: 'resp_dd_02',
    responsiblePersonName: 'Mulugeta Kebede',
    responsiblePersonRole: 'Senior Finance Officer & Cashier',
    responsiblePersonPhone: '+251 91 555 1234',
    status: 'IN_USE',
    condition: 'EXCELLENT',
    acquisitionDate: '2025-09-01',
    quantity: 1,
    serialNumber: 'HP-PD400-88123',
    model: 'ProDesk 400 G7 MT',
    manufacturer: 'HP Inc.',
    supplier: 'Eastern Computer Center Dire Dawa',
    purchaseInvoiceNumber: 'INV-DD-2025-104',
    estimatedCostETB: 68000,
    notes: 'Used for student fee accounting, bank deposit reconciliations and receipt verification',
    createdBy: 'System Architect',
    createdAt: '2025-09-01T09:00:00.000Z',
    updatedBy: 'System Architect',
    updatedAt: '2026-01-14T10:00:00.000Z'
  },
  {
    id: 'ast_dd_002',
    assetCode: 'OLB-DD-IT-002',
    assetName: 'Canon imageRUNNER 2206 Multifunction Heavy Duty Photocopier',
    category: 'OFFICE_EQUIPMENT',
    description: 'A3/A4 High speed copier, network printer and color scanner with automatic document feeder',
    campusId: 'dire_dawa',
    campusName: 'Dire Dawa Campus',
    departmentId: 'Administration',
    departmentName: 'Dire Dawa Campus Administration',
    location: 'Office 301',
    building: 'Ozzie Plaza',
    floor: '3rd Floor',
    roomNumber: 'Office 301',
    responsiblePersonId: 'resp_dd_01',
    responsiblePersonName: 'Ahmed Mohammed',
    responsiblePersonRole: 'Campus Administrator & Property Officer',
    responsiblePersonPhone: '+251 91 578 3741',
    status: 'IN_USE',
    condition: 'EXCELLENT',
    acquisitionDate: '2025-08-10',
    quantity: 1,
    serialNumber: 'CAN-IR-2206-3918',
    model: 'imageRUNNER 2206',
    manufacturer: 'Canon Inc.',
    supplier: 'Dire Dawa Business Equipment',
    estimatedCostETB: 145000,
    notes: 'High capacity copier used for exam papers, curriculum handouts and official certificates',
    createdBy: 'System Architect',
    createdAt: '2025-08-10T10:00:00.000Z',
    updatedBy: 'System Architect',
    updatedAt: '2026-01-15T12:00:00.000Z'
  },
  {
    id: 'ast_dd_003',
    assetCode: 'OLB-DD-ELE-001',
    assetName: 'BenQ MH560 3800 ANSI Lumens Full HD Projector',
    category: 'ELECTRONICS',
    description: '1080p Full HD Classroom projector with ceiling mount & motorized 100-inch projection screen',
    campusId: 'dire_dawa',
    campusName: 'Dire Dawa Campus',
    departmentId: 'Academic Affairs',
    departmentName: 'Dire Dawa Academic Division',
    location: 'Hall 301',
    building: 'Ozzie Plaza',
    roomNumber: 'Hall 301',
    responsiblePersonId: 'resp_dd_01',
    responsiblePersonName: 'Ahmed Mohammed',
    responsiblePersonRole: 'Campus Administrator & Property Officer',
    responsiblePersonPhone: '+251 91 578 3741',
    status: 'IN_USE',
    condition: 'GOOD',
    acquisitionDate: '2025-08-25',
    quantity: 1,
    serialNumber: 'BNQ-MH560-77312',
    model: 'MH560',
    manufacturer: 'BenQ Corporation',
    estimatedCostETB: 52000,
    notes: 'Installed in Lecture Hall 301 for Degree and TVET lectures',
    createdBy: 'System Architect',
    createdAt: '2025-08-25T11:00:00.000Z',
    updatedBy: 'System Architect',
    updatedAt: '2026-01-16T15:00:00.000Z'
  }
];

// Initial Seed Consumable Materials
export const initialConsumableMaterials: ConsumableMaterial[] = [
  // Nekemte Consumables
  {
    id: 'mat_nk_001',
    materialCode: 'MAT-NK-STN-001',
    materialName: 'A4 Photocopy Paper 80gsm (Double A / Paperline)',
    category: 'STATIONERY',
    unit: 'REAM',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    storageLocation: 'Central Store Nekemte - Shelf A1',
    minimumStockLevel: 20,
    currentBalance: 85,
    description: 'Premium quality 80gsm white printing paper for examinations, transcripts and office forms',
    supplier: 'Berhanena Selam Printing Supply',
    unitCostETB: 650,
    notes: '500 sheets per ream, packed 5 reams per box',
    createdBy: 'Tolasa Bekele',
    createdAt: '2026-01-01T08:00:00.000Z',
    updatedAt: '2026-01-20T10:00:00.000Z'
  },
  {
    id: 'mat_nk_002',
    materialCode: 'MAT-NK-STN-002',
    materialName: 'Whiteboard Dry Erase Markers (Blue, Black, Red)',
    category: 'STATIONERY',
    unit: 'BOX',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    storageLocation: 'Central Store Nekemte - Shelf A3',
    minimumStockLevel: 15,
    currentBalance: 32,
    description: 'Non-toxic low odor refillable whiteboard marker pens for instructor classroom use',
    supplier: 'Addis Educational Supplies',
    unitCostETB: 380,
    notes: '12 markers per box (6 Blue, 4 Black, 2 Red)',
    createdBy: 'Tolasa Bekele',
    createdAt: '2026-01-01T08:00:00.000Z',
    updatedAt: '2026-01-18T14:30:00.000Z'
  },
  {
    id: 'mat_nk_003',
    materialCode: 'MAT-NK-PRN-001',
    materialName: 'HP 85A (CE285A) Black Laser Toner Cartridge',
    category: 'PRINTING_SUPPLIES',
    unit: 'PIECE',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    storageLocation: 'Central Store Nekemte - Shelf B2 (Secured)',
    minimumStockLevel: 5,
    currentBalance: 4, // Triggering low stock alert (balance <= minimum)
    description: 'High yield replacement toner for Registrar and Admissions office LaserJet printers',
    supplier: 'HP Authorized Partner Addis',
    unitCostETB: 2800,
    notes: 'Yield: Approx 1,600 standard pages at 5% coverage',
    createdBy: 'Tolasa Bekele',
    createdAt: '2026-01-01T08:00:00.000Z',
    updatedAt: '2026-01-22T09:15:00.000Z'
  },
  {
    id: 'mat_nk_004',
    materialCode: 'MAT-NK-MED-001',
    materialName: 'Disposable Nitrile Examination Gloves (Medium)',
    category: 'MEDICAL_SUPPLIES',
    unit: 'BOX',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    storageLocation: 'Central Store Nekemte - Medical Cabinet C1',
    minimumStockLevel: 10,
    currentBalance: 24,
    description: 'Powder-free medical grade examination gloves for Nursing and Health Sciences skills lab',
    supplier: 'Ethiopian Pharmaceuticals Supply Agency (EPSA)',
    unitCostETB: 450,
    notes: '100 gloves per box (50 pairs)',
    createdBy: 'Sr. Aster Dibaba',
    createdAt: '2026-01-01T08:00:00.000Z',
    updatedAt: '2026-01-19T11:00:00.000Z'
  },
  {
    id: 'mat_nk_005',
    materialCode: 'MAT-NK-OFF-001',
    materialName: 'Plastic ID Card Heat Lamination Pouches (Credit Card Size)',
    category: 'OFFICE_SUPPLIES',
    unit: 'PACK',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    storageLocation: 'Registrar Office Storage Cabinet',
    minimumStockLevel: 8,
    currentBalance: 18,
    description: '150 micron thermal laminate pouches for official student ID card production',
    supplier: 'Identity Solutions Ethiopia',
    unitCostETB: 550,
    notes: '100 pouches per pack with magnetic stripe overlay',
    createdBy: 'Girma Tadesse',
    createdAt: '2026-01-01T08:00:00.000Z',
    updatedAt: '2026-01-15T16:00:00.000Z'
  },

  // Dire Dawa Consumables
  {
    id: 'mat_dd_001',
    materialCode: 'MAT-DD-STN-001',
    materialName: 'A4 Photocopy Paper 80gsm (Double A)',
    category: 'STATIONERY',
    unit: 'REAM',
    campusId: 'dire_dawa',
    campusName: 'Dire Dawa Campus',
    storageLocation: 'Dire Dawa Store Room 308 - Shelf 1',
    minimumStockLevel: 15,
    currentBalance: 48,
    description: 'Standard 80gsm photocopying reams for Dire Dawa exams & administrative work',
    supplier: 'Dire Dawa Stationery Wholesale',
    unitCostETB: 670,
    notes: '500 sheets per ream',
    createdBy: 'Ahmed Mohammed',
    createdAt: '2026-01-01T08:00:00.000Z',
    updatedAt: '2026-01-21T10:00:00.000Z'
  },
  {
    id: 'mat_dd_002',
    materialCode: 'MAT-DD-PRN-001',
    materialName: 'Canon NPG-59 Black Toner Cartridge',
    category: 'PRINTING_SUPPLIES',
    unit: 'PIECE',
    campusId: 'dire_dawa',
    campusName: 'Dire Dawa Campus',
    storageLocation: 'Dire Dawa Store Room 308 - Shelf 2',
    minimumStockLevel: 3,
    currentBalance: 2, // Low stock alert
    description: 'Toner bottle for Canon imageRUNNER 2206 heavy duty photocopier',
    supplier: 'Canon Dire Dawa Dealer',
    unitCostETB: 3400,
    notes: 'Yield approx 10,200 A4 pages',
    createdBy: 'Ahmed Mohammed',
    createdAt: '2026-01-01T08:00:00.000Z',
    updatedAt: '2026-01-20T15:00:00.000Z'
  },
  {
    id: 'mat_dd_003',
    materialCode: 'MAT-DD-CLN-001',
    materialName: 'Hospital Grade Surface Disinfectant & Floor Cleaner (5L)',
    category: 'CLEANING_HYGIENE',
    unit: 'BOTTLE',
    campusId: 'dire_dawa',
    campusName: 'Dire Dawa Campus',
    storageLocation: 'Dire Dawa Store Room 308 - Ground Rack',
    minimumStockLevel: 4,
    currentBalance: 9,
    description: 'Concentrated antibacterial floor and classroom desk sanitizer',
    supplier: 'Dire Clean Hygiene Products',
    unitCostETB: 850,
    notes: '5 Liter heavy duty container',
    createdBy: 'Ahmed Mohammed',
    createdAt: '2026-01-01T08:00:00.000Z',
    updatedAt: '2026-01-16T11:00:00.000Z'
  }
];

// Initial Seed Stock Transactions
export const initialStockTransactions: StockTransaction[] = [
  {
    id: 'stx_001',
    materialId: 'mat_nk_001',
    materialCode: 'MAT-NK-STN-001',
    materialName: 'A4 Photocopy Paper 80gsm (Double A / Paperline)',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    transactionType: 'RECEIVE',
    quantity: 100,
    unit: 'REAM',
    balanceBefore: 0,
    balanceAfter: 100,
    sourceOrSupplier: 'Berhanena Selam Printing Supply',
    referenceNumber: 'GRN-2026-001',
    recordedBy: 'Tolasa Bekele',
    authorizedBy: 'Campus Dean Nekemte',
    transactionDate: '2026-01-05T09:00:00.000Z',
    notes: 'Bulk semester opening intake received into Central Store',
    createdAt: '2026-01-05T09:00:00.000Z'
  },
  {
    id: 'stx_002',
    materialId: 'mat_nk_001',
    materialCode: 'MAT-NK-STN-001',
    materialName: 'A4 Photocopy Paper 80gsm (Double A / Paperline)',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    transactionType: 'ISSUE',
    quantity: 15,
    unit: 'REAM',
    balanceBefore: 100,
    balanceAfter: 85,
    department: 'Registrar Office',
    recipientName: 'Girma Tadesse',
    recipientRole: 'Associate Registrar Officer',
    responsiblePerson: 'Girma Tadesse',
    purpose: 'Printing new student application files, admission letters and student ID cards for 2025/26 intake',
    referenceNumber: 'ISS-2026-012',
    recordedBy: 'Tolasa Bekele',
    authorizedBy: 'Tolasa Bekele',
    transactionDate: '2026-01-12T10:30:00.000Z',
    notes: 'Authorized quarterly allocation for Registrar Division',
    createdAt: '2026-01-12T10:30:00.000Z'
  },
  {
    id: 'stx_003',
    materialId: 'mat_nk_003',
    materialCode: 'MAT-NK-PRN-001',
    materialName: 'HP 85A (CE285A) Black Laser Toner Cartridge',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    transactionType: 'RECEIVE',
    quantity: 6,
    unit: 'PIECE',
    balanceBefore: 0,
    balanceAfter: 6,
    sourceOrSupplier: 'HP Authorized Partner Addis',
    referenceNumber: 'GRN-2026-004',
    recordedBy: 'Tolasa Bekele',
    authorizedBy: 'Campus Administrator',
    transactionDate: '2026-01-06T11:00:00.000Z',
    notes: 'Quarterly procurement of laser cartridges',
    createdAt: '2026-01-06T11:00:00.000Z'
  },
  {
    id: 'stx_004',
    materialId: 'mat_nk_003',
    materialCode: 'MAT-NK-PRN-001',
    materialName: 'HP 85A (CE285A) Black Laser Toner Cartridge',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    transactionType: 'ISSUE',
    quantity: 2,
    unit: 'PIECE',
    balanceBefore: 6,
    balanceAfter: 4,
    department: 'Registrar Office',
    recipientName: 'Girma Tadesse',
    purpose: 'Replacement cartridge for high-volume ID card and grade report printer in Office 102',
    referenceNumber: 'ISS-2026-018',
    recordedBy: 'Tolasa Bekele',
    transactionDate: '2026-01-22T09:15:00.000Z',
    notes: 'Depleted empty cartridges returned to store for recycling log',
    createdAt: '2026-01-22T09:15:00.000Z'
  },
  {
    id: 'stx_005',
    materialId: 'mat_dd_001',
    materialCode: 'MAT-DD-STN-001',
    materialName: 'A4 Photocopy Paper 80gsm (Double A)',
    campusId: 'dire_dawa',
    campusName: 'Dire Dawa Campus',
    transactionType: 'RECEIVE',
    quantity: 50,
    unit: 'REAM',
    balanceBefore: 0,
    balanceAfter: 50,
    sourceOrSupplier: 'Dire Dawa Stationery Wholesale',
    referenceNumber: 'GRN-DD-2026-01',
    recordedBy: 'Ahmed Mohammed',
    transactionDate: '2026-01-04T14:00:00.000Z',
    notes: 'Delivery received at Ozzie Plaza 3rd Floor Store Room',
    createdAt: '2026-01-04T14:00:00.000Z'
  },
  {
    id: 'stx_006',
    materialId: 'mat_dd_001',
    materialCode: 'MAT-DD-STN-001',
    materialName: 'A4 Photocopy Paper 80gsm (Double A)',
    campusId: 'dire_dawa',
    campusName: 'Dire Dawa Campus',
    transactionType: 'ISSUE',
    quantity: 2,
    unit: 'REAM',
    balanceBefore: 50,
    balanceAfter: 48,
    department: 'Accounting and Finance',
    recipientName: 'Mulugeta Kebede',
    purpose: 'Student tuition receipt printing and monthly bank ledger summaries',
    referenceNumber: 'ISS-DD-2026-03',
    recordedBy: 'Ahmed Mohammed',
    transactionDate: '2026-01-21T10:00:00.000Z',
    notes: 'Dispatched to Finance Desk Office 301',
    createdAt: '2026-01-21T10:00:00.000Z'
  }
];

// Initial Seed Asset Transfer History
export const initialAssetTransfers: AssetTransferRecord[] = [
  {
    id: 'trf_001',
    assetId: 'ast_nk_001',
    assetCode: 'OLB-NK-IT-001',
    assetName: 'Dell OptiPlex 7090 Desktop Computer Set',
    fromCampusId: 'nekemte',
    fromCampusName: 'Nekemte Campus',
    toCampusId: 'nekemte',
    toCampusName: 'Nekemte Campus',
    fromDepartment: 'Central Store',
    toDepartment: 'Computer Science Department',
    fromLocation: 'Store Room G-04',
    toLocation: 'Lab 201',
    previousResponsiblePersonName: 'Tolasa Bekele',
    newResponsiblePersonId: 'resp_nk_02',
    newResponsiblePersonName: 'Dr. Chala Gemechu',
    newResponsiblePersonRole: 'Department Head & ICT Lab Supervisor',
    transferDate: '2025-09-20T10:00:00.000Z',
    reason: 'Initial setup and commissioning of Computer Science programming workstation in Lab 201',
    authorizedBy: 'Campus Dean Nekemte',
    recordedBy: 'Tolasa Bekele',
    notes: 'Inspected and certified in complete working order with all peripherals',
    createdAt: '2025-09-20T10:00:00.000Z'
  },
  {
    id: 'trf_002',
    assetId: 'ast_nk_002',
    assetCode: 'OLB-NK-IT-002',
    assetName: 'HP LaserJet Pro MFP M428fdw Multifunction Printer',
    fromCampusId: 'nekemte',
    fromCampusName: 'Nekemte Campus',
    toCampusId: 'nekemte',
    toCampusName: 'Nekemte Campus',
    fromDepartment: 'Central Store',
    toDepartment: 'Registrar Office',
    fromLocation: 'Store Room G-04',
    toLocation: 'Office 102',
    previousResponsiblePersonName: 'Tolasa Bekele',
    newResponsiblePersonId: 'resp_nk_04',
    newResponsiblePersonName: 'Girma Tadesse',
    newResponsiblePersonRole: 'Associate Registrar Officer',
    transferDate: '2025-08-25T14:00:00.000Z',
    reason: 'Deployment for Student Registrar ID card printing and admission documents',
    authorizedBy: 'Campus Administrator',
    recordedBy: 'Tolasa Bekele',
    notes: 'Delivered with network IP setup and initial cartridge',
    createdAt: '2025-08-25T14:00:00.000Z'
  }
];

// Initial Seed Maintenance & Incident Records
export const initialAssetMaintenanceLogs: AssetMaintenanceRecord[] = [
  {
    id: 'mnt_001',
    assetId: 'ast_nk_008',
    assetCode: 'OLB-NK-ELE-002',
    assetName: 'APC Smart-UPS 1500VA LCD Battery Backup',
    campusId: 'nekemte',
    campusName: 'Nekemte Campus',
    type: 'REPAIR',
    previousCondition: 'FAIR',
    newCondition: 'UNDER_REPAIR',
    previousStatus: 'IN_USE',
    newStatus: 'UNDER_REPAIR',
    reportedBy: 'Dr. Chala Gemechu',
    responsiblePersonName: 'Tolasa Bekele',
    incidentDate: '2026-01-20',
    description: 'UPS unit display showed replace battery warning with audible alarm during grid voltage fluctuation',
    repairDetails: 'Handed over to authorized Schneider Electric certified maintenance technician for battery cell bank replacement',
    technicianOrVendor: 'Addis Power Solutions & Maintenance',
    repairCostETB: 6500,
    notes: 'Estimated completion date: February 2026',
    recordedBy: 'Tolasa Bekele',
    createdAt: '2026-01-20T14:15:00.000Z'
  }
];

// ----------------------------------------------------
// ASSET MANAGEMENT SERVICE ENGINE
// ----------------------------------------------------

export const assetEngine = {
  // Helper: Generate next unique fixed asset code
  generateAssetCode(campusId: string, category: AssetCategory): string {
    const database = db.get();
    const assets = database.fixedAssets || [];
    const campus = database.campuses.find((c) => c.id === campusId);
    const campusCode = (campus?.code || (campusId.toLowerCase().includes('dire') ? 'DD' : 'NK')).toUpperCase();
    const catCode = ASSET_CATEGORY_CODES[category] || 'AST';
    
    // Count existing assets for this campus and category
    const prefix = `OLB-${campusCode}-${catCode}-`;
    const matching = assets.filter((a) => a.assetCode && a.assetCode.startsWith(prefix));
    
    let maxNum = 0;
    for (const a of matching) {
      const parts = a.assetCode.split('-');
      const numPart = parseInt(parts[parts.length - 1], 10);
      if (!isNaN(numPart) && numPart > maxNum) {
        maxNum = numPart;
      }
    }
    
    const nextNum = maxNum + 1;
    return `${prefix}${String(nextNum).padStart(3, '0')}`;
  },

  // Helper: Generate next unique consumable material code
  generateMaterialCode(campusId: string, category: MaterialCategory): string {
    const database = db.get();
    const materials = database.consumableMaterials || [];
    const campus = database.campuses.find((c) => c.id === campusId);
    const campusCode = (campus?.code || (campusId.toLowerCase().includes('dire') ? 'DD' : 'NK')).toUpperCase();
    const catCode = MATERIAL_CATEGORY_CODES[category] || 'MAT';
    
    const prefix = `MAT-${campusCode}-${catCode}-`;
    const matching = materials.filter((m) => m.materialCode && m.materialCode.startsWith(prefix));
    
    let maxNum = 0;
    for (const m of matching) {
      const parts = m.materialCode.split('-');
      const numPart = parseInt(parts[parts.length - 1], 10);
      if (!isNaN(numPart) && numPart > maxNum) {
        maxNum = numPart;
      }
    }
    
    const nextNum = maxNum + 1;
    return `${prefix}${String(nextNum).padStart(3, '0')}`;
  },

  // Get aggregated dashboard statistics
  getDashboardStats(campusId?: string): AssetDashboardStats {
    const database = db.get();
    let assets = database.fixedAssets || [];
    let materials = database.consumableMaterials || [];
    let transactions = database.stockTransactions || [];
    let transfers = database.assetTransfers || [];
    let maintenance = database.assetMaintenanceLogs || [];

    if (campusId && campusId !== 'ALL_CAMPUSES' && campusId !== 'ALL') {
      assets = assets.filter((a) => a.campusId === campusId);
      materials = materials.filter((m) => m.campusId === campusId);
      transactions = transactions.filter((t) => t.campusId === campusId);
      transfers = transfers.filter((t) => t.fromCampusId === campusId || t.toCampusId === campusId);
      maintenance = maintenance.filter((m) => m.campusId === campusId);
    }

    const totalFixedAssets = assets.length;
    const totalConsumableItems = materials.length;
    const totalStockUnits = materials.reduce((acc, m) => acc + (m.currentBalance || 0), 0);

    const assetsInUse = assets.filter((a) => a.status === 'IN_USE').length;
    const assetsInStore = assets.filter((a) => a.status === 'IN_STORE').length;
    const assetsUnderRepair = assets.filter((a) => a.status === 'UNDER_REPAIR').length;
    const assetsDamaged = assets.filter((a) => a.status === 'DAMAGED').length;
    const assetsLost = assets.filter((a) => a.status === 'LOST').length;

    const lowStockAlerts = materials.filter((m) => (m.currentBalance || 0) <= (m.minimumStockLevel || 0));
    const lowStockItemsCount = lowStockAlerts.filter((m) => (m.currentBalance || 0) > 0).length;
    const outOfStockItemsCount = materials.filter((m) => (m.currentBalance || 0) <= 0).length;

    const recentTransfers = [...transfers]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10);

    const recentStockTransactions = [...transactions]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10);

    const recentIncidents = [...maintenance]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10);

    return {
      totalFixedAssets,
      totalConsumableItems,
      totalStockUnits,
      assetsInUse,
      assetsInStore,
      assetsUnderRepair,
      assetsDamaged,
      assetsLost,
      lowStockItemsCount,
      outOfStockItemsCount,
      totalTransfersCount: transfers.length,
      totalStockTransactionsCount: transactions.length,
      recentTransfers,
      recentStockTransactions,
      recentIncidents,
      lowStockAlerts
    };
  }
};
