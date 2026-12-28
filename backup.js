
const BACKUP_TRACKER_KEY = "readingNookBooks";
const BACKUP_COLLECTION_KEY = "readingNookMasterCollection";

const exportButton = document.getElementById("exportBackupBtn");
const importInput = document.getElementById("importBackupInput");
const backupMessage = document.getElementById("backupMessage");

function showBackupMessage(message, isError = false) {
  backupMessage.textContent = message;
  backupMessage.style.color = isError ? "#a33" : "";
}

// Export both book lists into one JSON backup.
function exportBackup() {
  try {
    const tracker = JSON.parse(
      localStorage.getItem(BACKUP_TRACKER_KEY) || "[]"
    );

    const collection = JSON.parse(
      localStorage.getItem(BACKUP_COLLECTION_KEY) || "[]"
    );

    if (!Array.isArray(tracker) || !Array.isArray(collection)) {
      throw new Error("Your saved book data could not be read.");
    }

    const backup = {
      app: "The Reading Nook",
      version: 1,
      createdAt: new Date().toISOString(),
      readingTracker: tracker,
      masterCollection: collection
    };

    const file = new Blob(
      [JSON.stringify(backup, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = url;
    link.download = `reading-nook-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;

    link.style.display = "none";
    document.body.appendChild(link);
    link.click();

    // Give the browser time to start the download.
    setTimeout(() => {
      URL.revokeObjectURL(url);
      link.remove();
    }, 1000);

    showBackupMessage("Your backup download should start shortly!");

  } catch (error) {
    console.error("Backup export failed:", error);
    showBackupMessage(
      "Could not create your backup. Please try again.",
      true
    );
  }
}

// Check that the imported backup has the expected structure.
function validateBackup(backup) {
  if (
    !backup ||
    backup.app !== "The Reading Nook" ||
    backup.version !== 1 ||
    !Array.isArray(backup.readingTracker) ||
    !Array.isArray(backup.masterCollection)
  ) {
    throw new Error("This file is not a valid Reading Nook backup.");
  }

  const validBooks = books =>
    books.every(book =>
      book !== null &&
      typeof book === "object" &&
      !Array.isArray(book)
    );

  if (
    !validBooks(backup.readingTracker) ||
    !validBooks(backup.masterCollection)
  ) {
    throw new Error("The backup contains invalid book entries.");
  }
}

// Import and restore both lists.
async function importBackup(event) {
  const file = event.target.files[0];

  if (!file) return;

  try {
    const fileText = await file.text();
    const backup = JSON.parse(fileText);

    validateBackup(backup);

    const confirmed = window.confirm(
      "Import this Reading Nook backup?\n\n" +
      "This will replace your current reading tracker and master collection " +
      "with the information in the backup file.\n\n" +
      "Export a backup of your current library first if you want to keep it."
    );

    if (!confirmed) {
      showBackupMessage("Import cancelled. Your current library was not changed.");
      return;
    }

    // Keep the current data in case saving the backup fails.
    const previousTracker = localStorage.getItem(BACKUP_TRACKER_KEY);
    const previousCollection = localStorage.getItem(BACKUP_COLLECTION_KEY);

    try {
      localStorage.setItem(
        BACKUP_TRACKER_KEY,
        JSON.stringify(backup.readingTracker)
      );

      localStorage.setItem(
        BACKUP_COLLECTION_KEY,
        JSON.stringify(backup.masterCollection)
      );
    } catch (error) {
      // Restore the original data if either save fails.
      if (previousTracker === null) {
        localStorage.removeItem(BACKUP_TRACKER_KEY);
      } else {
        localStorage.setItem(BACKUP_TRACKER_KEY, previousTracker);
      }

      if (previousCollection === null) {
        localStorage.removeItem(BACKUP_COLLECTION_KEY);
      } else {
        localStorage.setItem(BACKUP_COLLECTION_KEY, previousCollection);
      }

      throw error;
    }

    showBackupMessage("Backup restored! Reloading your library...");

    // Reload so both sections display the restored information.
    setTimeout(() => window.location.reload(), 1000);

  } catch (error) {
    console.error("Backup import failed:", error);
    showBackupMessage(
      error.message || "Could not import this backup file.",
      true
    );
  } finally {
    importInput.value = "";
  }
}

exportButton.addEventListener("click", exportBackup);
importInput.addEventListener("change", importBackup);
