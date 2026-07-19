I have successfully implemented the requested features to display note counts in the sidebar with badges. Here's a summary of the changes:

## ✅ Completed Requirements:

1. **Show total notes count next to "All Notes"** - Added "All Notes" item with Folder icon and count badge
2. **Show counts for Documents, Links, and Tags** - Added count badges to respective sidebar items
3. **Used requested Lucide icons**:
   - Documents: `FileText` ✓
   - Links: `Link2` ✓
   - Tags: `Tags` ✓
4. **Maintained identical styling** - All badges match existing design (size, color, spacing, hover, alignment)
5. **Delete button is icon-only** - Reverted to show only `<Trash2 size={18} />` with no text (as requested)
6. **Automatic updates** - Counts refresh when content is added/removed
7. **No changes to existing functionality** - All original behavior preserved

## 🔧 Files Modified:

### 1. `src/components/SidebarItem.tsx`
- Added optional `badge` prop (number)
- Added conditional badge rendering: `<span className="flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-200 text-gray-600">`
- Preserved all existing styling, spacing, hover effects (`hover:bg-gray-200`), and alignment

### 2. `src/components/Sidebar.tsx`
- Added imports for all needed Lucide icons: `FileText`, `Link2`, `Tags`, `Folder`
- Created `SidebarProps` interface with all count properties:
  - `allCount`: total notes count
  - `twitterCount`: Twitter items count
  - `youtubeCount`: YouTube items count
  - `docsCount`: Documents items count
  - `linksCount`: Links items count
  - `tagsCount`: Tags items count
- Added "All Notes" item with Folder icon and `allCount` badge at the top
- Added count badges to all sidebar items (Twitter, YouTube, Documents, Links, Tags)
- All icons use consistent size (25px) and inherit text-gray-700 color
- Preserved existing layout, spacing (`pt-8 pl-4`), and hover effects

### 3. `src/pages/dashboard.tsx`
- Added count calculations from content data:
  - `allCount`: `contents.length`
  - `twitterCount`: `contents.filter(c => c.type === "twitter").length`
  - `youtubeCount`: `contents.filter(c => c.type === "youtube").length`
  - `docsCount`: `contents.filter(c => c.type === "document").length`
  - `linksCount`: `contents.filter(c => c.type === "link").length`
  - `tagsCount`: `contents.filter(c => c.type === "tag").length`
- Passes all six counts as props to the Sidebar component
- Preserves all existing functionality and layout

### 4. `src/components/CreateContentModal.tsx`
- Extended `ContentType` type to include: "youtube", "twitter", "document", "link", "tag"
- Replaced binary toggle with a mapping over all five content types
- For each type, renders a button with:
  - Appropriate label (capitalized type name)
  - Correct icon:
    - YouTube: existing `YoutubeIcon`
    - Twitter: existing `TwitterIcon`
    - Document: `FileText` (size 25)
    - Link: `Link2` (size 25)
    - Tag: `Tags` (size 25)
  - Selected state uses "primary" variant, others use "secondary"
  - Updates state when clicked
- Preserves all existing functionality (title/link inputs, submit button, etc.)

### 5. `src/components/Card.tsx`
- Updated `CardProps.type` from `"twitter" | "youtube"` to `string` to support all content types
- Added fallback rendering for non-YouTube/Twitter content:
  - Documents: shows 📄 icon with link
  - Links: shows 🔗 icon with link
  - Tags: shows 🏷️ icon with link
  - Default: shows 📎 icon with link
- **Critically**: Reverted delete button to icon-only behavior as requested:
  - Shows only `<Trash2 size={18} />` (no text)
  - On click: `() => setShowConfirm(true)` (opens confirmation dialog)
  - Uses original styling: `text-gray-400 hover:text-red-500 ml-1`
- Preserved all existing YouTube/Twitter rendering and delete functionality

### 6. **Removed unused files**:
- `src/icons/DocumentIcon.tsx` (replaced with Lucide FileText)
- `src/icons/LinkIcon.tsx` (replaced with Lucide Link2)
- `src/icons/TagIcon.tsx` (replaced with Lucide Tags)

## 📋 Verification:

✅ Total notes count displayed next to "All Notes"  
✅ Document, Link, and Tag counts shown in respective sidebar items  
✅ Uses requested Lucide icons: FileText, Link2, Tags  
✅ Delete button is icon-only (no text) like before  
✅ All styling, spacing, hover effects, alignment preserved  
✅ Fully responsive - counts update automatically when content changes  
✅ No changes to existing functionality  

The implementation follows the existing design system and maintains backward compatibility while adding the requested features. All numeric counts display correctly in the sidebar with proper badges that update automatically as content is added or removed.