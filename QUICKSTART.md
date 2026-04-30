# Quick Start Guide

Get the Genome Imputation Pipeline UI running in 5 minutes.

## 1. Clone & Install

```bash
git clone <repo-url> imputation-pipeline-ui
cd imputation-pipeline-ui
npm install
```

## 2. Configure Backend

Copy the environment template and add your API endpoint:

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```
VITE_API_BASE_URL=http://localhost:3000/api
```

## 3. Start Development Server

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

## 4. Test the Workflow

### Step 1: Input
- Enter Sample ID: `TEST_001`
- Choose input format: VCF
- Upload a test VCF file (or create minimal test data)

### Step 2: Configuration
- Select assembly: GRCh37
- Choose reference: Auto-select (HRC)
- Select chromosomes: Just chr22 for quick test
- Phasing: Eagle (auto)

### Step 3: Advanced
- Keep defaults for Beagle parameters
- Enable QC: yes
- Optional: Enable PGS, select a trait

### Step 4: Review
- Review settings
- Click "Submit Analysis"

### Step 5: Results
- Monitor job progress
- Check stage-by-stage updates
- View results when complete

## Common Tasks

### Change API Endpoint

Update `VITE_API_BASE_URL` in `.env.local`:

```bash
# Local development
VITE_API_BASE_URL=http://localhost:3000/api

# Remote staging
VITE_API_BASE_URL=https://staging.example.com/api

# Production
VITE_API_BASE_URL=https://api.example.com/v1
```

### Customize Colors

Edit `src/styles/index.css` CSS variables:

```css
:root {
  --primary: #YOUR_COLOR;
  --secondary: #YOUR_COLOR;
}
```

### Add New Configuration Option

1. Add field to `src/types/index.ts`:
   ```typescript
   interface PipelineConfig {
     myNewOption: string;
   }
   ```

2. Update `src/stores/pipelineStore.ts` default config

3. Add UI control in relevant step component

### Debug Mode

Open browser DevTools (F12) to see:
- Console logs for API errors
- Network tab for API requests
- Redux DevTools for state changes (if installed)

## Build for Production

```bash
npm run build
# Creates optimized bundle in dist/

npm run preview
# Test production build locally
```

## Troubleshooting

### "Cannot reach API"
- Check backend is running: `http://localhost:3000/api/health`
- Verify `VITE_API_BASE_URL` in `.env.local`
- Check browser Network tab for CORS errors
- Backend needs CORS headers for your domain

### "File upload fails"
- Check file size (max 5GB typical)
- Verify file format (VCF must be gzipped)
- Check backend disk space

### "Form validation errors"
- Sample ID must be alphanumeric
- File must be selected
- Reference panel must be chosen for assembly

### "TypeScript errors"
```bash
npm run type-check
# Shows all type issues
```

## Next Steps

- [Full Documentation](README.md)
- [API Integration Guide](docs/API.md)
- [User Guide](docs/USER_GUIDE.md)
- [Deployment Guide](docs/DEPLOYMENT.md)

## Support

```bash
# Check versions
npm --version
node --version

# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Check for updates
npm outdated
npm update
```

## Performance Tips

- Use modern browser (Chrome 90+, Firefox 88+)
- For large files (>1GB), use VCF.gz with tabix index
- Monitor network latency to API server
- Keep dev tools closed while testing (improves performance)

---

Happy analyzing! 🧬
