# Campus Placement Portal

A comprehensive React frontend prototype for campus placement management built for the Smart India Hackathon (SIH). This modern, responsive web application provides a complete placement management system with role-based access for Students, Placement Cell Admins, Mentors, and Recruiters.

## 🌟 Features

### Multi-Role Authentication System
- **Student**: Profile management, job applications, interview tracking
- **Placement Cell (Admin)**: Job posting, application management, analytics
- **Mentor**: Application approvals, student progress tracking
- **Recruiter**: Job posting, candidate evaluation, interview scheduling

### Core Functionality
- **Smart Job Matching**: AI-powered recommendations based on student profiles
- **One-Click Applications**: Streamlined application process with mentor approval workflow
- **Interview Scheduling**: Interactive calendar with academic timetable integration
- **Real-time Notifications**: Toast notifications and notification center
- **Analytics Dashboard**: Comprehensive placement statistics and progress tracking
- **Certificate Generation**: Automated PDF certificate generation for completed internships

### Modern UI/UX
- **Dark-first Design**: Sleek dark theme with vibrant orange accents
- **Responsive Layout**: Mobile-first design that works on all devices
- **Accessible**: Full keyboard navigation, ARIA labels, proper contrast ratios
- **Smooth Animations**: Fluid transitions and micro-interactions

## 🚀 Quick Start

### Prerequisites
- Node.js (v18+ recommended)
- npm or yarn

### Installation
```bash
# Clone the repository
git clone <YOUR_GIT_URL>
cd campus-placement-portal

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:8080`

## 🎯 Demo Credentials

The application includes demo accounts for each role:

| Role | Email | Password |
|------|-------|----------|
| **Student** | student1@college.edu | demo123 |
| **Admin/Placement Cell** | admin@college.edu | demo123 |
| **Mentor** | mentor@college.edu | demo123 |
| **Recruiter** | recruiter@company.com | demo123 |

## 🏗️ Tech Stack

### Frontend Framework
- **React 18** with TypeScript
- **Vite** for blazing fast development
- **React Router v6** for client-side routing

### State Management
- **Zustand** for global state management
- **React Query** for server state and caching

### UI & Styling
- **Tailwind CSS** with custom design system
- **shadcn/ui** components for accessibility
- **Lucide React** for consistent iconography
- **Dark/Light theme support**

### Mock Backend
- **MSW (Mock Service Worker)** for API simulation
- **UUID** for unique ID generation
- **Comprehensive mock data** with 30 students and 15 job postings

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── auth/           # Authentication components
│   ├── dashboard/      # Dashboard-specific components
│   ├── layout/         # Layout components (Navbar, Sidebar)
│   └── ui/             # shadcn/ui components
├── pages/              # Page components
├── store/              # Zustand store configuration
├── lib/                # Utilities and API functions
│   ├── api.ts          # Mock API functions
│   ├── mock-data.ts    # Comprehensive mock data
│   └── utils.ts        # Helper utilities
├── hooks/              # Custom React hooks
└── types/              # TypeScript type definitions
```

## 🎨 Design System

### Color Palette
- **Background**: `#0b0b0d` (Near-black)
- **Surface**: `#0f1720` (Dark cards)
- **Primary Orange**: `#ff7a00` (Vibrant accent)
- **Success**: `#16a34a` (Green)
- **Warning**: `#eab308` (Yellow)
- **Destructive**: `#ef4444` (Red)

### Typography
- **Primary Font**: Inter (System fallback)
- **Monospace**: JetBrains Mono

### Components
All components follow the design system with semantic color tokens, ensuring consistency and maintainability.

## 🔥 Key Features Deep Dive

### 1. Smart Matching Engine
- Calculates compatibility scores based on student skills vs job requirements
- Recommends top matching opportunities
- Visual match percentage display

### 2. Application Workflow
```
Student Applies → Mentor Review → Admin/Recruiter Review → Interview → Offer/Rejection
```

### 3. Interview Management
- Calendar integration with academic schedules
- Online/offline interview support
- Automated notification system

### 4. Analytics & Reporting
- Real-time placement statistics
- Student progress tracking
- Company engagement metrics

## 🧪 Testing

The project includes comprehensive mock data for testing:
- **30 diverse student profiles** with varied skills and backgrounds
- **15 job postings** across different companies and roles
- **Realistic application scenarios** with different status flows

## 🚀 Deployment

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

The built files will be in the `dist/` directory, ready for deployment to any static hosting service.

## 📋 Demo Walkthrough

### 1. Student Journey
1. **Login** as student (student1@college.edu / demo123)
2. **View Dashboard** - See recommended jobs and application status
3. **Browse Jobs** - Filter and search available positions
4. **Apply** - One-click application with match score
5. **Track Progress** - Monitor application status and interviews

### 2. Admin/Placement Cell
1. **Login** as admin (admin@college.edu / demo123)
2. **Dashboard Overview** - View placement statistics
3. **Manage Jobs** - Create and edit job postings
4. **Review Applications** - Track student applications
5. **Analytics** - Monitor placement progress

### 3. Mentor Workflow
1. **Login** as mentor (mentor@college.edu / demo123)
2. **Pending Approvals** - Review student applications
3. **Student Progress** - Track mentee placement status
4. **Approve/Reject** - Provide guidance and approval

### 4. Recruiter Experience
1. **Login** as recruiter (recruiter@company.com / demo123)
2. **Post Jobs** - Create new opportunities
3. **Review Candidates** - Evaluate applications with match scores
4. **Schedule Interviews** - Coordinate interview sessions

## 🔧 Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Adding New Features
1. Create components in appropriate directories
2. Update routing in `App.tsx`
3. Add API endpoints in `lib/api.ts`
4. Update mock data as needed

## 🤝 Contributing

This is a prototype built for the Smart India Hackathon. The codebase is designed to be:
- **Well-documented** with clear component structure
- **Modular** for easy feature additions
- **Type-safe** with comprehensive TypeScript usage
- **Accessible** following WCAG guidelines

## 📄 License

This project is developed for the Smart India Hackathon and educational purposes.

---

**Built with ❤️ for seamless campus placement management**