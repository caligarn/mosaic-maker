# Mosaic Maker TODO

## Database & Backend Infrastructure
- [x] Design database schema for mosaic pieces (image URL, S3 key, position coordinates, creator info, timestamp, prompt, style metadata)
- [x] Create database migration and push schema
- [x] Implement S3 storage helpers for uploading generated images
- [x] Create tRPC procedures for fetching all mosaic pieces
- [x] Create tRPC procedure for adding new mosaic piece with metadata

## AI Integration
- [x] Set up fal.ai API client configuration with Flux Schnell model
- [x] Implement image generation endpoint with style and color constraints
- [x] Set up OpenAI API client for vision analysis
- [x] Implement vision-based edge matching algorithm to determine optimal placement position
- [x] Create helper function to analyze image edges and find best matching position in existing mosaic
- [x] Store API keys securely using webdev_request_secrets

## Frontend UI
- [x] Design responsive split-view layout (creation panel + mosaic viewer)
- [x] Build image generation form with prompt input and style guidance
- [x] Implement real-time mosaic grid display component
- [x] Add loading states for image generation process
- [x] Implement optimistic UI updates when new pieces are added
- [x] Add mobile-responsive design with collapsible panels
- [x] Display mosaic metadata (creator, timestamp, prompt) on hover/tap
- [x] Add visual feedback for style/color constraints

## Testing & Validation
- [x] Write vitest tests for mosaic piece creation
- [x] Write vitest tests for image generation integration
- [x] Write vitest tests for vision-based placement logic
- [x] Test complete user flow in browser (generate → place → display)
- [x] Validate responsive design on mobile devices
- [x] Test real-time updates and concurrent user contributions

## Deployment & Documentation
- [x] Create final checkpoint with all features complete
- [x] Document API keys setup process
- [x] Create user guide for mosaic creation workflow
- [x] Test public access via shareable link

## Bug Fixes
- [x] Fix fal.ai API 405 error by correcting endpoint and request format

## Style & Layout Updates
- [x] Change image generation to smaller size (512x512 square)
- [x] Update style constraints to watercolor with pastel colors only
- [x] Improve grid layout to display images in proper grid format
- [x] Update UI descriptions to reflect watercolor pastel style

## Grid Layout Improvements
- [x] Implement center-outward grid expansion (first image in center)
- [x] Remove all gaps/margins between grid images
- [x] Update placement logic to grow from center
- [x] Clear existing database images to restart with new style

## Image Generation Refinement
- [x] Add border constraint to image generation prompt

## Carcassonne-Style River System
- [x] Define river path patterns (left-right, top-bottom, curves, splits, etc.)
- [x] Update image generation to include random river in background
- [x] Store river edge data (which edges have river entry/exit points)
- [x] Enhance vision model to detect river positions on edges
- [x] Update placement algorithm to match river edges
- [x] Add database fields for river edge information
- [x] Clear existing images to restart with river system

## UI Improvements
- [x] Add "Clear All" button in footer to reset mosaic
- [x] Create tRPC procedure to clear all mosaic pieces
- [x] Verify first image is always placed at center (0,0)

## Style Adjustments
- [x] Remove border frame constraint from image generation prompt

## River System Refinement
- [x] Update river pattern prompts to place river in far background
- [x] Clarify river doesn't need to integrate with foreground subject

## Art Style & RNG Updates
- [x] Verify RNG mechanism for random river pattern selection (already implemented)
- [x] Update art style to abstract psychedelic with pastel colors
- [x] Add psychedelic background elements to complement river

## Grid Layout Fix
- [x] Remove sequential spiral pattern calculation
- [x] Use actual database position coordinates (positionX, positionY) for tile placement

## Dynamic Tile Scaling
- [x] Implement responsive tile size calculation based on grid dimensions
- [x] Scale tiles down as mosaic grows to keep entire grid visible
- [x] Set minimum and maximum tile sizes for readability (40px min, 250px max)

## Zoom Controls
- [x] Add zoom state management (zoom level)
- [x] Implement zoom in/out buttons with icons
- [x] Add mouse wheel zoom support (Ctrl/Cmd + Scroll)
- [x] Apply zoom to tile size calculation
- [x] Add zoom level indicator (percentage display)

## Layout Improvements
- [x] Center mosaic grid vertically in viewport

## River Direction Precision
- [x] Rewrite river pattern prompts with explicit edge-to-edge directional constraints
- [x] Add more specific language about river entry/exit points (e.g., "enters from LEFT edge, exits at BOTTOM edge")
- [ ] Test that rivers match Carcassonne-style precise connections
