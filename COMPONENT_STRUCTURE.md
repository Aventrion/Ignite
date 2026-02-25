# Component Structure

This document outlines the reusable component architecture of the dating app.

## Component Organization

### 📁 `/components/ui/` - Base UI Components
Reusable, generic UI components used throughout the app.

- **Button** - Button component with variants (primary, secondary, outline, ghost, danger)
- **Input** - Text input with label and error handling
- **Select** - Dropdown select with label and error handling
- **Textarea** - Textarea with label and error handling
- **NumberInput** - Number input with label and error handling
- **Card** - Container card with variants (default, elevated, outlined)
- **Badge** - Badge/tag component with variants
- **Loading** - Loading spinner with size options
- **Toast** - Toast notification wrapper
- **EmptyState** - Empty state component for when no data is available

### 📁 `/components/form/` - Form Components
Specialized form components for common form patterns.

- **GenderSelector** - Gender selection dropdown
- **InterestedInSelector** - Multi-select for interested in preferences

### 📁 `/components/layout/` - Layout Components
Layout and page structure components.

- **Navbar** - Bottom navigation bar
- **AuthLayout** - Centered layout for authentication pages
- **PageLayout** - Standard page layout with navbar
- **PageHeader** - Page title and subtitle with optional action

### 📁 `/components/user/` - User-Related Components
Components for displaying user information.

- **Avatar** - User avatar with fallback icon
- **UserCard** - Card displaying user info (used in matches list)

### 📁 `/components/discover/` - Discover Page Components
Components specific to the discover/swipe functionality.

- **SwipeCard** - Card for swiping on users

### 📁 `/components/messages/` - Messaging Components
Components for the messaging/chat interface.

- **MessageBubble** - Individual message bubble
- **MessageHeader** - Chat header with user info and back button

## Benefits of This Structure

### ✅ Reusability
- Components can be used across multiple pages
- Consistent UI patterns throughout the app
- Easy to maintain and update

### ✅ Maintainability
- Single source of truth for UI elements
- Changes to a component propagate everywhere it's used
- Easier to debug and test

### ✅ Type Safety
- All components are fully typed with TypeScript
- Props are validated at compile time
- Better IDE autocomplete and error detection

### ✅ Consistency
- Unified design system
- Consistent styling and behavior
- Better user experience

## Usage Examples

### Form Components
```tsx
// Using Select component
<Select
  label="Gender"
  options={[
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
  ]}
  error={errors.gender?.message}
  {...register('gender')}
/>

// Using Textarea component
<Textarea
  label="Bio"
  rows={4}
  placeholder="Tell us about yourself..."
  error={errors.bio?.message}
  {...register('bio')}
/>
```

### Layout Components
```tsx
// Using AuthLayout for authentication pages
<AuthLayout title="Welcome Back" subtitle="Sign in to continue">
  <form>...</form>
</AuthLayout>

// Using PageLayout for standard pages
<PageLayout>
  <PageHeader title="My Profile" subtitle="Manage your profile" />
  <Card>...</Card>
</PageLayout>
```

### User Components
```tsx
// Using Avatar component
<Avatar
  src={user.images[0]}
  alt={user.name}
  size="lg"
/>

// Using UserCard component
<UserCard
  id={match.user.id}
  name={match.user.name}
  age={match.user.age}
  images={match.user.images}
  lastMessage={match.lastMessage}
  href={`/messages/${match.id}`}
/>
```

## Refactored Pages

All pages have been refactored to use these reusable components:

- ✅ **Sign In** - Uses `AuthLayout`, `Input`, `Button`
- ✅ **Sign Up** - Uses `AuthLayout`, `Input`, `Select`, `Textarea`, `NumberInput`, `InterestedInSelector`
- ✅ **Profile** - Uses `PageLayout`, `PageHeader`, `Avatar`, `Input`, `Select`, `Textarea`, `NumberInput`, `Badge`
- ✅ **Discover** - Uses `PageLayout`, `SwipeCard`, `EmptyState`
- ✅ **Matches** - Uses `PageLayout`, `PageHeader`, `UserCard`, `EmptyState`
- ✅ **Messages** - Uses `PageLayout`, `MessageHeader`, `MessageBubble`, `Input`, `Button`

## Future Enhancements

Potential components to add:
- [ ] Modal/Dialog component
- [ ] Dropdown menu component
- [ ] Tabs component
- [ ] Image upload component
- [ ] Date picker component
- [ ] Search input component
- [ ] Filter component
- [ ] Pagination component

