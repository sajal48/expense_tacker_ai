# 💰 Expense Tracker AI

A modern, full-stack expense tracking application built with Next.js 16, featuring AI-powered receipt analysis and comprehensive spending analytics.

## ✨ Features

### 🎨 Modern Dashboard
- **Clean, intuitive UI** with shadcn/ui components
- **4 KPI cards** displaying key metrics:
  - Total Expenses (all time)
  - This Month's spending
  - Total Transactions count
  - Average transaction amount
- **Quick action cards** with hover effects for easy navigation
- **AI-powered tips** and recommendations
- **Responsive design** that works on all devices

### 📊 Analytics Dashboard
- **Comprehensive spending insights** with interactive charts:
  - Monthly spending trends (line chart)
  - Category distribution (donut chart)
  - Payment method breakdown (bar chart)
  - Top 5 spending categories (horizontal bar chart)
- **Tabbed navigation** organizing analytics into:
  - Overview - General spending summary
  - Categories - Detailed category analysis with progress bars
  - Trends - Time-based spending patterns
  - Payment - Payment method statistics
- **Weekly comparison** showing spending changes week-over-week
- **Summary statistics** at the top of the page

### 💳 Expense Management
- **Add, edit, and delete expenses** with ease
- **Categorize expenses** (Food, Transport, Entertainment, Utilities, Healthcare, Shopping, Education, Travel, Other)
- **Payment method tracking** (Cash, Credit Card, Debit Card, Digital Wallet, Bank Transfer)
- **Date-based filtering** to view expenses by time period
- **Search functionality** to find specific expenses
- **Expense statistics** showing totals and counts

### 🤖 AI-Powered Features
- **Receipt image analysis** - Upload receipt photos for automatic data extraction
- **Expense confirmation** - Review and confirm AI-extracted expense details
- **Multiple expense detection** - Extract multiple expenses from a single receipt
- **Smart categorization** - AI suggests appropriate categories
- **Chat assistant** - Get financial advice and insights via natural language
- **Spending pattern analysis** - AI identifies trends and provides recommendations

### 🔐 Authentication & Security
- **Secure authentication** with Supabase Auth
- **Email/password login** with proper validation
- **Password reset** functionality
- **Protected routes** requiring authentication
- **User session management**

### 🎯 User Experience
- **Consistent header component** across all pages
- **User avatar** with initials display
- **Smooth transitions** and hover effects
- **Loading states** for better feedback
- **Error handling** with user-friendly messages
- **Empty states** with helpful call-to-actions
- **Responsive navigation** that adapts to screen size

## 🛠️ Tech Stack

### Frontend
- **Next.js 16** - React framework with App Router
- **React 19** - Latest React with Server Components
- **TypeScript** - Type-safe development
- **Tailwind CSS 4** - Utility-first styling with new PostCSS plugin
- **shadcn/ui** - High-quality UI component library
- **Recharts** - Composable charting library
- **Lucide React** - Beautiful icon set

### Backend
- **Supabase** - Backend as a Service
  - PostgreSQL database
  - Authentication
  - Row Level Security
  - Real-time subscriptions
- **Next.js Server Actions** - Type-safe server mutations
- **Vercel AI SDK** - AI-powered features integration

### Development Tools
- **ESLint** - Code linting
- **TypeScript** - Type checking
- **Git** - Version control

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- npm, yarn, pnpm, or bun package manager
- Supabase account (for database and auth)
- OpenAI API key (for AI features)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/sajal48/expense_tacker_ai.git
cd expense_tacker_ai
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env.local` file in the root directory with:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
OPENAI_API_KEY=your_openai_api_key
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Database Setup

The application uses Supabase PostgreSQL. Make sure you have:
- An `expenses` table with columns: `id`, `user_id`, `amount`, `category`, `payment_method`, `description`, `date`, `created_at`
- Proper Row Level Security policies enabled
- Authentication configured in Supabase dashboard

## 📱 Pages

- **`/`** - Landing page (redirects to dashboard if authenticated)
- **`/signin`** - Sign in page
- **`/signup`** - Sign up page
- **`/forgot-password`** - Password reset request
- **`/reset-password`** - Password reset confirmation
- **`/dashboard`** - Main dashboard with overview and quick actions
- **`/expenses`** - Expense management page
- **`/analytics`** - Comprehensive analytics dashboard

## 🎨 UI Components

All UI components are built with **shadcn/ui** for consistency:
- `Button` - Interactive buttons with variants
- `Card` - Content containers with headers
- `Input` - Form input fields
- `Select` - Dropdown selectors
- `Dialog` - Modal dialogs
- `Avatar` - User profile avatars
- `Badge` - Status and label badges
- `Progress` - Progress bars
- `Tabs` - Tabbed navigation
- `Table` - Data tables
- `Chart` - Analytics charts (via shadcn/ui + Recharts)
- `AppHeader` - Reusable header component

## 📊 Analytics Features

### Chart Types
- **Line Charts** - Monthly spending trends
- **Donut Charts** - Category distribution
- **Bar Charts** - Payment methods and top categories
- **Progress Bars** - Category and payment percentages

### Metrics Displayed
- Total spending across all time
- Monthly spending totals
- Weekly comparisons
- Average transaction amount
- Transaction counts
- Category-wise breakdowns
- Payment method distributions

## 🤖 AI Features

### Receipt Analysis
1. Upload a receipt image
2. AI extracts expense details (amount, description, date)
3. Review and confirm extracted data
4. Save to expenses database

### Chat Assistant
- Ask questions about spending patterns
- Get budget recommendations
- Analyze expenses by category or date
- Receive financial advice

## 🔒 Security

- **Row Level Security** - Database-level access control
- **Server-side authentication** - Secure session management
- **Protected API routes** - Server Actions with auth checks
- **Environment variables** - Sensitive data protection
- **Type safety** - TypeScript for compile-time checks

## 📈 Future Enhancements

- [ ] Budget setting and tracking
- [ ] Recurring expense management
- [ ] Export data to CSV/PDF
- [ ] Multi-currency support
- [ ] Expense sharing with family/team
- [ ] Mobile app (React Native)
- [ ] Expense reminders and notifications
- [ ] Advanced AI insights and predictions

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - The React Framework
- [shadcn/ui](https://ui.shadcn.com/) - UI Component Library
- [Supabase](https://supabase.com/) - Backend Platform
- [Vercel AI SDK](https://sdk.vercel.ai/) - AI Integration
- [Tailwind CSS](https://tailwindcss.com/) - Styling Framework

---

Built with ❤️ using Next.js 16 and shadcn/ui
