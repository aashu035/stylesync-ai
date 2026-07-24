/**
 * @file app.js
 * Main application controller for StyleSync AI.
 * Connects photo upload -> color analysis -> palette generation -> results display.
 */

import { analyzeImage } from './colorAnalysis.js';
import { classifySeason } from './paletteEngine.js';
import { getStyleCards, renderStyleCards } from './styleCards.js';

// ── DOM References ──────────────────────────────────────────────────────────
const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const uploadPreview = document.getElementById('upload-preview');
const previewImage = document.getElementById('preview-image');
const changePhotoBtn = document.getElementById('change-photo');

const heroSection = document.getElementById('hero-section');
const uploadSection = document.getElementById('upload-section');
const loadingSection = document.getElementById('loading-section');
const resultsSection = document.getElementById('results-section');
const errorSection = document.getElementById('error-section');

const seasonCard = document.getElementById('season-card');
const seasonName = document.getElementById('season-name');
const seasonDescription = document.getElementById('season-description');
const undertoneBadge = document.getElementById('undertone-badge');
const seasonMetals = document.getElementById('season-metals');
const paletteGrid = document.getElementById('palette-grid');
const avoidGrid = document.getElementById('avoid-grid');
const styleCardsContainer = document.getElementById('style-cards-container');

const retryButton = document.getElementById('retry-button');
const errorMessage = document.getElementById('error-message');
const errorRetry = document.getElementById('error-retry');

// ── Constants ───────────────────────────────────────────────────────────────
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// ── State ───────────────────────────────────────────────────────────────────
let currentFile = null;

// ── Utility Functions ───────────────────────────────────────────────────────

/**
 * Shows a section and hides all others (except hero and upload).
 * @param {'loading' | 'results' | 'error' | 'upload'} section
 */
function showSection(section) {
  loadingSection.classList.add('hidden');
  resultsSection.classList.add('hidden');
  errorSection.classList.add('hidden');

  switch (section) {
    case 'loading':
      loadingSection.classList.remove('hidden');
      loadingSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      break;
    case 'results':
      resultsSection.classList.remove('hidden');
      resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      break;
    case 'error':
      errorSection.classList.remove('hidden');
      errorSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      break;
    case 'upload':
      uploadSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      break;
  }
}

/**
 * Validates the uploaded file.
 * @param {File} file
 * @returns {{ valid: boolean, error?: string }}
 */
function validateFile(file) {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { valid: false, error: 'Please upload a JPG, PNG, or WebP image.' };
  }
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'Image must be under 10MB.' };
  }
  return { valid: true };
}

/**
 * Updates CSS custom properties on :root for the color-reactive environment.
 * @param {Object} analysisResult - Result from analyzeImage
 * @param {Object} seasonData - Result from classifySeason
 */
function updateColorEnvironment(analysisResult, seasonData) {
  const root = document.documentElement;
  const primary = analysisResult.skinTone;
  const accent = analysisResult.dominantColors[1] || analysisResult.dominantColors[0];

  root.style.setProperty('--user-primary', primary.hex);
  root.style.setProperty('--user-accent', accent.hex);
  root.style.setProperty(
    '--user-glow',
    `${primary.hex}4D` // hex with ~30% opacity
  );
}

/**
 * Renders palette swatches into a grid container.
 * @param {HTMLElement} container
 * @param {Array} colors - Array of { hex, name, reason? }
 */
function renderPalette(container, colors) {
  container.innerHTML = '';
  colors.forEach((color, i) => {
    const swatch = document.createElement('div');
    swatch.className = 'palette-swatch';
    swatch.style.backgroundColor = color.hex;
    swatch.style.setProperty('--i', i);
    swatch.setAttribute('title', color.reason || color.name);

    // Determine text color based on perceived brightness
    const hex = color.hex.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    swatch.style.color = brightness > 128 ? '#1a1a1a' : '#ffffff';

    const nameSpan = document.createElement('span');
    nameSpan.textContent = color.name;
    swatch.appendChild(nameSpan);

    container.appendChild(swatch);
  });
}

/**
 * Renders metal recommendations.
 * @param {HTMLElement} container
 * @param {string[]} metals
 */
function renderMetals(container, metals) {
  container.innerHTML = '';
  metals.forEach(metal => {
    const tag = document.createElement('span');
    tag.className = 'season-badge';
    tag.textContent = metal;
    tag.style.marginRight = '8px';
    tag.style.marginBottom = '8px';
    container.appendChild(tag);
  });
}

// ── Core Analysis Pipeline ──────────────────────────────────────────────────

/**
 * Runs the full analysis pipeline on the selected file.
 * @param {File} file
 */
async function runAnalysis(file) {
  try {
    showSection('loading');

    // Step 1: Analyze colors from image
    const analysisResult = await analyzeImage(file);

    // Step 2: Classify season and generate palette
    const seasonData = classifySeason(analysisResult);

    // Step 3: Update the color-reactive environment
    updateColorEnvironment(analysisResult, seasonData);

    // Step 4: Render results
    // Season card
    seasonName.textContent = seasonData.title;
    seasonDescription.textContent = seasonData.description;
    undertoneBadge.textContent =
      analysisResult.undertone.charAt(0).toUpperCase() +
      analysisResult.undertone.slice(1) +
      ' Undertone';

    // Metals
    renderMetals(seasonMetals, seasonData.metals);

    // Palette swatches
    renderPalette(paletteGrid, seasonData.palette);
    renderPalette(avoidGrid, seasonData.avoid);

    // Style cards
    const cards = getStyleCards(seasonData.season);
    renderStyleCards(styleCardsContainer, cards, seasonData.palette);

    // Show results
    showSection('results');

  } catch (err) {
    console.error('Analysis failed:', err);
    errorMessage.textContent = err.message || 'Something went wrong. Please try again.';
    showSection('error');
  }
}

// ── File Handling ───────────────────────────────────────────────────────────

/**
 * Handles a selected file: validates, previews, and runs analysis.
 * @param {File} file
 */
function handleFile(file) {
  const validation = validateFile(file);
  if (!validation.valid) {
    dropzone.classList.add('dropzone--error');
    errorMessage.textContent = validation.error;
    showSection('error');
    setTimeout(() => dropzone.classList.remove('dropzone--error'), 2000);
    return;
  }

  currentFile = file;

  // Show preview
  const url = URL.createObjectURL(file);
  previewImage.onload = () => URL.revokeObjectURL(url);
  previewImage.src = url;
  dropzone.classList.add('hidden');
  uploadPreview.classList.remove('hidden');

  // Run analysis
  runAnalysis(file);
}

// ── Event Listeners ─────────────────────────────────────────────────────────

// Click to upload
dropzone.addEventListener('click', () => {
  fileInput.click();
});

// Keyboard: Enter or Space to upload
dropzone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    fileInput.click();
  }
});

// File input change
fileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) handleFile(file);
});

// Drag and drop
dropzone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropzone.classList.add('dropzone--active');
});

dropzone.addEventListener('dragleave', () => {
  dropzone.classList.remove('dropzone--active');
});

dropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropzone.classList.remove('dropzone--active');
  const file = e.dataTransfer.files[0];
  if (file) handleFile(file);
});

// Change photo
changePhotoBtn.addEventListener('click', () => {
  resetToUpload();
});

// Retry buttons
retryButton.addEventListener('click', () => {
  resetToUpload();
});

errorRetry.addEventListener('click', () => {
  resetToUpload();
});

/**
 * Resets the UI back to the upload state.
 */
function resetToUpload() {
  currentFile = null;
  fileInput.value = '';
  previewImage.src = '';
  uploadPreview.classList.add('hidden');
  dropzone.classList.remove('hidden');
  dropzone.classList.remove('dropzone--error');

  // Reset color environment
  const root = document.documentElement;
  root.style.setProperty('--user-primary', 'hsl(270, 100%, 65%)');
  root.style.setProperty('--user-accent', 'hsl(200, 100%, 65%)');
  root.style.setProperty('--user-glow', 'hsla(270, 100%, 65%, 0.3)');

  showSection('upload');
}

// ── Magnetic cursor effect on dropzone ──────────────────────────────────────
dropzone.addEventListener('mousemove', (e) => {
  const rect = dropzone.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  // Subtle border glow follows cursor
  dropzone.style.background = `radial-gradient(
    300px circle at ${x}px ${y}px,
    var(--accent-soft),
    transparent
  )`;
});

dropzone.addEventListener('mouseleave', () => {
  dropzone.style.background = '';
});
