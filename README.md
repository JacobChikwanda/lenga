# Lenga - Design Project Management

**YOUR VISION. ORGANIZED.**

Lenga is a design project management platform that helps you organize your reference images, manage project metadata, and structure your design workflow.

## 🚀 Features

### Core Capabilities
- **Smart Asset Management**: Upload and organize reference images with detailed metadata
- **Flexible Project Types**: Support for Social Media, Print, Custom, and Product designs
- **Platform-Specific Optimization**: Pre-configured dimensions and settings for popular platforms (TikTok, Instagram, LinkedIn, etc.)
- **Font Pairing System**: Choose from curated font combinations with personality tags
- **Project Management**: Create, duplicate, and manage multiple design projects

### Advanced Features
- **Asset Metadata**: Add labels and insights to each reference image (e.g., "This food item costs $30.00")
- **Role-Based Assets**: Categorize images as Style, Subject, Layout, or Extract & Use
- **Dimension Control**: Specify exact dimensions or use platform presets
- **Auto-Save**: Automatic progress saving as you configure your project

## 📋 Prerequisites

- **Node.js** 18+ and **pnpm** (or npm/yarn)
- **SQLite** (included with Prisma)

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd lenga
```

### 2. Install Dependencies
```bash
pnpm install
# or
npm install
# or
yarn install
```

### 3. Set Up Environment Variables

Create a `.env` file in the root directory:

```env
# Database URL (Required)
DATABASE_URL="file:./dev.db"

# Optional: App URL for production
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Set Up Database

```bash
# Generate Prisma Client
pnpm prisma generate

# Run migrations
pnpm prisma migrate dev
```

### 5. Start Development Server

```bash
pnpm dev
# or
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🏗️ Project Structure

```
lenga/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── migrations/            # Database migrations
├── src/
│   ├── app/                   # Next.js app router
│   │   ├── api/              # API routes
│   │   │   ├── projects/     # Project CRUD operations
│   │   │   └── assets/       # Asset upload/delete
│   │   ├── dashboard/        # Dashboard pages
│   │   └── studio/           # Studio workspace
│   ├── features/
│   │   ├── dashboard/        # Dashboard components & hooks
│   │   └── studio/            # Studio components & logic
│   ├── components/            # Shared UI components
│   └── lib/                   # Utilities
├── uploads/                   # Uploaded images storage
└── public/                    # Static assets
```

## 🎨 Technology Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Database**: SQLite with Prisma ORM
- **State Management**: Zustand
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI, Framer Motion
- **Data Fetching**: TanStack Query (React Query)

## 📚 Key Concepts

### Projects
A project represents a design task. Each project contains:
- Metadata (category, platform, dimensions, fonts)
- Reference assets (images with roles and metadata)

### Asset Roles
Reference images can be assigned one of four roles:
- **Style** 🎨: Color palette, visual style, typography
- **Subject** 🎯: Main content or focal point
- **Layout** 📐: Composition and arrangement
- **Extract & Use** ✂️: Direct pixel extraction

### Asset Metadata
Each asset can have:
- **Label**: A name/identifier (e.g., "Premium Burger")
- **Insight**: Detailed context (e.g., "This food item costs $30.00")
- **Role**: How the image should be used (Style, Subject, Layout, or Extract & Use)

This metadata helps organize and categorize your reference images for better project management.

## 🔧 Configuration

### Supported Platforms

**Social Media:**
- TikTok (1080×1920)
- Instagram (1080×1080, 1080×1350)
- LinkedIn (1200×627)
- Twitter/X (1200×675)
- Facebook (1200×630)

**Print:**
- A4 (2480×3508)
- Letter (2550×3300)
- Business Card (1050×600)
- Poster (2400×3600)

**Custom:**
- Any dimensions you specify

### Font Personalities
- Bold & Clean
- Elegant & Creative
- Modern & Minimal
- Playful & Fun
- Professional & Trustworthy

## 🚀 Deployment

### Build for Production

```bash
pnpm build
pnpm start
```

### Environment Variables for Production

Ensure these are set in your production environment:
- `DATABASE_URL`: Production database path
- `NEXT_PUBLIC_APP_URL`: Your production URL

### Database Migration

For production, run:
```bash
pnpm prisma migrate deploy
```

## 📖 Usage

See [USAGE_GUIDE.md](./USAGE_GUIDE.md) for detailed step-by-step instructions on using Lenga.

## 🐛 Troubleshooting

### Common Issues

**Database errors**
- Run `pnpm prisma generate` to regenerate the Prisma client
- Run `pnpm prisma migrate dev` to apply migrations

**Image upload fails**
- Check that the `uploads/` directory exists and is writable
- Verify file size limits (default: 10MB per file)

## 🤝 Contributing

This project follows a modular architecture with strict file size limits:
- No file should exceed 100 lines
- Components must be single-responsibility
- Logic, types, and styles should be separated

## 📄 License

[Add your license here]

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org)
- UI components from [Radix UI](https://www.radix-ui.com)
- Animations by [Framer Motion](https://www.framer.com/motion/)

---

**Made with ✨ by the Lenga team**
