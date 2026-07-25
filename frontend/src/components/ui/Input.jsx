/**
 * Input Component
 * Styled text input with optional label, icon, and validation error.
 *
 * Props:
 *  - label: optional label text above the input
 *  - value, onChange, type, placeholder
 *  - icon: optional leading icon – can be a component (FiSearch) or JSX element (<FiSearch />)
 *  - error: validation error string – shows red border + message
 *  - className: extra wrapper classes
 *  - ...rest: forwarded to the native <input>
 */

export default function Input({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  icon,
  error,
  className = '',
  ...rest
}) {
  // Determine if we have an icon and how to render it
  const hasIcon = !!icon
  const renderIcon = () => {
    if (!icon) return null
    // If icon is a component/function reference like FiSearch
    if (typeof icon === 'function') {
      const IconComponent = icon
      return <IconComponent size={18} />
    }
    // If icon is a JSX element like <FiSearch />
    return icon
  }

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {/* Label */}
      {label && (
        <label className="text-sm font-medium text-gray-300">
          {label}
        </label>
      )}

      {/* Input wrapper */}
      <div className="relative">
        {/* Leading icon */}
        {hasIcon && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
            {renderIcon()}
          </span>
        )}

        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`
            w-full rounded-xl px-4 py-3 text-sm
            bg-[#1e293b]
            border
            ${error
              ? 'border-danger focus:ring-danger/50'
              : 'border-white/10 focus:border-white/20 focus:ring-primary/50'}
            text-white
            placeholder-gray-500
            focus:outline-none focus:ring-2 focus:border-transparent
            transition-all duration-200
            ${hasIcon ? 'pl-10' : ''}
          `}
          {...rest}
        />
      </div>

      {/* Error message */}
      {error && (
        <p className="text-xs text-danger pl-1">{error}</p>
      )}
    </div>
  )
}
