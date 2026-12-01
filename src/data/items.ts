import type { Item, ItemCategoryCode, ItemStatus } from '../types'
import { CAMPUS_LOCATION_BY_ID, getLocationLabel } from './locations.ts'

type ItemSeed = {
  title: string
  categoryCode: ItemCategoryCode
  category: string
  locationId: string
  floor?: number
  date: string
  status: ItemStatus
  description: string
  claimCount?: number
  serialNumber?: string
  isPerishable?: boolean
  disposalDeadline?: string
  vaultLocation?: Item['vaultLocation']
  image?: string
  reportedBy?: string
  reporterName?: string
  reporterUsn?: string
  tone?: Item['tone']
  timestampOffset?: number
}

const seeds: ItemSeed[] = [
  // Original nine reports, retained with their campus locations updated.
  { title: 'Apple AirPods Pro (2nd Gen)', categoryCode: 'B', category: 'Electronics', locationId: 'mech-block', floor: 3, date: 'Today, 10:45 AM', timestampOffset: 1000 * 60 * 45, status: 'In Vault', tone: 'blue', image: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=900&q=80', description: 'White charging case with slight scuff on the rear hinge. Serial starts with H49. Found under row 4 seats.', reportedBy: 'naveen.me23@bmsce.ac.in', reporterName: 'Naveen Kumar', claimCount: 2, serialNumber: 'H49X9082M', isPerishable: false, vaultLocation: { vaultId: 'V1-ELECTRONICS', shelf: 'Shelf B-2', bin: 'Bin #14', qrCode: 'QR-BMS-8941-VAULT' } },
  { title: 'BMSCE Smart Student ID Card', categoryCode: 'A', category: 'High-Value & Sensitive', locationId: 'auditorium-1', date: 'Today, 09:15 AM', timestampOffset: 1000 * 60 * 180, status: 'In Vault', tone: 'teal', image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=900&q=80', description: 'Official BMSCE RFID Card belonging to a 4th Semester CSE student. Handed directly to campus security.', reportedBy: 'campus.security@bmsce.ac.in', reporterName: 'Campus Security Staff', claimCount: 1, isPerishable: false, vaultLocation: { vaultId: 'V2-DOCUMENTS', shelf: 'Shelf A-1', bin: 'Bin #04', qrCode: 'QR-BMS-8942-VAULT' } },
  { title: 'Brown Leather Fossil Wallet', categoryCode: 'A', category: 'High-Value & Sensitive', locationId: 'pja-block', floor: 2, date: 'Yesterday, 04:30 PM', timestampOffset: 1000 * 60 * 60 * 20, status: 'In Vault', tone: 'blue', image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=80', description: 'Dark brown bi-fold wallet containing campus cards, metro pass, and driver ID. Strict verification required.', reportedBy: 'campus.staff@bmsce.ac.in', reporterName: 'Campus Staff', claimCount: 3, isPerishable: false, vaultLocation: { vaultId: 'V2-DOCUMENTS', shelf: 'Shelf A-3', bin: 'Bin #08', qrCode: 'QR-BMS-8943-VAULT' } },
  { title: 'Navy Everyday Campus Backpack', categoryCode: 'C', category: 'Standard Items', locationId: 'pja-block', floor: 4, date: 'Yesterday, 02:10 PM', timestampOffset: 1000 * 60 * 60 * 24, status: 'Found', tone: 'teal', image: 'https://images.unsplash.com/photo-1568247067952-eab2ce84a349?auto=format&fit=crop&w=900&q=80', description: 'Wildcraft navy backpack with water bottle side pocket and a blue BMSCE tech fest keychain.', reportedBy: 'pavan.ec23@bmsce.ac.in', reporterName: 'Pavan M.', claimCount: 1, isPerishable: false },
  { title: 'Casio Scientific Calculator FX-991CW', categoryCode: 'B', category: 'Electronics', locationId: 'mech-block', floor: 2, date: '28 Oct, 01:25 PM', timestampOffset: 1000 * 60 * 60 * 48, status: 'In Vault', tone: 'blue', image: 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=900&q=80', description: 'Black FX-991CW with protective slide cover. Small initials “RK” scratched on the battery cover.', reportedBy: 'cad.lab.assistant@bmsce.ac.in', serialNumber: 'CAS-991CW-8841', claimCount: 0, isPerishable: false, vaultLocation: { vaultId: 'V1-ELECTRONICS', shelf: 'Shelf C-1', bin: 'Bin #22', qrCode: 'QR-BMS-8945-VAULT' } },
  { title: 'Engineering Mechanics Notes & Binder', categoryCode: 'D', category: 'Daily Essentials', locationId: 'pg-block', floor: 2, date: '27 Oct, 03:00 PM', timestampOffset: 1000 * 60 * 60 * 72, status: 'Found', tone: 'teal', image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80', description: 'Black ring binder containing handwritten Engineering Mechanics 3rd semester tutorial sheets.', reportedBy: 'rohit.cv24@bmsce.ac.in', claimCount: 0, isPerishable: false },
  { title: 'Stainless Steel Insulated Water Bottle', categoryCode: 'D', category: 'Daily Essentials', locationId: 'vidyarthi-khana', date: '26 Oct, 12:15 PM', timestampOffset: 1000 * 60 * 60 * 96, status: 'Found', tone: 'teal', image: 'https://images.unsplash.com/photo-1509762774605-f07235a08f1f?auto=format&fit=crop&w=900&q=80', description: 'Milton 750ml silver thermos flask with black lid and orange carabiner strap.', reportedBy: 'canteen.supervisor@bmsce.ac.in', claimCount: 0, isPerishable: false },
  { title: 'Insulated Lunchbox & Fresh Food Container', categoryCode: 'E', category: 'Special Handling & Perishables', locationId: 'cs-department', date: 'Today, 08:30 AM', timestampOffset: 1000 * 60 * 120, status: 'In Vault', tone: 'purple', image: 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=900&q=80', description: 'Grey Tupperware lunch bag containing glass containers. Under 24h disposal retention policy.', reportedBy: 'dept.clerk.cs@bmsce.ac.in', isPerishable: true, disposalDeadline: 'Today, 08:30 PM (24h rule)', vaultLocation: { vaultId: 'V3-PERISHABLES', shelf: 'Cold Shelf 1', bin: 'Bin #P-02', qrCode: 'QR-BMS-8948-VAULT' }, claimCount: 0 },
  { title: 'Set of Bike Keys with BMSCE Lanyard', categoryCode: 'A', category: 'High-Value & Sensitive', locationId: 'main-ground', date: '25 Oct, 05:40 PM', timestampOffset: 1000 * 60 * 60 * 120, status: 'Lost', tone: 'amber', image: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=900&q=80', description: 'Two Honda keys on a blue BMSCE lanyard with mini metal flashlight.', reportedBy: 'ananya.cs22@bmsce.ac.in', reporterName: 'Ananya K.', claimCount: 1, isPerishable: false },

  // Lost reports: one for every listed campus location.
  { title: 'Student ID Card in Clear Sleeve', categoryCode: 'A', category: 'High-Value & Sensitive', locationId: 'pja-block', floor: 1, date: 'Today, 11:20 AM', status: 'Lost', description: 'Clear card sleeve with a blue BMSCE lanyard; the card has a small corner crease.' },
  { title: 'Scientific Calculator', categoryCode: 'B', category: 'Electronics', locationId: 'pg-block', floor: 1, date: 'Today, 10:05 AM', status: 'Lost', description: 'Black scientific calculator with a grey slide cover and a small sticker on the back.' },
  { title: 'Wired Earphones', categoryCode: 'B', category: 'Electronics', locationId: 'mech-block', floor: 1, date: 'Today, 09:40 AM', status: 'Lost', description: 'White wired earphones in a small fabric pouch, with a blue knot near the plug.' },
  { title: 'Blue Water Bottle', categoryCode: 'D', category: 'Daily Essentials', locationId: 'vidyarthi-khana', date: 'Yesterday, 01:10 PM', status: 'Lost', description: 'Matte blue 750 ml bottle with a flip lid and a name sticker on the base.' },
  { title: 'Sealed Snack Box', categoryCode: 'E', category: 'Special Handling & Perishables', locationId: 'college-mess', date: 'Today, 12:25 PM', status: 'Lost', description: 'Small insulated food pouch with a green zip and a reusable sealed snack box.' },
  { title: 'Black Spectacles Case', categoryCode: 'A', category: 'High-Value & Sensitive', locationId: 'auditorium-1', date: 'Yesterday, 05:35 PM', status: 'Lost', description: 'Black hard-shell case with rectangular prescription spectacles inside.' },
  { title: 'Engineering Notebook', categoryCode: 'D', category: 'Daily Essentials', locationId: 'auditorium-2', date: 'Yesterday, 04:50 PM', status: 'Lost', description: 'Blue ruled notebook with handwritten circuit diagrams on the first pages.' },
  { title: 'Badminton Racket Cover', categoryCode: 'C', category: 'Standard Items', locationId: 'indoor-stadium', date: 'Today, 08:15 AM', status: 'Lost', description: 'Navy racket cover with a white zipper pull and a small college tournament tag.' },
  { title: 'White Lab Coat', categoryCode: 'C', category: 'Standard Items', locationId: 'cs-department', date: 'Today, 10:30 AM', status: 'Lost', description: 'White lab coat with a stitched name patch and one missing front button.' },
  { title: 'USB-C Laptop Charger', categoryCode: 'B', category: 'Electronics', locationId: 'ece-department', date: 'Yesterday, 03:15 PM', status: 'Lost', description: '65 W USB-C charger with a black cable wrapped by a red hook-and-loop tie.' },
  { title: 'Graphing Calculator', categoryCode: 'B', category: 'Electronics', locationId: 'aiml-department', date: 'Today, 09:55 AM', status: 'Lost', description: 'Dark grey calculator with a clear protective cover and initials on the back.' },
  { title: 'Two Keys on a Green Tag', categoryCode: 'A', category: 'High-Value & Sensitive', locationId: 'eee-department', date: 'Yesterday, 11:45 AM', status: 'Lost', description: 'Pair of small keys attached to a green plastic tag marked with a handwritten number.' },

  // Floor coverage for each academic block, with realistic status/category variety.
  { title: 'Signals & Systems Notebook', categoryCode: 'D', category: 'Daily Essentials', locationId: 'pja-block', floor: 3, date: 'Today, 08:50 AM', status: 'Found', description: 'Spiral notebook with lecture notes and a yellow page marker.' },
  { title: 'Smart Watch with Black Strap', categoryCode: 'B', category: 'Electronics', locationId: 'pja-block', floor: 5, date: 'Yesterday, 06:05 PM', status: 'In Vault', description: 'Black smart watch with a dark silicone strap and a faint scratch across the face.', claimCount: 2 },
  { title: 'Blue Laboratory Coat', categoryCode: 'C', category: 'Standard Items', locationId: 'pja-block', floor: 6, date: '28 Oct, 04:20 PM', status: 'Claimed', description: 'Light blue coat with a stitched department patch and two front pockets.' },
  { title: 'ID Lanyard with Card Holder', categoryCode: 'A', category: 'High-Value & Sensitive', locationId: 'pja-block', floor: 7, date: 'Today, 07:55 AM', status: 'Claimed', description: 'Plain black lanyard attached to a transparent ID holder.' },
  { title: 'Wireless Earbud Charging Case', categoryCode: 'B', category: 'Electronics', locationId: 'pg-block', floor: 3, date: 'Today, 09:05 AM', status: 'Found', description: 'White charging case with a small blue silicone cover; earbuds were not inside.' },
  { title: 'Packaged Lunch Container', categoryCode: 'E', category: 'Special Handling & Perishables', locationId: 'pg-block', floor: 4, date: 'Today, 12:10 PM', status: 'In Vault', description: 'Reusable lunch pouch with a sealed food container and a handwritten date label.', isPerishable: true, disposalDeadline: 'Today, 08:10 PM (24h rule)' },
  { title: 'Grey Campus Hoodie', categoryCode: 'C', category: 'Standard Items', locationId: 'pg-block', floor: 5, date: 'Yesterday, 05:00 PM', status: 'Claimed', description: 'Grey zip hoodie with a small white emblem on the left sleeve.' },
  { title: 'Compact Power Adapter', categoryCode: 'B', category: 'Electronics', locationId: 'pg-block', floor: 6, date: 'Today, 08:35 AM', status: 'Claimed', description: 'Black 45 W USB-C wall adapter with a foldable plug.' },
  { title: 'Casio Calculator with Slide Cover', categoryCode: 'B', category: 'Electronics', locationId: 'mech-block', floor: 4, date: 'Yesterday, 02:35 PM', status: 'Found', description: 'Grey scientific calculator with a protective slide cover and initials “SM”.' },

  // Second records ensure every location has more than one item.
  { title: 'Sealed Lunch Bag', categoryCode: 'E', category: 'Special Handling & Perishables', locationId: 'college-mess', date: 'Today, 01:05 PM', status: 'Found', description: 'Insulated lunch bag with a sealed container and a red fabric handle.' },
  { title: 'Paperback Calculus Textbook', categoryCode: 'C', category: 'Standard Items', locationId: 'auditorium-2', date: 'Yesterday, 06:15 PM', status: 'Found', description: 'Calculus textbook with a green cover and a few pencil notes inside.' },
  { title: 'Basketball', categoryCode: 'C', category: 'Standard Items', locationId: 'indoor-stadium', date: 'Today, 07:30 AM', status: 'In Vault', description: 'Orange basketball with black channels and a small white name mark.' },
  { title: 'Safety Goggles in Pouch', categoryCode: 'C', category: 'Standard Items', locationId: 'ece-department', date: 'Yesterday, 02:25 PM', status: 'In Vault', description: 'Clear safety goggles in a blue zip pouch with a clipped cleaning cloth.' },
  { title: 'Laptop Sleeve with Charger', categoryCode: 'B', category: 'Electronics', locationId: 'aiml-department', date: 'Today, 11:40 AM', status: 'Claimed', description: 'Charcoal 14-inch laptop sleeve with a short USB-C charging cable inside.' },
  { title: 'Prescription Spectacles', categoryCode: 'A', category: 'High-Value & Sensitive', locationId: 'eee-department', date: 'Today, 10:15 AM', status: 'Claimed', description: 'Thin black rectangular frames inside a navy fabric glasses case.' },
  { title: 'Compact Umbrella', categoryCode: 'D', category: 'Daily Essentials', locationId: 'main-ground', date: 'Yesterday, 04:10 PM', status: 'Found', description: 'Foldable dark green umbrella with a wooden-look handle and wrist loop.' },
]

const statusTone: Record<ItemStatus, Item['tone']> = {
  Lost: 'amber',
  Found: 'teal',
  'In Vault': 'blue',
  Claimed: 'teal',
  Disposed: 'neutral',
  Pending: 'amber',
}

export const INITIAL_ITEMS: Item[] = seeds.map((seed, index) => {
  const location = CAMPUS_LOCATION_BY_ID[seed.locationId]
  if (!location) throw new Error(`Unknown location ID in item seed: ${seed.locationId}`)
  const floor = seed.floor ?? location.floor
  return {
    ...seed,
    id: `BMS-2026-${8941 + index}`,
    location: getLocationLabel(seed.locationId, floor),
    floor,
    parentBlock: location.parentBlock,
    date: seed.date,
    timestamp: Date.now() - (seed.timestampOffset ?? index * 1000 * 60 * 37),
    tone: seed.tone ?? statusTone[seed.status],
    reportedBy: seed.reportedBy ?? 'student****@bmsce.ac.in',
    reporterName: seed.reporterName,
    reporterUsn: seed.reporterUsn ?? '1BM•••',
    claimCount: seed.claimCount ?? 0,
  }
})

export function validateItemCoverage(items: readonly Item[]): string[] {
  const issues: string[] = []
  for (const location of Object.values(CAMPUS_LOCATION_BY_ID)) {
    const matching = items.filter((item) => item.locationId === location.id)
    if (matching.length < 2) issues.push(`${location.name} has fewer than 2 items.`)
    if (!matching.some((item) => item.status === 'Lost')) issues.push(`${location.name} has no Lost item.`)
  }
  for (const blockId of ['pja-block', 'pg-block', 'mech-block']) {
    const block = CAMPUS_LOCATION_BY_ID[blockId]
    for (let floor = 1; floor <= (block.floors ?? 0); floor += 1) {
      if (!items.some((item) => item.locationId === blockId && item.floor === floor)) {
        issues.push(`${block.name} floor ${floor} has no item.`)
      }
    }
  }
  for (const status of ['Lost', 'Found', 'In Vault', 'Claimed'] as const) {
    const count = items.filter((item) => item.status === status).length
    if (count < 6) issues.push(`Status ${status} has ${count} items; expected at least 6.`)
  }
  for (const categoryCode of ['A', 'B', 'C', 'D', 'E'] as const) {
    const count = items.filter((item) => item.categoryCode === categoryCode).length
    if (count < 4) issues.push(`Category ${categoryCode} has ${count} items; expected at least 4.`)
  }
  return issues
}

if (import.meta.env?.DEV) {
  const coverageIssues = validateItemCoverage(INITIAL_ITEMS)
  if (coverageIssues.length) console.error(`[Item data coverage check failed]\n${coverageIssues.join('\n')}`)
}
