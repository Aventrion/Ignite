# Form Input Visibility Fix

## Problem
When users typed in form fields, the entered text was not visible. This affected:
- Sign up form
- Profile edit form
- Any form using the Input component

## Root Cause
The issue was caused by **conflicting prop usage** with React Hook Form:

1. **Using `defaultValue` with `register()`**: When using React Hook Form's `register()`, you should NOT use `defaultValue` because `register()` manages the value internally. Using both causes conflicts.

2. **Input component styling**: The Input component needed explicit `bg-white` to ensure text is visible.

## Fixes Applied

### 1. Removed `defaultValue` from Profile Form
**Before:**
```tsx
<Input
  {...register('name')}
  defaultValue={profile.name || ''}  // ❌ Conflicts with register()
/>
```

**After:**
```tsx
<Input
  {...register('name')}  // ✅ register() manages value
/>
```

### 2. Improved Form Reset
**Before:**
```tsx
reset(data)  // Might not populate all fields correctly
```

**After:**
```tsx
reset({
  name: data.name || '',
  age: data.age || 18,
  bio: data.bio || '',
  gender: data.gender || 'male',
  email: data.email || '',
})  // ✅ Explicitly sets all form values
```

### 3. Added Background Color to Input Component
**Before:**
```tsx
className="... border-gray-300"  // Missing bg-white
```

**After:**
```tsx
className="... border-gray-300 bg-white"  // ✅ Ensures text visibility
```

### 4. Fixed Email Field (Read-only)
**Before:**
```tsx
<Input
  disabled
  defaultValue={profile.email || ''}  // ❌ Conflicts
/>
```

**After:**
```tsx
<Input
  disabled
  value={profile.email || ''}  // ✅ Controlled component for read-only
  readOnly
/>
```

## How React Hook Form Works

When you use `register()`:
```tsx
{...register('name')}
```

It returns:
```tsx
{
  name: 'name',
  onChange: (e) => { /* updates form state */ },
  onBlur: (e) => { /* validates on blur */ },
  ref: (ref) => { /* registers input */ }
}
```

These props manage the input's value internally. Using `defaultValue` conflicts with this because:
- `defaultValue` only sets the initial value (uncontrolled)
- `register()` manages the value dynamically (controlled)

## Testing

After the fix:
1. ✅ Text appears as you type in all form fields
2. ✅ Form fields show existing values when editing profile
3. ✅ Form validation works correctly
4. ✅ Form submission works correctly

## Files Modified

1. `components/ui/Input.tsx` - Added `bg-white` class
2. `app/profile/page.tsx` - Removed `defaultValue`, improved `reset()`
3. All form fields now work correctly with React Hook Form

## Best Practices

When using React Hook Form:

✅ **DO:**
- Use `register()` to connect inputs
- Use `reset()` to populate form with data
- Use `watch()` to observe form values
- Use `setValue()` to programmatically set values

❌ **DON'T:**
- Use `defaultValue` with `register()`
- Use `value` prop with `register()` (unless using Controller)
- Mix controlled and uncontrolled patterns

## Result

All forms now work correctly:
- ✅ Text is visible as you type
- ✅ Existing values display when editing
- ✅ Form validation works
- ✅ Form submission works
- ✅ No conflicts between React Hook Form and input props


