# MedAssist Frontend - Angular 20

## Prerequisites

- **Node.js**: Version 18.17.0 or later (LTS recommended)
- **npm**: Version 10.0.0 or later
- **Angular CLI**: Version 20 (will be installed automatically)

## Quick Setup

### Option 1: Automated Setup (Recommended)

#### Windows (Command Prompt)
```cmd
cd frontend
setup.bat
```

#### Windows (PowerShell)
```powershell
cd frontend
.\setup.ps1
```

### Option 2: Manual Setup

1. **Install Angular CLI globally:**
   ```bash
   npm install -g @angular/cli@20
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm start
   ```

## Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── landing-page/          # Landing page component
│   │   ├── patient-queue/         # Patient queue dashboard
│   │   ├── admin-dashboard/       # Admin analytics dashboard
│   │   ├── services/              # API services
│   │   ├── app.component.ts       # Root component
│   │   ├── app.config.ts          # App configuration
│   │   └── app.routes.ts          # Routing configuration
│   ├── assets/                    # Static assets
│   ├── styles.scss                # Global styles
│   ├── main.ts                    # Application entry point
│   └── index.html                 # Main HTML file
├── angular.json                   # Angular CLI configuration
├── tsconfig.json                  # TypeScript configuration
├── tailwind.config.js             # TailwindCSS configuration
├── package.json                   # Dependencies and scripts
└── setup.bat/setup.ps1           # Setup scripts
```

## Available Scripts

- **`npm start`** - Start development server (http://localhost:4200)
- **`npm run build`** - Build for production
- **`npm run watch`** - Build and watch for changes
- **`npm test`** - Run unit tests

## Technology Stack

- **Framework**: Angular 20
- **Language**: TypeScript 5.8+
- **Styling**: TailwindCSS 3.4+
- **Charts**: ngx-charts 21.0+
- **Build Tool**: Angular CLI 20
- **Package Manager**: npm 10+

## Development

### Adding New Components
```bash
ng generate component component-name
```

### Adding New Services
```bash
ng generate service service-name
```

### Adding New Pipes
```bash
ng generate pipe pipe-name
```

## Troubleshooting

### Common Issues

1. **"ng command not found"**
   - Run: `npm install -g @angular/cli@20`

2. **Dependency conflicts**
   - Delete `node_modules` and `package-lock.json`
   - Run: `npm install`

3. **TypeScript errors**
   - Ensure Node.js version is 18.17.0+
   - Check `tsconfig.json` configuration

4. **Build errors**
   - Clear Angular cache: `ng cache clean`
   - Restart development server

### Version Compatibility

- **Angular**: 20.2.0+
- **Node.js**: 18.17.0+
- **npm**: 10.0.0+
- **TypeScript**: 5.8.0+

## Production Build

```bash
npm run build
```

The production build will be available in the `dist/medassist/` directory.

## Testing

```bash
npm test
```

Tests are configured with Karma and Jasmine.

## Support

For issues related to:
- **Angular**: Check [Angular Documentation](https://angular.io/docs)
- **TailwindCSS**: Check [TailwindCSS Documentation](https://tailwindcss.com/docs)
- **ngx-charts**: Check [ngx-charts Documentation](https://swimlane.github.io/ngx-charts/)
