# CodeArena - Competitive Programming Contest Platform

A modern, responsive web application for organizing and participating in competitive programming contests. Built with React, TypeScript, and Tailwind CSS.

## Live Demo

**🔗 [Visit CodeArena](https://YashKhote.github.io/CodeArena)**

## Features

### Contest Management
- **Create Custom Contests** - Set up contests with customizable settings
- **Problem Integration** - Fetch problems from Codeforces API
- **Time Management** - Built-in contest timers and scheduling
- **Difficulty Filtering** - Filter problems by rating and tags

### Analytics & Tracking
- **Performance Analytics** - Detailed statistics and progress tracking
- **Problem Solving Stats** - Track solved problems across all contests
- **Rating Analysis** - Visualize your competitive programming journey
- **Contest History** - Complete breakdown of past contest performances

### User Experience
- **Authentication System** - Secure login and signup
- **Dark/Light Theme** - Toggle between themes
- **Responsive Design** - Works seamlessly on all devices
- **Real-time Updates** - Live problem status tracking

### Technical Features
- **Codeforces Integration** - Real-time problem fetching
- **Local Storage** - Offline capability for problem tracking
- **Modern UI/UX** - Clean, intuitive interface
- **Performance Optimized** - Fast loading and smooth interactions

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **Build Tool**: Vite
- **Icons**: Lucide React
- **State Management**: React Context API
- **API Integration**: Axios
- **Deployment**: GitHub Pages

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/YashKhote/CodeArena.git
   cd CodeArena
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   ```
   http://localhost:5173
   ```

### Build for Production

```bash
npm run build
npm run preview
```


## Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_key
```

### Customization
- Modify `tailwind.config.js` for custom styling
- Update `vite.config.ts` for build configurations
- Customize themes in `src/contexts/ThemeContext.tsx`

## 📊 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Contest/        # Contest-related components
│   ├── Layout/         # Layout components (Header, Sidebar)
│   └── ui/             # Basic UI components
├── contexts/           # React Context providers
├── lib/                # Utility libraries and configurations
├── pages/              # Page components
├── services/           # API services
├── types/              # TypeScript type definitions
└── styles/             # Global styles
```

