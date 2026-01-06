# Collaborative Mosaic Creator

A real-time collaborative web application where multiple people can generate AI images that automatically arrange themselves into a cohesive visual mosaic. Each generated image is intelligently placed using vision AI to create seamless edge matching.

## Features

### 🎨 AI-Powered Image Generation
- Generate images using **fal.ai Flux Schnell** model
- Automatic style constraints ensure visual cohesion
- Vibrant colors and geometric patterns for mandala-inspired aesthetics
- Fast generation (4-step inference optimized for speed)

### 🧩 Intelligent Mosaic Placement
- **OpenAI Vision API** analyzes each generated image
- Automatically determines optimal placement based on edge color and pattern matching
- Creates a growing, collaborative mosaic with visual flow
- Grid-based positioning system with coordinate tracking

### 🌐 Real-Time Collaboration
- Public access via shareable link (no authentication required)
- Auto-refresh every 10 seconds to show new contributions
- See pieces from all contributors in real-time
- Track creator names, timestamps, and prompts for each piece

### 📱 Responsive Design
- **Desktop**: Split-view layout with mosaic viewer and creation panel side-by-side
- **Mobile**: Toggle between mosaic view and creation form with floating action button
- Optimized for all screen sizes with touch-friendly interactions
- Hover/tap on pieces to view detailed metadata

## Technology Stack

### Backend
- **Node.js** + **Express** + **tRPC** for type-safe API
- **MySQL/TiDB** database with Drizzle ORM
- **S3** for persistent image storage
- **fal.ai** for image generation
- **OpenAI GPT-4o-mini** with vision for placement analysis

### Frontend
- **React 19** with TypeScript
- **Tailwind CSS 4** for styling
- **shadcn/ui** component library
- **Framer Motion** for animations
- **Wouter** for routing

## Getting Started

### Prerequisites
- Node.js 22+
- pnpm package manager
- MySQL/TiDB database
- API keys for fal.ai and OpenAI

### Installation

1. Clone the repository and install dependencies:
```bash
pnpm install
```

2. Configure environment variables:
The following API keys are already configured:
- `FAL_AI_API_KEY` - For image generation
- `OPENAI_API_KEY` - For vision-based placement
- `DATABASE_URL` - Database connection string

3. Push database schema:
```bash
pnpm db:push
```

4. Start development server:
```bash
pnpm dev
```

The app will be available at `http://localhost:3000`

## How It Works

### Image Generation Flow

1. **User Input**: User enters a text prompt describing what they want to create
2. **Style Enhancement**: Prompt is automatically enhanced with style constraints:
   - "vibrant colors, geometric patterns, mandala-inspired, cohesive art style"
3. **AI Generation**: fal.ai Flux Schnell generates a square HD image (1024x1024)
4. **Storage**: Generated image is uploaded to S3 for persistent storage
5. **Vision Analysis**: OpenAI vision model analyzes the image edges and colors
6. **Placement**: AI determines optimal position by comparing with existing pieces
7. **Database**: Piece metadata saved with position, prompt, creator, and timestamp
8. **Display**: Mosaic updates in real-time for all viewers

### Placement Algorithm

The vision-based placement algorithm:
1. Identifies all available edge positions adjacent to existing pieces
2. For each candidate position, finds neighboring pieces
3. Uses OpenAI vision to analyze edge colors and patterns
4. Compares new image with neighbors to find best visual match
5. Places image at position with highest cohesion score
6. Falls back to first available position if vision analysis fails

### Grid System

- Origin point (0, 0) for the first piece
- Positive X extends right, positive Y extends up
- Each piece occupies one grid cell
- Grid dynamically expands as pieces are added
- Empty cells shown as dashed placeholders

## Database Schema

### `mosaic_pieces` Table
- `id` - Auto-increment primary key
- `imageUrl` - S3 URL for the generated image
- `imageKey` - S3 key for file reference
- `positionX` - Grid X coordinate
- `positionY` - Grid Y coordinate
- `prompt` - User's original text prompt
- `artStyle` - Art style constraint applied
- `colorPalette` - Color palette constraint
- `creatorName` - Creator's name (optional, defaults to "Anonymous")
- `userId` - User ID if authenticated (optional)
- `createdAt` - Timestamp of creation

## API Endpoints

### `mosaic.getAllPieces`
- **Type**: Query
- **Auth**: Public
- **Returns**: Array of all mosaic pieces ordered by creation date

### `mosaic.createPiece`
- **Type**: Mutation
- **Auth**: Public
- **Input**:
  - `prompt` (string, required) - Text description for image generation
  - `creatorName` (string, optional) - Creator's display name
- **Returns**:
  - `success` (boolean)
  - `imageUrl` (string) - S3 URL of generated image
  - `position` (object) - x, y coordinates
  - `reasoning` (string) - AI's placement explanation

## Testing

Run the test suite:
```bash
pnpm test
```

Test coverage includes:
- API key configuration validation
- Database operations (CRUD for mosaic pieces)
- Image generation workflow with mocked external APIs
- Vision-based placement logic
- Error handling for API failures
- Input validation

## Deployment

1. Create a checkpoint:
```bash
# All features are implemented and tested
# Use the Management UI to create a checkpoint
```

2. Publish via Management UI:
- Click "Publish" button in the header
- Your app will be deployed with a public URL
- Share the link for collaborative mosaic creation

## Project Structure

```
mosaic-maker/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── MosaicGrid.tsx       # Grid display component
│   │   │   ├── CreatePieceForm.tsx  # Image generation form
│   │   │   └── ui/                  # shadcn/ui components
│   │   ├── pages/
│   │   │   └── Home.tsx             # Main application page
│   │   ├── lib/
│   │   │   └── trpc.ts              # tRPC client setup
│   │   └── index.css                # Global styles & theme
├── server/
│   ├── routers.ts                   # tRPC API routes
│   ├── db.ts                        # Database queries
│   ├── falai.ts                     # fal.ai integration
│   ├── visionPlacement.ts           # OpenAI vision placement
│   ├── storage.ts                   # S3 storage helpers
│   └── *.test.ts                    # Vitest test files
├── drizzle/
│   └── schema.ts                    # Database schema
└── todo.md                          # Feature tracking
```

## Contributing

To add new features:
1. Update `todo.md` with the new feature
2. Implement backend logic in `server/`
3. Add tRPC procedures in `server/routers.ts`
4. Create frontend components in `client/src/components/`
5. Write vitest tests in `server/*.test.ts`
6. Update this README

## License

MIT

## Support

For questions or issues, visit [https://help.manus.im](https://help.manus.im)
