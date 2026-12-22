# LifeDrop - Blood Donation Application

LifeDrop is a blood donation web application that connects donors with people who need blood. It provides role-based access for donors, volunteers, and administrators, streamlines donation requests, and helps users find donors and support funding opportunities.

**Live URL:** to be added after deployment

## Key Features

- Registration and login with donor, volunteer, and admin roles
- Role-specific dashboards for donors, volunteers, and administrators
- Donation requests with a status flow of pending, inprogress, done, and canceled
- Donor search with PDF download
- Funding integration with SSLCommerz
- AI blood donation chatbot
- JWT-protected API
- Data charts and statistics
- Smooth animations
- Dark and light modes
- Responsive design for desktop and mobile devices

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- MongoDB
- Better Auth
- Axios
- Recharts
- Framer Motion
- jsPDF
- Zod

## Main npm Packages

### Runtime Dependencies

- `@base-ui/react` - Provides accessible UI primitives.
- `@hookform/resolvers` - Connects form validation schemas to React Hook Form.
- `axios` - Handles HTTP API requests.
- `better-auth` - Provides authentication and session management.
- `class-variance-authority` - Creates reusable component style variants.
- `cn` - Provides a utility for composing class names.
- `framer-motion` - Adds animations and motion effects.
- `jspdf` - Generates PDF documents in the browser.
- `jspdf-autotable` - Adds table generation support to jsPDF.
- `lucide-react` - Supplies React icon components.
- `mongodb` - Provides the MongoDB database driver.
- `next` - Runs the application using the Next.js framework.
- `next-themes` - Enables theme and dark/light mode support.
- `react` - Builds the user interface.
- `react-dom` - Provides React rendering for the web.
- `react-hook-form` - Manages form state and validation.
- `react-markdown` - Renders Markdown content.
- `recharts` - Builds charts and data visualizations.
- `shadcn` - Provides the component tooling used by the UI.
- `sonner` - Displays toast notifications.
- `tw-animate-css` - Supplies Tailwind CSS animation utilities.
- `zod` - Defines and validates data schemas.

### Development Dependencies

- `@tailwindcss/turbopack` - Integrates Tailwind CSS with Turbopack.
- `@types/node` - Adds Node.js type definitions.
- `@types/react` - Adds React type definitions.
- `@types/react-dom` - Adds React DOM type definitions.
- `babel-plugin-react-compiler` - Enables React Compiler integration.
- `eslint` - Checks the codebase for linting issues.
- `eslint-config-next` - Provides Next.js-specific ESLint rules.
- `tailwindcss` - Processes Tailwind CSS styles.
- `typescript` - Provides TypeScript compilation and type checking.

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Copy the example environment file:

```bash
cp .env.example .env.local
```

3. Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000` in a browser.

## Environment Variables

- `MONGODB_URI`
- `DB_NAME`
- `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL`
- `NEXT_PUBLIC_BETTER_AUTH_URL`
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_IMGBB_KEY`
