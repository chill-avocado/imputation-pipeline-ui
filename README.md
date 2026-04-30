# 🧬 Genome Imputation Pipeline UI

A modern, user-friendly web interface for genome imputation and Polygenic Score (PGS) analysis on Google Cloud Platform.

## Features

### Input Management
- **Multiple format support**: VCF, PLINK binary, 23andMe raw data
- **Drag-and-drop file upload** with progress tracking
- **Sample ID management** for result organization

### Imputation Configuration
- **Genome assemblies**: GRCh37 (hg19) and GRCh38 (hg38)
- **Reference panels**: 
  - HRC r1.1 (GRCh37, EUR-focused)
  - 1000G Phase3 (GRCh37, diverse)
  - 1000G HighCov (GRCh38)
- **Phasing engines**: Eagle, SHAPEIT5, or auto-select
- **Chromosome selection**: Single or full genome analysis
- **Ancestry estimation**: PCA-based (EUR, AFR, EAS, SAS)

### Advanced Parameters
- **Beagle tuning**: Window size, overlap, Ne, threading
- **Quality control gates**: Variant count, DS completeness, mean DS thresholds
- **Advanced features**:
  - Checkpointing and automatic retry (up to 3 attempts)
  - Detailed logging for debugging
  - Benchmarking with withheld variant evaluation
  - Ancestry inference with confidence scores

### Polygenic Score Analysis
- **PGS Catalog integration**: Search and select traits
- **Ancestry-aware filtering**: PGS recommendations based on estimated ancestry
- **Per-trait scoring**: Height, BMI, disease risk, and more
- **Percentile reporting**: Compare results to population norms

### Job Management
- **Real-time progress tracking** with stage-by-stage updates
- **Status polling** with 5-second refresh intervals
- **Email notifications** at key milestones
- **Job history** for tracking multiple analyses
- **Checkpoint resume** if interrupted

### Results Dashboard
- **Quality metrics**: DS completeness, mean DS, variant counts
- **Performance stats**: Runtime, memory usage, CPU utilization
- **Ancestry results**: Population assignment with confidence
- **PGS results**: Scores, percentiles, population comparison
- **Output files**: Downloadable imputed genotypes, QC reports

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Bundler**: Vite
- **Styling**: CSS3 with CSS variables
- **Build Tool**: TypeScript compiler

## Installation

### Prerequisites
- Node.js 16+ 
- npm or yarn
- Backend API running (see chill-avocado/imputation-pipeline)

### Setup

```bash
# Clone repository
git clone <repo-url>
cd imputation-pipeline-ui

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local with your API endpoint

# Start development server
npm run dev
```

The application will open at `http://localhost:5173`

## Building for Production

```bash
# Build optimized bundle
npm run build

# Preview production build
npm run preview

# Type check before deployment
npm run type-check
```

## Project Structure

```
src/
├── api/
│   └── client.ts           # API communication layer
├── components/
│   ├── App.tsx             # Main application component
│   ├── Header.tsx          # Top navigation
│   ├── Navigation.tsx      # Step navigation controls
│   ├── StepIndicator.tsx   # Progress indicator
│   └── steps/
│       ├── StepInput.tsx         # File upload & sample ID
│       ├── StepConfiguration.tsx # Assembly & reference selection
│       ├── StepAdvanced.tsx      # Beagle, QC, PGS settings
│       ├── StepReview.tsx        # Configuration review & submit
│       └── StepResults.tsx       # Job status & results display
├── hooks/                  # Custom React hooks
├── stores/
│   └── pipelineStore.ts    # Zustand state management
├── types/
│   └── index.ts            # TypeScript interfaces
├── styles/
│   └── index.css           # Global styles
└── main.tsx               # React entry point
```

## API Integration

The UI communicates with the backend via REST API. Required endpoints:

```
POST /api/upload              # File upload
POST /api/pipeline/submit     # Submit pipeline job
GET  /api/pipeline/jobs/{id}  # Get job status
GET  /api/pipeline/results/{id} # Get results
GET  /api/pgs/traits          # List PGS traits
POST /api/validate            # Validate input file
POST /api/pipeline/jobs/{id}/cancel # Cancel job
```

See [API Integration Guide](docs/API.md) for details.

## Configuration

### Environment Variables

```
VITE_API_BASE_URL          Backend API endpoint (required)
VITE_GCP_PROJECT_ID        GCP project for storage access
VITE_GCP_REGION            GCP region (default: us-central1)
VITE_ENABLE_BENCHMARKING   Enable benchmarking UI (default: true)
VITE_ENABLE_ANCESTRY       Enable ancestry estimation (default: true)
VITE_ENABLE_PGS            Enable PGS analysis (default: true)
```

### Customization

#### Colors & Branding
Edit CSS variables in `src/styles/index.css`:
```css
:root {
  --primary: #1f2937;
  --secondary: #3b82f6;
  /* ... */
}
```

#### Reference Panels
Update reference panel options in `StepConfiguration.tsx`:
```typescript
const referenceOptions = {
  GRCh37: [ /* ... */ ],
  GRCh38: [ /* ... */ ],
}
```

#### PGS Traits
Load from PGS Catalog or custom JSON in `StepAdvanced.tsx`

## Deployment

### Docker

```dockerfile
FROM node:18-alpine as builder
WORKDIR /app
COPY package*.json .
RUN npm ci
COPY src .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Cloud Run

```bash
npm run build
gcloud run deploy imputation-pipeline-ui \
  --source . \
  --runtime nodejs18 \
  --region us-central1
```

### Vercel / Netlify

```bash
npm run build
# Deploy dist/ folder
```

## Development

### Development Server

```bash
npm run dev
```

Starts Vite dev server with hot module replacement

### Type Checking

```bash
npm run type-check
```

Verify TypeScript types without building

### Linting

```bash
npm run lint
```

Check code style with ESLint

## State Management

Uses Zustand for global state:

```typescript
import { usePipelineStore } from './stores/pipelineStore'

const { config, updateConfig, jobStatus, setJobStatus } = usePipelineStore()
```

Key store methods:
- `updateConfig(updates)` - Update pipeline configuration
- `setJobStatus(status)` - Set active job status
- `setResults(results)` - Store completed results
- `nextStep() / prevStep()` - Navigate between wizard steps
- `resetConfig()` - Clear all settings for new analysis

## Error Handling

- **File upload errors**: Validated at client and server
- **Submission failures**: User-friendly error messages with job ID
- **Status polling**: Automatic retry with exponential backoff
- **API errors**: Handled at client layer with fallback messaging

## Performance

- **Code splitting**: Lazy load step components
- **Memoization**: Prevent unnecessary re-renders
- **CSS variables**: Single source of truth for theming
- **Responsive design**: Mobile-first, works on all devices

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari 14+, Chrome Android)

## Testing

```bash
# Run tests (when implemented)
npm run test

# Coverage
npm run test:coverage
```

## Contributing

1. Create feature branch: `git checkout -b feature/my-feature`
2. Make changes and test
3. Submit pull request

## License

MIT License - see LICENSE file

## Support

For issues or questions:
- GitHub Issues: [chill-avocado/imputation-pipeline](https://github.com/chill-avocado/imputation-pipeline/issues)
- Email: support@example.com
- Documentation: [Full Guide](docs/USER_GUIDE.md)

## Citation

If you use this pipeline in research, please cite:

```bibtex
@software{imputation_pipeline_2024,
  title={Genome Imputation Pipeline},
  author={Your Team},
  year={2024},
  url={https://github.com/chill-avocado/imputation-pipeline}
}
```

## Related Links

- [Backend Repository](https://github.com/chill-avocado/imputation-pipeline)
- [HRC Reference Panel](http://www.haplotype-reference-consortium.org/)
- [PGS Catalog](https://www.pgscatalog.org/)
- [1000 Genomes Project](https://www.internationalgenome.org/)
