# FoodRescue – Smart Food Donation & Redistribution Platform

FoodRescue is a web-based food redistribution platform designed to reduce food wastage by connecting food providers, NGOs, volunteers, community kitchens, shelters, and consumer organizations.

The platform provides a coordinated system for listing surplus food, matching available donations with eligible recipient organizations, managing food inventory, organizing deliveries, and tracking the impact of food redistribution.

## Key Features

### 1. Multi-Role User Management
The platform supports six user roles:

- **Admin:** Manages organizations, verification, platform activities, resource pledges, and distribution operations.
- **Food Provider:** Lists surplus food and manages donation requests, allocations, and dispatches.
- **NGO:** Claims available food, manages inventory, coordinates deliveries, and shares surplus resources.
- **Volunteer:** Applies for NGO affiliation, manages duty status, accepts delivery tasks, and verifies deliveries.
- **Supporter:** Pledges logistics, packaging, cold storage, groceries, and fuel resources.
- **Consumer Organization:** Requests meals, establishes recurring NGO partnerships, and tracks daily supply fulfillment.

### 2. Food Listing & Redistribution
- Create surplus food listings with quantity, category, dietary type, and storage requirements.
- Track preparation time, collection deadline, and consumption deadline.
- Support cooked meals, raw produce, bakery items, and packaged groceries.
- Manage listing status from publication to completion.

### 3. Intelligent NGO Matching & Allocation
The Food Redistribution Engine evaluates potential recipient NGOs using:
- Geographic distance.
- Daily meal demand and urgency.
- Organization reliability score.
- Storage capacity.
- Dietary compatibility.
- Collection deadline and estimated transit time.

Eligible NGOs are ranked using a weighted scoring mechanism, with quantity allocation across suitable recipients.

### 4. NGO Inventory Management
- Track received food inventory and available quantities.
- Monitor food safety deadlines.
- Convert raw ingredients into prepared meal listings.
- Transfer surplus inventory between NGOs.
- Maintain inventory lineage for prepared meals.

### 5. Distribution & Volunteer Management
- Create and assign food distribution tasks.
- Support volunteer affiliation with NGOs.
- Track volunteer availability and duty status.
- Assign tasks based on proximity and availability.
- Verify pickups and deliveries using OTP/QR-based workflows.
- Record delivered quantities and delivery information.

### 6. NGO-to-NGO Transfers
- Initiate transfers between participating NGOs.
- Assign courier information.
- Verify transfer completion using gate OTP.
- Track transfer status and inventory movement.

### 7. Consumer Organization & Daily Meal Supply
- Submit daily meal requirements.
- Request partnerships with NGOs.
- Establish recurring supply agreements.
- Configure daily meal quotas.
- Run automated daily allocation.
- Track dispatch and receipt of meal supplies.

### 8. CSR & Social Impact Tracking
- Generate CSR certificates for completed distributions.
- Track meals delivered and redistribution activities.
- Record estimated CO₂-equivalent emissions avoided.
- Manage resource pledges from individual and business supporters.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend Framework | Next.js 15 |
| UI Library | React 19 |
| Programming Language | TypeScript |
| Styling | Tailwind CSS 3 |
| Icons | Lucide React |
| State Management | React Context API |
| Client-Side Persistence | Browser LocalStorage |
| Build Tool | Next.js |
| Package Management | npm |

## Application Architecture

The application follows a modular frontend architecture:

```text
FoodRescue/
│
├── src/
│   ├── app/
│   │   ├── admin/
│   │   ├── consumer/
│   │   ├── ngo/
│   │   ├── provider/
│   │   ├── supporter/
│   │   ├── volunteer/
│   │   └── api/
│   │
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── QRModal.tsx
│   │   ├── ProfileMenu.tsx
│   │   └── ...
│   │
│   ├── context/
│   │   └── AppContext.tsx
│   │
│   ├── lib/
│   │   ├── engine.ts
│   │   ├── store.ts
│   │   └── utils.ts
│   │
│   └── types/
│       └── index.ts
│
├── package.json
├── package-lock.json
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

### Core Modules

- `AppContext.tsx`: Manages application-wide state, user roles, listings, inventory, tasks, and other platform operations.
- `engine.ts`: Implements eligibility checks, weighted NGO matching, and food allocation logic.
- `store.ts`: Provides initial demonstration data for organizations, users, listings, inventory, and other entities.
- `utils.ts`: Contains reusable utility functions such as distance and time calculations.

## Installation & Setup

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/krishna-7git/FoodRescue.git
```

### 2. Navigate to the project directory

```bash
cd FoodRescue
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

### 5. Open the application

Visit:

```text
http://localhost:3000
```

## Data Management

The current implementation uses React Context API for application state management and browser LocalStorage for client-side persistence.

Initial demonstration records are loaded from the application store. Updates made through the application are persisted in the browser.

**Note:** The current repository is a frontend application prototype. It does not include a connected production backend or centralized database. The `src/app/api` directory contains application API routes, but the main platform state is managed client-side.

## Future Scope

- Integrate a centralized backend and relational database.
- Implement secure authentication and role-based authorization.
- Add real-time notifications and delivery tracking.
- Integrate external mapping and route optimization services.
- Introduce production-grade cloud deployment.
- Develop advanced analytics for food redistribution and environmental impact.

## Project Goal

FoodRescue aims to create a coordinated digital ecosystem where surplus food can reach organizations and communities that need it, while improving transparency, resource utilization, and distribution efficiency.

---

**Repository:** https://github.com/krishna-7git/FoodRescue

