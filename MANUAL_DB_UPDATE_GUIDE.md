# Manual Database Update Guide

This guide explains how to manually update image URIs in the database when generated images exist locally but aren't showing in the application.

## Prerequisites

- SQLite database file: `dev.db` (in project root)
- SQLite command-line tool or a database browser (e.g., DB Browser for SQLite)
- Knowledge of the project ID you want to update

## Finding Your Project ID

1. Open the database using SQLite:
   ```bash
   sqlite3 dev.db
   ```

2. List all projects:
   ```sql
   SELECT id, name, generatedImageUri FROM Project;
   ```

3. Note the `id` of the project you want to update.

## Finding the Generated Image Path

Generated images are stored in the `uploads/` directory. The file path format is typically:
- `/uploads/generated-{timestamp}-{random}.png` or similar

To find your generated image:
1. Navigate to the `uploads/` folder in your project
2. Look for recently generated PNG files
3. Note the filename (e.g., `generated-1234567890-abc123.png`)

## Updating the Database

### Method 1: Using SQLite Command Line

1. Open SQLite:
   ```bash
   sqlite3 dev.db
   ```

2. Update the project's `generatedImageUri` field:
   ```sql
   UPDATE Project 
   SET generatedImageUri = '/uploads/your-filename.png' 
   WHERE id = 'your-project-id';
   ```

3. Verify the update:
   ```sql
   SELECT id, name, generatedImageUri FROM Project WHERE id = 'your-project-id';
   ```

4. Exit SQLite:
   ```sql
   .exit
   ```

### Method 2: Using DB Browser for SQLite

1. Open `dev.db` in DB Browser for SQLite
2. Navigate to the "Browse Data" tab
3. Select the `Project` table
4. Find the row with your project ID
5. Click on the `generatedImageUri` cell
6. Enter the path: `/uploads/your-filename.png`
7. Click "Write Changes" to save

## URI Format

The `generatedImageUri` should be a relative path starting with `/uploads/`:
- ✅ Correct: `/uploads/generated-1234567890-abc123.png`
- ❌ Incorrect: `uploads/generated-1234567890-abc123.png` (missing leading slash)
- ❌ Incorrect: `F:\Workspaces\...\uploads\generated-1234567890-abc123.png` (absolute path)

## Troubleshooting

### Image Still Not Showing

1. **Verify the file exists**: Check that the file actually exists in the `uploads/` directory
2. **Check the path format**: Ensure it starts with `/uploads/` (relative to the public directory)
3. **Restart the dev server**: After updating the database, restart your Next.js dev server
4. **Clear browser cache**: Hard refresh the page (Ctrl+Shift+R or Cmd+Shift+R)

### Database Locked Error

If you get a "database is locked" error:
1. Make sure the Next.js dev server is stopped
2. Close any other applications using the database
3. Try again

### Finding the Correct Filename

If you're unsure which file corresponds to your project:
1. Check the file's modification timestamp
2. Compare it with when you generated the image
3. Or check the file size - generated images are typically larger than reference uploads

## Example Workflow

```bash
# 1. Open database
sqlite3 dev.db

# 2. List projects
SELECT id, name, generatedImageUri FROM Project;

# 3. Update a specific project (replace with actual values)
UPDATE Project 
SET generatedImageUri = '/uploads/generated-1705123456-xyz789.png' 
WHERE id = 'clx1234567890abcdef';

# 4. Verify
SELECT id, name, generatedImageUri FROM Project WHERE id = 'clx1234567890abcdef';

# 5. Exit
.exit
```

## Notes

- Always backup your database before making manual changes
- The application should automatically save `generatedImageUri` after successful generation
- Manual updates are only needed if there was an issue during the automatic save process
- After updating, refresh your browser to see the changes
