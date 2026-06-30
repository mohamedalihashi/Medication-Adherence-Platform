# **Cursor AI Coding Rules**

When generating or modifying code for this project, adhere strictly strictly to the following guidelines to maintain the "vibe" and code quality:

## **1\. Design & UI/UX ("The Vibe")**

* **Use Tailwind CSS:** Rely on Tailwind utility classes for styling.  
* **Modern Defaults:** Use rounded corners (rounded-xl or rounded-2xl), subtle shadows (shadow-sm, shadow-md), and clean borders (border-gray-200).  
* **Color Palette:** Stick to a professional, monochrome or high-contrast palette (e.g., Slate, Zinc, or black/white) with a single, tasteful accent color (like Indigo or Emerald) for primary actions (e.g., the Print button).  
* **Typography:** Distinguish clearly between labels (text-sm text-gray-500) and values (text-lg font-medium text-gray-900). Use tabular lining for numbers if possible.  
* **Animations:** Add subtle transitions to interactive elements (transition-all duration-200 ease-in-out). Hover states on buttons are mandatory.

## **2\. Code Architecture & Standards**

* **Write Clean, Vanilla JS:** Use ES6+ syntax (arrow functions, template literals, destructuring). Avoid jQuery or unnecessary libraries.  
* **Real-Time Updates:** Bind event listeners (input instead of change) to form fields so the invoice preview updates synchronously as the user types.  
* **Separation of Concerns:** Keep state management (the data object representing the invoice) separate from DOM manipulation (rendering the UI).  
* **Semantic HTML:** Use proper tags (\<header\>, \<main\>, \<section\>, \<article\>) and ensure inputs have associated \<label\> elements.

## **3\. Specific Functionality Rules**

* **Currency:** Always format monetary values to two decimal places and include a currency symbol (default to $).  
* **Print Styles:** Use @media print or Tailwind's print: modifiers to hide the input forms and navigation during printing, ensuring ONLY the invoice preview is printed. The print output must look flawless on standard A4/Letter paper.

## **4\. AI Behavior**

* **No Placeholders:** Provide complete, working code. Do not leave "TODO" comments for the user to fill in basic logic.  
* **Self-Correction:** If writing layout code, prioritize Flexbox and CSS Grid.