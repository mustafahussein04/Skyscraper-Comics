# 🏢 Skyscraper Comics

> **Your Desired Destination for Comic Books & Trading Card Products**

Skyscraper Comics is a full-stack web application for a Sacramento comic book and trading card shop. Customers can browse and search the catalog, view product availability, reserve items for pickup, and discover upcoming store events. Staff use an admin portal to manage products, images, events, and customer reservations. Created as a California State University, Sacramento senior capstone project, the application brings the shop’s inventory and community events online so collectors can plan visits and staff can manage store information in one place.

<img src="./assets/BannerImage.png" alt="Skyscraper Comics Banner" width="1100" />

## 📖 Table of Contents

- [Project Overview](#-project-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Timeline](#-project-timeline)
- [Visual Preview](#-visual-preview)
- [Getting Started](#-getting-started)
- [Developer Guide](#-developer-guide)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Architecture](#-architecture)
- [Contributing](#-contributing)
- [License](#-license)
- [Team](#-team)

---

## 🎯 Project Overview

Skyscraper Comics connects a public storefront with a staff management portal and a shared database. The main customer workflow is browsing products and reserving available items for pickup. Events pages help visitors find store activities and follow registration links. The project was created in CSC 191 to address these customer and store-management needs through a practical software engineering capstone.

### Mission

To empower comic book and trading card collectors by providing a centralized, user-friendly platform that celebrates the culture of collecting while delivering exceptional value and service.

### Key Focus Areas

- **User Experience**: Clean, responsive interface optimized for desktop and mobile
- **Product Discovery**: Catalog search and filtering
- **Admin Dashboard**: Management tools for products, reservations, and events

---

## 🎨 Visual Preview

### Brand Identity
<img src="./assets/SkyscraperLogo.jpg" alt="Skyscraper Logo" width="400" />

### Working Application Screenshots

These screenshots come from recorded browser tests of the working application. Product names and images shown here are test fixtures.

#### Public product catalog

Customers can search the catalog and see product images, prices, stock availability, and a reservation action.

![Public catalog showing a searchable product card with price, stock, and Reserve button](./docs/testing/SCRUM-174/screenshots/chrome/01-02-added-public-card.png)

#### Staff inventory management

The admin Products page lets staff add products with an image, price, brand, type, stock, and description, then edit or delete catalog entries.

![Admin Products page showing the add-product form and an existing inventory entry](./docs/testing/SCRUM-174/screenshots/chrome/01-01-added-admin.png)

See the [system test report](./docs/testing/SCRUM-174/report.md) for additional screenshots and recorded results.

### Product & Style Imagery
<img src="./assets/comic-books.jpg" alt="Comic Books Visual" width="400" />

### Prototype Screens
<img src="./assets/Demo1.png" alt="Prototype Demo 1" width="400" />

<img src="./assets/Demo2.png" alt="Prototype Demo 2" width="400" />

<img src="./assets/Demo3.png" alt="Prototype Demo 3" width="400" />

---

## ✨ Features

### Customer Features

- **Product Catalog**: Browse, search, and filter comics and trading card products.
- **Product Details**: View images, descriptions, prices, and availability.
- **Reservations**: Reserve available products for pickup with customer contact details.
- **Store Events**: Browse upcoming events and follow optional registration links.
- **Responsive Layouts**: Browse from desktop and mobile screens.

### Staff Features

- **Inventory Management**: Add, edit, and delete products and update stock.
- **Product Images**: Upload JPG, PNG, or WEBP images up to 5 MB.
- **Reservation Management**: Review customer reservations in the admin Orders area.
- **Event Management**: Create, edit, and delete events, including registration links.
- **Analytics**: View store activity through the dashboard and analytics API.

---

## 🛠️ Tech Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| **Vue.js** | 3.x | Progressive JavaScript framework |
| **TypeScript** | Latest | Type safety and better DX |
| **Tailwind CSS** | 4.x | Utility-first CSS framework |
| **Vite** | Latest | Lightning-fast build tool |
| **Vue Router** | Latest | Client-side routing |
| **ApexCharts** | 4.4.0 | Chart visualization |
| **FullCalendar** | 6.1.x | Calendar functionality |

### Backend

| Technology | Purpose |
|------------|---------|
| **Next.js 14 / TypeScript** | API routes for products, events, reservations, login, and analytics |
| **SQLite / @libsql/client** | Local persistent application database |
| **bcrypt** | Admin password verification |
| **AWS SDK for S3** | Optional hosted product-image storage |

Exact dependency versions are recorded in each application's `package.json` and `package-lock.json`.

### DevOps & Tools
- **Node.js**: Use Node.js 22 with npm for the documented setup
- **npm**: Dependency installation and project scripts
- **ESLint**: Code quality
- **Prettier**: Code formatting
- **Git**: Version control

---

## 📅 Project Timeline

> **Note**: Timeline milestones are tracked in JIRA. Update this section with key sprint goals and deliverables from your project management tool.

<div align="center">
  <img src="./assets/JIRA1.png" alt="JIRA Progress #1" width="520" />
  <img src="./assets/JIRA2.png" alt="JIRA Progress #2" width="520" />
</div>

### Phase 1: Foundation
- Project setup and architecture design
- Frontend scaffolding and component library
- Database schema design
- API specification

### Phase 2: Core Features
- Product catalog implementation
- Shopping cart functionality
- Reservation system

### Phase 3: Admin & Analytics
- Admin dashboard development
- Analytics and reporting
- Inventory management
- Order/Reservation processing system

### Phase 4: Optimization & Launch
- Performance optimization
- Security verification
- User testing
- Production deployment

### Upcoming Milestones
- Working search bar with valid results
- Community features (reviews and possible wishlists)
- Continued maintenance

---

## 🚀 Getting Started

### Prerequisites

- Node.js 22 and npm
- Git, or a downloaded ZIP of this repository
- Two terminal windows, for the frontend and backend
- Google Chrome and Firefox if running the browser tests

### Download and Install

Clone the repository:

```bash
git clone https://github.com/mustafahussein04/Skyscraper-Comics.git
cd Skyscraper-Comics
npm --prefix backend ci
npm --prefix frontend ci
```

Alternatively, select **Code → Download ZIP** on GitHub, extract it, open a terminal in the extracted folder, and run the two `npm ... ci` commands above. The root package does not install either application's dependencies.

### Configure Local Development

From the repository root:

```bash
cp backend/.env.example backend/.env.local
cp frontend/.env.example frontend/.env.local
```

On Windows, copy the files using File Explorer or PowerShell `Copy-Item`.

In `backend/.env.local`, keep `FRONTEND_URL=http://localhost:5173`. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD_HASH` for your local admin account. Generate a bcrypt hash from the backend directory, replacing the example password:

```bash
cd backend
node -e 'console.log(require("bcrypt").hashSync("replace-with-your-local-password", 12))'
```

Paste the entire generated hash into `ADMIN_PASSWORD_HASH` enclosed in single quotes, so the `$` characters remain literal. A blank `ADMIN_PASSWORD_HASH=` does not enable the built-in fallback credentials. AWS values may remain blank for local image storage.

Add this setting to `frontend/.env.local`:

```dotenv
VITE_API_URL=http://localhost:3001
```

`VITE_GA_MEASUREMENT_ID` is optional; leave it empty to disable Google Analytics. Restart the relevant server after changing environment files.

### Run the Application

In terminal 1, from the repository root:

```bash
cd backend
npm run dev
```

In terminal 2, from the repository root:

```bash
cd frontend
npm run dev
```

- **Storefront**: http://localhost:5173
- **Admin login**: http://localhost:5173/admin/login
- **API check**: http://localhost:3001/api/products

Use the email and password configured above to sign in. The backend creates `backend/data/skyscraper.db` and its tables automatically on first API access. A fresh database starts empty: add products under `/admin/products` and events under `/admin/events` before trying customer workflows. Uploaded images are stored in `backend/data/uploads/products` unless S3 is configured.

If the storefront loads but API requests fail, check that the backend is running, `VITE_API_URL` points to port 3001, and `FRONTEND_URL` matches the browser's frontend origin. Keep port 5173 free so Vite does not switch to a different origin.

---

## 👨‍💻 Developer Guide

### Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable Vue components
│   │   ├── layout/         # Layout wrappers
│   │   ├── products/       # Product-related components
│   │   ├── ecommerce/      # Shopping cart, checkout
│   │   ├── charts/         # Chart components
│   │   ├── forms/          # Form components
│   │   └── ui/             # UI utilities
│   ├── views/              # Page-level components
│   │   ├── Admin.vue       # Admin dashboard
│   │   ├── HomePage.vue    # Landing page
│   │   └── Products.vue    # Product listing
│   ├── router/             # Vue Router configuration
│   ├── types/              # TypeScript interfaces
│   ├── composables/        # Reusable logic
│   ├── mock-data/          # Sample data for development
│   ├── assets/             # Static assets
│   └── main.ts             # Entry point
├── public/                 # Static files
│   └── images/            # Product and UI images
├── vite.config.ts         # Vite configuration
├── tsconfig.json          # TypeScript configuration
└── tailwind.config.js     # Tailwind CSS configuration
```

### Available Scripts

Run these commands from `frontend/`. Backend commands are `dev`, `build`, `start`, and `test`, run from `backend/`.

```bash
# Development server
npm run dev

# Type checking
npm run type-check

# Build for production
npm run build

# Preview production build
npm run preview

# Lint with ESLint
npm run lint

# Format code with Prettier
npm run format
```

### Development Workflow

1. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes** following the code style guide below

3. **Run linting and formatting**
   ```bash
   npm run lint
   npm run format
   ```

4. **Test your changes** (see Testing section)

5. **Commit with meaningful messages**
   ```bash
   git commit -m "feat: add product filter functionality"
   ```

6. **Push and create a Pull Request**

### Code Style Guide

- **Vue Components**: Use Composition API with `<script setup>` syntax
- **TypeScript**: Enable strict mode, define all types
- **Naming Conventions**:
  - Components: `PascalCase` (e.g., `ProductCard.vue`)
  - Functions/Variables: `camelCase` (e.g., `fetchProducts()`)
  - Constants: `UPPER_SNAKE_CASE` (e.g., `MAX_ITEMS_PER_PAGE`)
  - Composables: `useFeatureName` (e.g., `useSidebar`)

- **File Organization**:
  - Keep components small and focused
  - Extract shared logic into composables
  - Use meaningful folder structures

### Common Development Tasks

#### Adding a New Page
1. Create a `.vue` file in `src/views/`
2. Add route to `src/router/index.ts`
3. Link from navigation component

#### Creating a Reusable Component
1. Create file in `src/components/`
2. Follow component structure with TypeScript
3. Export from `src/components/index.ts` if applicable
4. Document props and events


---

## 🧪 Testing

Tests are already included. Run the following commands from the repository root unless a step says otherwise.

### Backend Automated Tests

```bash
npm --prefix backend test
```

The [Node.js test suites](./backend/tests/) cover product APIs, reservations, admin login, event persistence, registration-link validation, and database migration. Database tests use temporary fixtures rather than the local application database.

### Product System Tests (Playwright)

After installing both applications' dependencies:

```bash
cd frontend
npx playwright install firefox
# Install Google Chrome separately if it is not already installed.
npm run test:system
npm run test:system:report
```

This suite starts its own frontend and backend on ports **5174** and **3101**, which must be free. It uses an isolated temporary database and test credentials. It checks product creation, editing, deletion, image uploads, public views, and input validation in Chrome and Firefox.

See the [full test setup](./frontend/tests/system/README.md) and [recorded results](./docs/testing/SCRUM-174/report.md). The recorded run includes failures for exact validation-message requirements; read the linked report for the affected cases. These are historical results, not a claim that the current checkout passes. HTML reports, screenshots, JSON, and failure traces are generated locally.

### Reservation and Catalog Browser Tests (Selenium)

Start the local frontend and backend using the setup above. Add an available product and a sold-out product through the admin portal so both reservation paths can be exercised. Install Chrome and Firefox, then:

```bash
npm --prefix e2e ci
```

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in your shell to match your local account, then run:

```bash
npm --prefix e2e test
```

`BASE_URL` defaults to `http://localhost:5173`; `BROWSERS` defaults to `chrome,firefox`. See the prerequisites in the [reservation suite](./e2e/reservations.e2e.js) and [product suite](./e2e/products.e2e.js). Run these against local test data because they create reservations. A saved [reservation report](./e2e/reservation-test-report.html) and [screenshots](./e2e/screenshots/) are included.

### Frontend Checks and Additional Tests

```bash
npm --prefix frontend run type-check
npm --prefix frontend run build
```

Additional Selenium scripts cover [admin login](./frontend/scripts/admin-login.e2e.mjs) and [events](./frontend/scripts/events-calendar.e2e.mjs). Their prerequisites and environment overrides are described in the scripts; saved results are available in the [login report](./frontend/test-reports/admin-login-report.md) and [events report](./frontend/test-reports/events-calendar-report.md). `npm test` inside `frontend/` runs the login suite only.

### Manual Smoke Test

1. Sign in at `/admin/login` and add a product with an image and positive stock.
2. Find it at `/products` and open its detail page; confirm the price, image, and availability.
3. Reserve it using valid contact details and find the reservation in `/admin/orders`.
4. Try missing contact fields and an invalid phone number; verify the form prevents submission.
5. Create an event in `/admin/events`, then verify its details and registration link at `/events`.
6. Reload the pages to confirm persistence, then remove the test data through the admin portal.

---

## 🌐 Deployment

The repository contains separate frontend and backend applications. The following describes building and serving them; hosting credentials and infrastructure must be supplied for your deployment.

### Build and Serve the Backend

1. Install backend dependencies with `npm --prefix backend ci`.
2. Configure the backend environment as described below.
3. Build and start it:

```bash
cd backend
npm run build
npm run start
```

The production Next.js server listens on port **3001**. Run it from `backend/`, behind an HTTPS reverse proxy or hosting service. Keep the process running with your host's process manager.

### Build and Serve the Frontend

Set `VITE_API_URL` in `frontend/.env.production` to the public HTTPS backend origin before building. Optionally set `VITE_GA_MEASUREMENT_ID` there as well. Frontend `VITE_` values are included in the browser bundle; never put secrets in them.

```bash
cd frontend
npm ci
npm run build
# Optional local inspection of the built frontend:
npm run preview
```

Publish the generated `frontend/dist/` directory to your static host. Configure a fallback to `/index.html` for Vue Router routes such as `/products` and `/admin/login`. `npm run preview` is for inspecting the build locally; the backend must also be running.

### Backend Environment and Persistent Storage

| Setting / resource | Configuration |
|--------------------|---------------|
| `FRONTEND_URL` | Exact public frontend origin, used for CORS |
| `ADMIN_EMAIL` | Staff login email |
| `ADMIN_PASSWORD_HASH` | bcrypt hash of the deployment password; use the hash-generation step above |
| `PUBLIC_API_URL` | Public HTTPS backend origin for locally stored image URLs, especially behind a proxy |
| `AWS_REGION`, `AWS_S3_BUCKET` | Set both to enable S3 image uploads |
| `AWS_S3_PUBLIC_URL` | Optional public bucket/CDN base URL used for saved image links |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | Credentials if using environment-based AWS authentication |
| `backend/data/` | Writable persistent storage for SQLite and, without S3, uploaded images |

The current database implementation always uses a local SQLite file. Choose a backend host with a persistent writable disk and preserve/back up `backend/data/` across releases; ephemeral storage will lose application data. S3 moves product images only, not the database. When using S3, configure credentials with the required object permissions and ensure saved image URLs can be read by browsers. See [image-storage details](./backend/README.md).

After deployment, check the public catalog, admin login, product image loading, a reservation, and an event registration link using the deployed frontend origin.

---

## 🏗️ Architecture

### Data Flow

1. **User Interaction** → Vue Component triggers action
2. **API Call** → The frontend API service sends a request to the Next.js backend
3. **Persistence** → API routes read or update SQLite and store uploaded images locally or in S3
4. **Response Handling** → State updates with response data
5. **Component Update** → Vue re-renders with new data

### Database Schema

![ERD Diagram](./assets/ERD.png)

The diagram is a design reference. See [backend/lib/db.ts](./backend/lib/db.ts) for the implemented tables and automatic schema updates.

## 🤝 Contributing

### How to Contribute

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'Add some feature'`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

### Pull Request Guidelines

- Provide a clear title and description
- Link related JIRA tickets
- Ensure all tests pass
- Update documentation if needed
- Request review from team members

### Code Review Process

1. **Local Checks**: Run the relevant tests, type checking, and builds
2. **Peer Review**: At least one team member reviews
3. **Testing Verification**: Reviewer confirms test coverage
4. **Merge**: PR merged after approval

---

### Documentation
- [Vue.js Documentation](https://vuejs.org/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Guide](https://vitejs.dev/)

---

### Design Resources
- [Figma Design File](./figma-design/)
- [Component Library](./frontend/src/components/)

---

## 🐛 Bug Reports & Feature Requests

Found a bug? Have a feature idea? Please create an issue on GitHub:

1. Click the "Issues" tab
2. Click "New Issue"
3. Provide a clear title and description
4. Label appropriately (bug, enhancement, documentation)
5. Assign to relevant development member

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Team

**Skyscraper Comics Development Team** — all members participate across development areas.

| Contributor | Contact |
|-------------|---------|
| Mustafa Hussein | [mustafahussein679@gmail.com](mailto:mustafahussein679@gmail.com) |
| Paul Younan | [GitHub: Paulyounan1](https://github.com/Paulyounan1) |
| Josh Camarillo | [j.camarillo1000@gmail.com](mailto:j.camarillo1000@gmail.com) |
| Benjamin Chisum | [brchisum@csus.edu](mailto:brchisum@csus.edu) |
| Will (William) Pham | [williamnpham@gmail.com](mailto:williamnpham@gmail.com) |
| Ethan Jordan | [ethanjordan@csus.edu](mailto:ethanjordan@csus.edu) |

Contributor contacts above are taken from the repository's commit history. For general project questions, use [GitHub Issues](https://github.com/mustafahussein04/Skyscraper-Comics/issues); the shop contact is listed below.

### Course Information
- **Course**: CSC 191 - Senior Capstone Project
- **University**: California State University, Sacramento
- **Semester**: Spring 2026
- **Instructor**: Kenneth Elliot

---

## 📞 Contact & Support

- **Email**: skyscrapercomics1@gmail.com
- **GitHub Issues**: [Create an Issue](https://github.com/mustafahussein04/Skyscraper-Comics/issues)


**Last Updated**: December 6, 2026

**Status**: Under Development

---