# Logo and Color Setup Guide

## ✅ What's Been Done

1. **Navbar Updated**: The navbar now uses `/logo.png` as the logo image with a fallback to the "A" placeholder
2. **Favicon Updated**: The favicon now points to your logo
3. **Color Extraction Tool**: Created an interactive tool to extract colors from your logo

## 📋 Next Steps

### Step 1: Add Your Logo Image

Place your logo image in the `public` folder:
```
frontend/public/logo.png
```

Supported formats: `.png`, `.jpg`, `.jpeg`, or `.svg`

If your logo has a different name, update the path in:
- `src/components/Navbar.jsx` (line 97)
- `index.html` (line 5)

### Step 2: Extract Colors from Your Logo

**Option A: Use the Interactive Tool (Recommended)**
1. Start your dev server: `npm run dev`
2. Open `http://localhost:5173/color-extractor.html` in your browser
3. Upload your logo image
4. The tool will extract dominant colors and generate Tailwind config code
5. Copy the generated code

**Option B: Manual Extraction**
1. Open your logo in an image editor
2. Use the color picker to identify your main brand colors
3. Note down 2-3 dominant colors in hex format (e.g., `#3b82f6`)

**Option C: Online Tools**
- Visit https://imagecolorpicker.com/
- Upload your logo
- Extract dominant colors

### Step 3: Update Tailwind Colors

1. Open `tailwind.config.js`
2. Replace the `colors.primary` and `colors.secondary` objects with your extracted colors
3. Use the Tailwind color generator: https://javisperez.github.io/tailwindcolorshades/
   - Enter your primary color hex code
   - Generate all shades (50-900)
   - Copy the generated palette into `tailwind.config.js`

**Example:**
If your primary color is `#3b82f6` (blue), your config would look like:

```javascript
colors: {
  primary: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',  // Your main color
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a',
  },
  // ... rest of colors
}
```

### Step 4: Test the Changes

1. Run `npm run dev`
2. Check that the logo appears in the navbar
3. Verify that the color scheme matches your brand throughout the site
4. All components using `primary-*` and `secondary-*` classes will automatically update

## 🎨 Color Usage Throughout the Site

The colors you set in `tailwind.config.js` are used in:
- **Primary colors**: Buttons, links, highlights, navigation
- **Secondary colors**: Backgrounds, borders, muted elements
- **Brand consistency**: All UI components will reflect your brand colors

## 📁 Files Modified

- `src/components/Navbar.jsx` - Logo image implementation
- `index.html` - Favicon update
- `public/color-extractor.html` - Color extraction tool (NEW)

## 💡 Tips

- **Logo Size**: Recommended size is 200-400px width for best quality
- **Transparency**: PNG with transparency works great for logos
- **Multiple Colors**: If your logo has 2-3 colors, use the most prominent as `primary` and second as `secondary`
- **Accessibility**: Ensure sufficient contrast between text and background colors

## 🔄 After Adding Colors

Once you update the colors, the entire website will automatically reflect your brand:
- Buttons will use your primary color
- Hover states will use darker shades
- Navigation highlights will match your brand
- All interactive elements will be consistent
