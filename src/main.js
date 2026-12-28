import { mockLibrary } from './data/mockData.js';
import { createAppState } from './ui/state.js';
import { initDashboard } from './ui/dashboard.js';
import { parseTachibkFile } from './parser/backupParser.js';

const state = createAppState(mockLibrary);
const dashboard = initDashboard(state);

const backupInput = document.querySelector('#backup-input');
const backupStatus = document.querySelector('#backup-status');
const dropzone = document.querySelector('.dropzone');

async function handleBackupFile(file) {
  if (!file) return;

  if (backupStatus) {
    backupStatus.textContent = `Parsing ${file.name} locally...`;
  }

  try {
    const parsedLibrary = await parseTachibkFile(file);
    dashboard.setLibrary(parsedLibrary);
    if (backupStatus) {
      backupStatus.textContent = `Loaded ${parsedLibrary.length.toLocaleString()} titles from ${file.name} (local only).`;
    }
  } catch (error) {
    console.error('Backup parse failed:', error);
    if (backupStatus) {
      backupStatus.textContent =
        error instanceof Error ? error.message : 'Failed to parse backup file.';
    }
  } finally {
    if (backupInput) {
      backupInput.value = '';
    }
  }
}

if (backupInput) {
  backupInput.addEventListener('change', () => {
    const file = backupInput.files?.[0];
    handleBackupFile(file);
  });
}

if (dropzone) {
  dropzone.addEventListener('dragover', (event) => {
    event.preventDefault();
    dropzone.classList.add('is-dragover');
  });

  dropzone.addEventListener('dragleave', () => {
    dropzone.classList.remove('is-dragover');
  });

  dropzone.addEventListener('drop', (event) => {
    event.preventDefault();
    dropzone.classList.remove('is-dragover');
    const file = event.dataTransfer?.files?.[0];
    handleBackupFile(file);
  });
}
