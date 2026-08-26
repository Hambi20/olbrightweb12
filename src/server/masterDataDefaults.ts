import { 
  MasterCategory, 
  MasterAssetType, 
  MasterDepartment, 
  MasterBuilding, 
  MasterFloor, 
  MasterUnit, 
  MasterCondition, 
  MasterStatusItem 
} from '../types';

export const initialMasterCategories: MasterCategory[] = [
  { id: 'cat_fur', code: 'FUR', name: 'Furniture & Fixtures', type: 'BOTH', description: 'Desks, chairs, tables, cabinets, whiteboards', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'cat_it', code: 'IT', name: 'IT & Computer Equipment', type: 'BOTH', description: 'PCs, laptops, printers, routers, projectors, cables', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'cat_ppr', code: 'PPR', name: 'Printing & Stationery Supplies', type: 'MATERIAL', description: 'A4 Paper, toner cartridges, pens, folders', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'cat_off', code: 'OFF', name: 'Office Supplies', type: 'BOTH', description: 'Staplers, tape, clips, organizers', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'cat_lab', code: 'LAB', name: 'Laboratory & Science Equipment', type: 'BOTH', description: 'Microscopes, test tubes, reagents, models', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'cat_med', code: 'MED', name: 'Medical & Nursing Supplies', type: 'BOTH', description: 'Syringes, bandages, gloves, training manikins', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'cat_ele', code: 'ELE', name: 'Electrical & Hardware', type: 'BOTH', description: 'Bulbs, extension cables, breakers, tools', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'cat_tch', code: 'TCH', name: 'Teaching & Classroom Supplies', type: 'BOTH', description: 'Whiteboard markers, erasers, podiums', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'cat_cln', code: 'CLN', name: 'Cleaning & Hygiene', type: 'MATERIAL', description: 'Detergents, sanitizers, mops, trash bins', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' }
];

export const initialMasterAssetTypes: MasterAssetType[] = [
  { id: 'at_chr', code: 'FUR-CHR', name: 'Office Ergonomic Chair', categoryId: 'cat_fur', categoryName: 'Furniture & Fixtures', type: 'FIXED_ASSET', unit: 'PIECE', description: 'Adjustable mesh office chair', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'at_dsk', code: 'FUR-DSK', name: 'Wooden Office Desk', categoryId: 'cat_fur', categoryName: 'Furniture & Fixtures', type: 'FIXED_ASSET', unit: 'PIECE', description: '1.2m Executive office desk', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'at_pc', code: 'IT-PC', name: 'Desktop Computer Workstation', categoryId: 'cat_it', categoryName: 'IT & Computer Equipment', type: 'FIXED_ASSET', unit: 'SET', description: 'Intel Core i7, 16GB RAM, 512GB SSD', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'at_prn', code: 'IT-PRN', name: 'Laserjet Multifunction Printer', categoryId: 'cat_it', categoryName: 'IT & Computer Equipment', type: 'FIXED_ASSET', unit: 'PIECE', description: 'Heavy duty office network printer', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'at_paper', code: 'PPR-A4', name: 'A4 Printing Paper Ream 80gsm', categoryId: 'cat_ppr', categoryName: 'Printing & Stationery Supplies', type: 'CONSUMABLE_MATERIAL', unit: 'REAM', minimumStockLevel: 10, description: '500 sheets white A4 paper', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'at_toner', code: 'PPR-TNR', name: 'Black Laser Toner Cartridge', categoryId: 'cat_ppr', categoryName: 'Printing & Stationery Supplies', type: 'CONSUMABLE_MATERIAL', unit: 'BOX', minimumStockLevel: 3, description: 'High yield printer toner', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'at_marker', code: 'TCH-MRK', name: 'Whiteboard Markers Pack', categoryId: 'cat_tch', categoryName: 'Teaching & Classroom Supplies', type: 'CONSUMABLE_MATERIAL', unit: 'PACK', minimumStockLevel: 5, description: 'Assorted colors (4 markers per pack)', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' }
];

export const initialMasterDepartments: MasterDepartment[] = [
  { id: 'dept_reg_dd', code: 'DEPT-REG-DD', name: 'Registrar Office', campusId: 'dire_dawa', campusName: 'Dire Dawa Campus', description: 'Student records, admissions & transcripts', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'dept_fin_dd', code: 'DEPT-FIN-DD', name: 'Finance & Accounts', campusId: 'dire_dawa', campusName: 'Dire Dawa Campus', description: 'Financial management & tuition processing', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'dept_cs_dd', code: 'DEPT-CS-DD', name: 'Department of Computer Science & IT', campusId: 'dire_dawa', campusName: 'Dire Dawa Campus', description: 'IT degree & diploma programs', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'dept_str_dd', code: 'DEPT-STR-DD', name: 'Central Property & Store', campusId: 'dire_dawa', campusName: 'Dire Dawa Campus', description: 'Material warehouse & asset registry', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'dept_reg_nk', code: 'DEPT-REG-NK', name: 'Registrar Office', campusId: 'nekemte', campusName: 'Nekemte Campus', description: 'Nekemte student admissions & registrar', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'dept_fin_nk', code: 'DEPT-FIN-NK', name: 'Finance & Accounts', campusId: 'nekemte', campusName: 'Nekemte Campus', description: 'Nekemte tuition & accounts office', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'dept_nur_nk', code: 'DEPT-NUR-NK', name: 'Department of Nursing & Health', campusId: 'nekemte', campusName: 'Nekemte Campus', description: 'Nursing & health science faculties', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'dept_str_nk', code: 'DEPT-STR-NK', name: 'Central Property & Store', campusId: 'nekemte', campusName: 'Nekemte Campus', description: 'Nekemte main storehouse', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' }
];

export const initialMasterBuildings: MasterBuilding[] = [
  { id: 'bld_main_dd', code: 'BLD-MAIN-DD', name: 'Main Administration Building', campusId: 'dire_dawa', campusName: 'Dire Dawa Campus', description: 'Deans, Registrar, Finance offices', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'bld_sci_dd', code: 'BLD-SCI-DD', name: 'Science & Computer Lab Block', campusId: 'dire_dawa', campusName: 'Dire Dawa Campus', description: 'Computer labs & electronics workshops', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'bld_str_dd', code: 'BLD-STR-DD', name: 'Central Storehouse', campusId: 'dire_dawa', campusName: 'Dire Dawa Campus', description: 'Property warehousing & logistics depot', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'bld_main_nk', code: 'BLD-MAIN-NK', name: 'Main Administration Block', campusId: 'nekemte', campusName: 'Nekemte Campus', description: 'Nekemte administrative offices', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'bld_health_nk', code: 'BLD-HLT-NK', name: 'Health Science & Lab Building', campusId: 'nekemte', campusName: 'Nekemte Campus', description: 'Nursing labs & medical demonstration rooms', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' }
];

export const initialMasterFloors: MasterFloor[] = [
  { id: 'flr_g', code: 'FLR-0', name: 'Ground Floor', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'flr_1', code: 'FLR-1', name: '1st Floor', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'flr_2', code: 'FLR-2', name: '2nd Floor', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'flr_3', code: 'FLR-3', name: '3rd Floor', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' }
];

export const initialMasterUnits: MasterUnit[] = [
  { id: 'unit_pc', code: 'PIECE', name: 'Piece (Pcs)', description: 'Individual unit', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'unit_box', code: 'BOX', name: 'Box', description: 'Boxed quantity', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'unit_ream', code: 'REAM', name: 'Ream', description: 'Paper ream (500 sheets)', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'unit_pack', code: 'PACK', name: 'Pack', description: 'Packaged items', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'unit_bottle', code: 'BOTTLE', name: 'Bottle', description: 'Liquid bottles', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'unit_liter', code: 'LITER', name: 'Liter (L)', description: 'Volume measurement', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'unit_kg', code: 'KG', name: 'Kilogram (Kg)', description: 'Weight measurement', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'unit_set', code: 'SET', name: 'Set', description: 'Complete equipment set', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' }
];

export const initialMasterConditions: MasterCondition[] = [
  { id: 'cond_new', code: 'NEW', name: 'Brand New', description: 'Unopened / freshly acquired', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'cond_exc', code: 'EXCELLENT', name: 'Excellent Condition', description: 'Fully functional, no defects', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'cond_good', code: 'GOOD', name: 'Good Condition', description: 'Normal wear, operational', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'cond_fair', code: 'FAIR', name: 'Fair Condition', description: 'Usable, minor maintenance needed', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'cond_poor', code: 'POOR', name: 'Poor Condition', description: 'Requires repair or servicing', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'cond_dmg', code: 'DAMAGED', name: 'Damaged / Non-Functional', description: 'Inoperative asset', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' }
];

export const initialMasterStatuses: MasterStatusItem[] = [
  { id: 'st_use', code: 'IN_USE', name: 'In Active Use', category: 'ASSET_STATUS', description: 'Currently deployed in room/department', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'st_store', code: 'IN_STORE', name: 'In Warehouse / Store', category: 'ASSET_STATUS', description: 'Stored in storehouse', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'st_trf', code: 'TRANSFERRED', name: 'Transferred', category: 'ASSET_STATUS', description: 'Reassigned or moved campus/location', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'st_rep', code: 'UNDER_REPAIR', name: 'Under Maintenance / Repair', category: 'ASSET_STATUS', description: 'Currently undergoing service', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'st_lost', code: 'LOST', name: 'Missing / Lost', category: 'ASSET_STATUS', description: 'Reported lost', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'st_disposed', code: 'DISPOSED', name: 'Disposed / Written Off', category: 'ASSET_STATUS', description: 'Officially decommissioned', status: 'ACTIVE', createdAt: '2026-01-01T00:00:00.000Z' }
];
